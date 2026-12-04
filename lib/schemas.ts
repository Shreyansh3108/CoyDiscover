import { z } from "zod";

export const swipeRequestSchema = z.object({
  profileId: z.string().trim().min(1, "profileId is required"),
  action: z.enum(["like", "pass"]),
});

export const feedLimitSchema = z.coerce.number().int().min(1).max(100);

export type SwipeRequestInput = z.infer<typeof swipeRequestSchema>;