import { z } from "zod";

export const createClaimSchema = z.object({
  postId: z.string().min(1, "Post ID is required"),
});
