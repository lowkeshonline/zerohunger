import type { NextFunction, Request, Response } from "express";
import { signupUser, loginUser, getUserDetails, updateUserCityService, updateProfileService, googleAuthUser } from "./auth.service.js";
import fs from "node:fs";
import path from "node:path";
import { signupSchema, loginSchema, updateCitySchema, updateProfileSchema } from "./auth.validation.js";

//Signup Controller

export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: parsed.error.format(),
      });
    }

    const createdUser = await signupUser(parsed.data);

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
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: parsed.error.format(),
      });
    }

    const jwttoken = await loginUser(parsed.data);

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

export const googleLogin = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { idToken, role } = req.body;
    if (!idToken) {
      return res.status(400).json({ success: false, message: "ID Token is required" });
    }
    
    const result = await googleAuthUser(idToken, role);
    
    res.status(200).json({
      success: true,
      data: {
        message: "Google login successful",
        token: result.token,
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

export const updateCity = async (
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
    const parsed = updateCitySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: parsed.error.format(),
      });
    }

    const updatedUser = await updateUserCityService(res.locals.user.sub, parsed.data.city);

    res.status(200).json({
      success: true,
      message: "City updated successfully",
      data: updatedUser,
    });
  } catch (err) {
    next(err);
  }
};

export const getCities = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const fileContent = await fs.promises.readFile(
      path.resolve(
        process.cwd(),
        "node_modules/indian-cities-database/cities.json"
      ),
      "utf-8"
    );
    const cities = JSON.parse(fileContent);
    
    res.status(200).json({
      success: true,
      data: cities,
    });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: parsed.error.format(),
      });
    }

    const updatedUser = await updateProfileService(res.locals.user.sub, parsed.data);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (err) {
    next(err);
  }
};
