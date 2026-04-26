import type { NextFunction, Request, Response } from "express";
import {
  createPostService,
  getPostsService,
  editPostService,
  deletePostService,
  completePostService,
} from "./post.service.js";

export const createPost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.locals.user.role == "RECEIVER") {
    const error = new Error("Forbidden request");
    (error as any).statusCode = 403;

    return next(error);
  }

  const postData = {
    ...req.body,
    donorId: res.locals.user.sub,
  };

  try {
    const post = await createPostService(postData);

    res.status(201).json({
      success: true,
      message: "New post created successfully",
      data: post,
    });
  } catch (err) {
    next(err);
  }
};

export const getPosts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const allPosts = await getPostsService(res.locals.user.sub);

    res.status(200).json({
      success: true,
      message: "Posts fetched successfully",
      data: allPosts,
    });
  } catch (err) {
    return next(err);
  }
};

export const editPost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.locals.user.role == "RECEIVER") {
    const error = new Error("Forbidden request");
    (error as any).statusCode = 403;
    return next(error);
  }

  const currentUserId = res.locals.user.sub;
  const postId = req.query.id as string;  

  try {
    const editedPost = await editPostService(postId, currentUserId, req.body);
  } catch (err) {
    return next(err);
  }
};

export const deletePost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.locals.user.role === "RECEIVER") {
    const error = new Error("Forbidden request");
    (error as any).statusCode = 403;
    return next(error);
  }

  const postId = req.query.id as string;
  const currentUserId = res.locals.user.sub;

  try {
    const deletedPost = await deletePostService(postId, currentUserId);

    res.status(200).json({
      success: true,
      message: "Post deleted successfully",
      data: deletedPost,
    });
  } catch (err) {
    return next(err);
  }
};

export const completePost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  // Only Donors can mark their own posts as completed
  if (res.locals.user.role !== "DONOR") {
    const error = new Error("Only donors can mark a post as completed");
    (error as any).statusCode = 403;
    return next(error);
  }

  const postId = req.query.id as string;
  const currentUserId = res.locals.user.sub;

  try {
    const completedPost = await completePostService(postId, currentUserId);

    return res.status(200).json({
      success: true,
      message: "Post marked as completed! Thank you for sharing food.",
      data: completedPost,
    });
  } catch (err) {
    return next(err);
  }
};
