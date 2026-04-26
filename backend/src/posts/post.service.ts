import Post from "./post.model.js";
import User from "../auth/auth.model.js";

export interface PostData {
  title: string;
  description: string;
  quantity: number;
  donorId: string;
  status: "AVAILABLE" | "CLAIMED" | "COMPLETED";
  city: string;
}

export const createPostService = async (postData: any) => {
  // Look up the donor's city so the post is automatically tagged with it.
  // The frontend never has to send city manually!
  const donor = await User.findById(postData.donorId).select("city");
  if (!donor) {
    const error = new Error("Donor not found");
    (error as any).statusCode = 404;
    throw error;
  }

  const newPost = await Post.create({
    ...postData,
    city: donor.city, // Automatically pulled from the donor's profile
  });

  return newPost;
};

export const getPostsService = async (userId: string) => {
  // Look up the requesting user's city to filter the feed
  const user = await User.findById(userId).select("city");
  if (!user) {
    const error = new Error("User not found");
    (error as any).statusCode = 404;
    throw error;
  }

  const posts = await Post.find({ status: "AVAILABLE", city: user.city })
    .sort({ createdAt: -1 })
    .populate("donorId", "email name");

  return posts;
};

export const editPostService = async (
  postId: string,
  currentUserId: string,
  newData: Partial<PostData>,
) => {
  const { status, donorId, city, ...safeData } = newData;
  const updatedPost = await Post.findOneAndUpdate(
    {
      _id: postId,
      donorId: currentUserId,
    },
    safeData,
    { new: true },
  );

  if (!updatedPost) {
    const error = new Error("Post not found or unauthorized to edit");
    (error as any).statusCode = 404;

    throw error;
  }

  return updatedPost;
};

export const deletePostService = async (
  postId: string,
  currentUserId: string,
) => {
  // findOneAndDelete: finds the post by ID AND checks the donorId matches.
  // If either condition fails, it returns null instead of crashing.
  const deletedPost = await Post.findOneAndDelete({
    _id: postId,
    donorId: currentUserId,
  });

  // If null is returned, the post either didn't exist or belonged to someone else.
  if (!deletedPost) {
    const error = new Error("Post not found or unauthorized to delete");
    (error as any).statusCode = 404;
    throw error;
  }

  return deletedPost;
};

export const completePostService = async (
  postId: string,
  currentUserId: string,
) => {
  // Find the post — but ONLY if it belongs to this donor AND is currently CLAIMED.
  // A post must be CLAIMED before it can be COMPLETED (someone must have picked it up).
  const post = await Post.findOne({
    _id: postId,
    donorId: currentUserId,
    status: "CLAIMED",
  });

  if (!post) {
    const error = new Error(
      "Post not found, unauthorized, or not in CLAIMED state",
    );
    (error as any).statusCode = 404;
    throw error;
  }

  post.status = "COMPLETED";
  await post.save();

  return post;
};
