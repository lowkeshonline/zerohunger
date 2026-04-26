import Claim from "./claim.model.js";
import Post from "../posts/post.model.js";

// ── RECEIVER: Create a claim on an available food post ──────────────────────
export const createClaimService = async (
  postId: string,
  receiverId: string,
) => {
  // 1. Make sure the post actually exists and is still AVAILABLE
  const post = await Post.findOne({ _id: postId, status: "AVAILABLE" });
  if (!post) {
    const error = new Error("Post not found or is no longer available");
    (error as any).statusCode = 404;
    throw error;
  }

  // 2. Prevent a receiver from claiming the same post twice
  const alreadyClaimed = await Claim.findOne({ postId, receiverId });
  if (alreadyClaimed) {
    const error = new Error("You have already claimed this post");
    (error as any).statusCode = 409;
    throw error;
  }

  // 3. Create the claim ticket (status defaults to "PENDING")
  const newClaim = await Claim.create({ postId, receiverId });

  // 4. Mark the post as CLAIMED so others can't claim it too
  await Post.findByIdAndUpdate(postId, { status: "CLAIMED" });

  return newClaim;
};

// ── DONOR: Approve a pending claim ──────────────────────────────────────────
export const approveClaimService = async (
  claimId: string,
  currentUserId: string,
) => {
  // Find the claim and populate the post so we can verify ownership
  const claim = await Claim.findById(claimId).populate("postId");
  if (!claim) {
    const error = new Error("Claim not found");
    (error as any).statusCode = 404;
    throw error;
  }

  // Security: make sure the donor owns the post being claimed
  const post = claim.postId as any;
  if (post.donorId.toString() !== currentUserId) {
    const error = new Error("Unauthorized: This is not your post");
    (error as any).statusCode = 403;
    throw error;
  }

  // Update the claim status to APPROVED
  claim.status = "APPROVED";
  await claim.save();

  return claim;
};

// ── DONOR: Reject a pending claim ───────────────────────────────────────────
export const rejectClaimService = async (
  claimId: string,
  currentUserId: string,
) => {
  const claim = await Claim.findById(claimId).populate("postId");
  if (!claim) {
    const error = new Error("Claim not found");
    (error as any).statusCode = 404;
    throw error;
  }

  // Security: make sure the donor owns the post
  const post = claim.postId as any;
  if (post.donorId.toString() !== currentUserId) {
    const error = new Error("Unauthorized: This is not your post");
    (error as any).statusCode = 403;
    throw error;
  }

  // Update claim status and make the post AVAILABLE again for other receivers!
  claim.status = "REJECTED";
  await claim.save();
  await Post.findByIdAndUpdate(post._id, { status: "AVAILABLE" });

  return claim;
};

// ── BOTH: Get claims relevant to the current user ───────────────────────────
export const getClaimsService = async (userId: string, role: string) => {
  if (role === "RECEIVER") {
    // Receivers see their own claims + the food post details
    return await Claim.find({ receiverId: userId }).populate(
      "postId",
      "title description quantity status",
    );
  } else {
    // Donors see all claims on their posts + who the receiver is
    const donorPosts = await Post.find({ donorId: userId }).select("_id");
    const postIds = donorPosts.map((p) => p._id);

    return await Claim.find({ postId: { $in: postIds } })
      .populate("postId", "title quantity status")
      .populate("receiverId", "name email");
  }
};
