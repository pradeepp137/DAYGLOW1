import { z } from "zod";
import { dateOfBirthSchema } from "@/lib/validators/auth";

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
  date_of_birth: dateOfBirthSchema.optional(),
});
