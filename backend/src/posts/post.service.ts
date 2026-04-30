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
  const donor = await User.findById(postData.donorId).select("city");
  if (!donor) {
    const error = new Error("Donor not found");
    (error as any).statusCode = 404;
    throw error;
  }

  if (!donor.city) {
    const error = new Error("Please select your city in the dashboard before donating");
    (error as any).statusCode = 400;
    throw error;
  }

  const newPost = await Post.create({
    ...postData,
    city: donor.city,
  });

  return newPost;
};

export const getPostsService = async (userId: string) => {
  const user = await User.findById(userId).select("city role");
  if (!user) {
    const error = new Error("User not found");
    (error as any).statusCode = 404;
    throw error;
  }

  if (user.role === "DONOR") {
    const posts = await Post.find({ donorId: userId })
      .sort({ createdAt: -1 })
      .populate("donorId", "email name");
    return posts;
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
  const deletedPost = await Post.findOneAndDelete({
    _id: postId,
    donorId: currentUserId,
  });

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
