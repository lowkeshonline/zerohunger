import type { NextFunction, Request, Response } from "express";
import { signupUser, loginUser, getUserDetails } from "./auth.service.js";
import { nextTick } from "node:process";

//Signup Controller

export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const createdUser = await signupUser(req.body);

    res.status(201).json({
      success: true,
      data: {
        message: "Database insertion succesful",
        user: createdUser,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Login Controller

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const jwttoken = await loginUser(req.body);

    res.status(200).json({
      success: true,
      data: {
        message: "Login successful",
        token: jwttoken,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!res.locals.user) {
    const error = new Error("Unauthorized request");
    (error as any).statusCode = 403;
    return next(error);
  }

  try {
    const userDetails = await getUserDetails(res.locals.user);

    res.status(200).json({
      success: true,
      message: "User details fetched successfully",
      data: userDetails,
    });
  } catch (err) {
    next(err);
  }
};
