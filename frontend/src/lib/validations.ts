import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters long"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
  address: z.string().min(5, "Address must be at least 5 characters long"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters long").optional(),
  phone: z.string().min(10, "Phone number must be at least 10 digits").optional(),
  address: z.string().min(5, "Address must be at least 5 characters long").optional(),
  image: z.string().optional(),
  currentPassword: z.string().optional(),
  password: z.string().optional(),
});

export const createPostSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters long"),
  description: z.string().min(10, "Description must be at least 10 characters long"),
  quantity: z.preprocess((val) => Number(val), z.number().int().positive("Quantity must be a positive integer")),
  city: z.string().min(1, "City is required"),
  image: z.string().optional(),
});

export const editPostSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters long").optional(),
  description: z.string().min(10, "Description must be at least 10 characters long").optional(),
  quantity: z.preprocess((val) => Number(val), z.number().int().positive("Quantity must be a positive integer")).optional(),
  city: z.string().min(1, "City is required").optional(),
  image: z.string().optional(),
});
