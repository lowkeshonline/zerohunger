import bcrypt from "bcrypt";
import User from "./auth.model.js";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

type Role = "DONOR" | "RECEIVER";

interface UserData {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: Role;
  city?: string;
  address: string;
  image?: string;
}

export const signupUser = async (userData: UserData) => {
  const { name, email, phone, password, role, address } = userData;

  const userExists = await User.findOne({ email });

  if (!userExists) {
    const hashedPass = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      phone,
      password: hashedPass,
      role,
      address,
      image: userData.image || "",
    });

    return {
      name,
      email,
      phone,
      role,
      address,
    };
  } else {
    const error = new Error("User already exists");
    (error as any).statusCode = 409;

    throw error;
  }
};

export const loginUser = async (
  userData: Pick<UserData, "email" | "password">,
) => {
  const { email, password } = userData;

  const user = await User.findOne({ email });

  if (!user) {
    const error = new Error("This account doesn't exist");
    (error as any).statusCode = 401;

    throw error;
  }

  if (!user.password) {
    const error = new Error("This account was created with Google. Please use Google Login.");
    (error as any).statusCode = 400;
    throw error;
  }

  const validUser = await bcrypt.compare(password, user.password);

  if (!validUser) {
    const error = new Error("Invalid email or password");
    (error as any).statusCode = 401;

    throw error;
  }

  const jwttoken = jwt.sign(
    {
      sub: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET as string,
    { expiresIn: "1d" },
  );

  return jwttoken;
};

export const updateUserCityService = async (userId: string, city: string) => {
  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { city },
    { new: true },
  ).select("-password");

  if (!updatedUser) {
    const error = new Error("User not found");
    (error as any).statusCode = 404;
    throw error;
  }

  return updatedUser;
};

export const getUserDetails = async (userData: any) => {
  if (userData) {
    const user = await User.findOne({ _id: userData.sub }).select("-password");
    return user;
  } else {
    const error = new Error("Session Expired. Please login again");
    (error as any).statusCode = 401;

    throw error;
  }
};

export const updateProfileService = async (userId: string, updateData: any) => {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error("User not found");
    (error as any).statusCode = 404;
    throw error;
  }

  if (updateData.password) {
    const bcrypt = await import("bcrypt");

    if (!updateData.currentPassword) {
      const error = new Error(
        "Current password is required to set a new password",
      );
      (error as any).statusCode = 400;
      throw error;
    }

    if (user.password) {
      const isMatch = await bcrypt.default.compare(
        updateData.currentPassword,
        user.password,
      );
      if (!isMatch) {
        const error = new Error("Current password does not match");
        (error as any).statusCode = 400;
        throw error;
      }
    } else {
      // User is setting a password for the first time (e.g. Google user)
      // We don't need currentPassword, but maybe it's better to verify identity?
      // For now, let's just allow it or log them in.
    }

    updateData.password = await bcrypt.default.hash(updateData.password, 10);
  } else {
    delete updateData.password;
  }

  delete updateData.currentPassword;

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $set: updateData },
    { new: true },
  ).select("-password");

  return updatedUser;
};

export const googleAuthUser = async (idToken: string, role?: Role) => {
  const ticket = await client.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  
  if (!ticket) {
    const error = new Error("Failed to verify Google token");
    (error as any).statusCode = 401;
    throw error;
  }

  const payload = (ticket as any).getPayload();
  if (!payload) {
    const error = new Error("Invalid Google token");
    (error as any).statusCode = 401;
    throw error;
  }

  const { email, name, picture } = payload;
  let user = await User.findOne({ email });

  if (!user) {
    if (!role) {
      const error = new Error("Role is required for new accounts");
      (error as any).statusCode = 400;
      throw error;
    }
    
    user = await User.create({
      name: name || "User",
      email,
      role,
      image: picture || "",
    });
  }

  const jwttoken = jwt.sign(
    {
      sub: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET as string,
    { expiresIn: "1d" },
  );

  return { token: jwttoken, user };
};
