import bcrypt from "bcrypt";
import User from "./auth.model.js";
import jwt from "jsonwebtoken";

type Role = "DONOR" | "RECEIVER";

interface UserData {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: Role;
  city: string;
}

export const signupUser = async (userData: UserData) => {
  const { name, email, phone, password, role, city } = userData;

  const userExists = await User.findOne({ email });

  if (!userExists) {
    const hashedPass = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      phone,
      password: hashedPass,
      role,
      city,
    });

    return {
      name,
      email,
      phone,
      role,
      city,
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
