import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters long"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
  role: z.enum(["DONOR", "RECEIVER"], {
    required_error: "Role is required",
    invalid_type_error: "Role must be either DONOR or RECEIVER",
  }),
  address: z.string().min(5, "Address must be at least 5 characters long"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const updateCitySchema = z.object({
  city: z.string().min(1, "City is required"),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters long").optional(),
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .optional(),
  city: z.string().min(1, "City is required").optional(),
  address: z
    .string()
    .min(5, "Address must be at least 5 characters long")
    .optional(),
});
