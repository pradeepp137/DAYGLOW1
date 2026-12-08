import { z } from "zod";

export const habitSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Habit title is required.")
    .max(160, "Habit title cannot exceed 160 characters."),
  description: z
    .string()
    .trim()
    .max(2000, "Description cannot exceed 2,000 characters.")
    .default(""),
  icon: z.string().trim().min(1).max(40).default("check"),
  target_count: z.coerce.number().int().min(1).max(1000).default(1),
  active: z.boolean().default(true),
});

export const habitUpdateSchema = habitSchema.partial().extend({
  id: z.string().uuid("Invalid habit identifier."),
});

export const habitIdSchema = z.object({
  id: z.string().uuid("Invalid habit identifier."),
});

export const habitCompletionSchema = z.object({
  habit_id: z.string().uuid("Invalid habit identifier."),
  completed_on: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid completion date."),
  count: z.coerce.number().int().min(1).max(1000).default(1),
});
