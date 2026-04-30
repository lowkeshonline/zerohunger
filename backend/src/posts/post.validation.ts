import { z } from "zod";

export const createPostSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters long"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters long"),
  quantity: z.number().int().positive("Quantity must be a positive integer"),
  city: z.string().min(1, "City is required").optional(),
  image: z.string().optional(),
});

export const editPostSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters long")
    .optional(),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters long")
    .optional(),
  quantity: z
    .number()
    .int()
    .positive("Quantity must be a positive integer")
    .optional(),
  city: z.string().min(1, "City is required").optional(),
  image: z.string().optional(),
});
