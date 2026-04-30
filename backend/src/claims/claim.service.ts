import Claim from "./claim.model.js";
import Post from "../posts/post.model.js";
import User from "../auth/auth.model.js";

export const createClaimService = async (
  postId: string,
  receiverId: string,
) => {
  const post = await Post.findOne({ _id: postId, status: "AVAILABLE" });
  if (!post) {
    const error = new Error("Post not found or is no longer available");
    (error as any).statusCode = 404;
    throw error;
  }

  const receiver = await User.findById(receiverId).select("city");
  if (!receiver || !receiver.city) {
    const error = new Error("Please select your city before claiming food");
    (error as any).statusCode = 400;
    throw error;
  }

  if (receiver.city !== post.city) {
    const error = new Error("You can only claim food posts in your city");
    (error as any).statusCode = 403;
    throw error;
  }

  const alreadyClaimed = await Claim.findOne({ postId, receiverId });
  if (alreadyClaimed) {
    const error = new Error("You have already claimed this post");
    (error as any).statusCode = 409;
    throw error;
  }

  const newClaim = await Claim.create({ postId, receiverId });

  await Post.findByIdAndUpdate(postId, { status: "CLAIMED" });

  return newClaim;
};

export const approveClaimService = async (
  claimId: string,
  currentUserId: string,
) => {
  const claim = await Claim.findById(claimId).populate("postId");
  if (!claim) {
    const error = new Error("Claim not found");
    (error as any).statusCode = 404;
    throw error;
  }

  const post = claim.postId as any;
  if (post.donorId.toString() !== currentUserId) {
    const error = new Error("Unauthorized: This is not your post");
    (error as any).statusCode = 403;
    throw error;
  }

  claim.status = "APPROVED";
  await claim.save();

  return claim;
};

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

  const post = claim.postId as any;
  if (post.donorId.toString() !== currentUserId) {
    const error = new Error("Unauthorized: This is not your post");
    (error as any).statusCode = 403;
    throw error;
  }

  claim.status = "REJECTED";
  await claim.save();
  await Post.findByIdAndUpdate(post._id, { status: "AVAILABLE" });

  return claim;
};

export const getClaimsService = async (userId: string, role: string) => {
  if (role === "RECEIVER") {
    const claims = await Claim.find({ receiverId: userId }).populate({
      path: "postId",
      select: "title description quantity status city image createdAt donorId",
      populate: {
        path: "donorId",
        select: "name phone address",
      },
    });

    return claims.map((claim) => {
      const obj = claim.toObject() as any;

      // Extract donor info from the nested postId.donorId
      const donor = obj.postId?.donorId;

      if (donor) {
        // Strip sensitive contact info unless the claim is APPROVED
        if (obj.status !== "APPROVED") {
          delete donor.phone;
          delete donor.address;
        }
        // Map to root donorId to maintain consistency with frontend
        obj.donorId = donor;
      }

      return obj;
    });
  } else {
    const donorPosts = await Post.find({ donorId: userId }).select("_id");
    const postIds = donorPosts.map((p) => p._id);

    return await Claim.find({ postId: { $in: postIds } })
      .populate("postId", "title quantity status")
      .populate("receiverId", "name email");
  }
};
