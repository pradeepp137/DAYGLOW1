import { z } from "zod";

export const profileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(120, "Name cannot exceed 120 characters."),
  bio: z
    .string()
    .trim()
    .max(500, "Bio cannot exceed 500 characters.")
    .default(""),
  timezone: z
    .string()
    .trim()
    .min(1, "Select a timezone.")
    .max(100, "Timezone is invalid."),
  week_starts_on: z.coerce.number().int().min(0).max(6).default(1),
  avatar_url: z
    .union([z.string().url("Avatar must be a valid URL."), z.literal(""), z.null()])
    .transform((value) => (value === "" ? null : value))
    .optional()
    .default(null),
});
