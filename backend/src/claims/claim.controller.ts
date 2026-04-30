import type { NextFunction, Request, Response } from "express";
import {
  createClaimService,
  approveClaimService,
  rejectClaimService,
  getClaimsService,
} from "./claim.service.js";
import { createClaimSchema } from "./claim.validation.js";

export const createClaim = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.locals.user.role !== "RECEIVER") {
    const error = new Error("Only receivers can claim food posts");
    (error as any).statusCode = 403;
    return next(error);
  }

  try {
    const parsed = createClaimSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: parsed.error.format(),
      });
    }

    const { postId } = parsed.data;
    const receiverId = res.locals.user.sub;

    const newClaim = await createClaimService(postId, receiverId);

    return res.status(201).json({
      success: true,
      message: "Food post claimed successfully! Waiting for donor approval.",
      data: newClaim,
    });
  } catch (err) {
    return next(err);
  }
};

export const approveClaim = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.locals.user.role !== "DONOR") {
    const error = new Error("Only donors can approve claims");
    (error as any).statusCode = 403;
    return next(error);
  }

  try {
    const claimId = req.query.id as string;
    const currentUserId = res.locals.user.sub;

    const approvedClaim = await approveClaimService(claimId, currentUserId);

    return res.status(200).json({
      success: true,
      message: "Claim approved! The receiver will be notified.",
      data: approvedClaim,
    });
  } catch (err) {
    return next(err);
  }
};

export const rejectClaim = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.locals.user.role !== "DONOR") {
    const error = new Error("Only donors can reject claims");
    (error as any).statusCode = 403;
    return next(error);
  }

  try {
    const claimId = req.query.id as string;
    const currentUserId = res.locals.user.sub;

    const rejectedClaim = await rejectClaimService(claimId, currentUserId);

    return res.status(200).json({
      success: true,
      message: "Claim rejected. The post is now available again.",
      data: rejectedClaim,
    });
  } catch (err) {
    return next(err);
  }
};

export const getClaims = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { sub: userId, role } = res.locals.user;

    const claims = await getClaimsService(userId, role);

    return res.status(200).json({
      success: true,
      message: "Claims fetched successfully",
      data: claims,
    });
  } catch (err) {
    return next(err);
  }
};
