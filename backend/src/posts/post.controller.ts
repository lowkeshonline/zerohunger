import type { NextFunction, Request, Response } from "express";
import {
  createPostService,
  getPostsService,
  editPostService,
  deletePostService,
  completePostService,
} from "./post.service.js";
import { createPostSchema, editPostSchema } from "./post.validation.js";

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

  try {
    const parsed = createPostSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: parsed.error.format(),
      });
    }

    const postData = {
      ...parsed.data,
      donorId: res.locals.user.sub,
    };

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
    const parsed = editPostSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: parsed.error.format(),
      });
    }

    const editedPost = await editPostService(postId, currentUserId, parsed.data);

    return res.status(201).json({
      success: true,
      message: "The post edit request was successful",
      data: editedPost,
    });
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
