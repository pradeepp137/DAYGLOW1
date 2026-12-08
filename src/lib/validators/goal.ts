import { z } from "zod";

const optionalDate = z
  .union([
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date."),
    z.literal(""),
    z.null(),
  ])
  .transform((value) => (value === "" ? null : value));

export const goalSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Goal title is required.")
    .max(160, "Goal title cannot exceed 160 characters."),
  description: z
    .string()
    .trim()
    .max(10000, "Description cannot exceed 10,000 characters.")
    .default(""),
  deadline: optionalDate.optional().default(null),
  progress: z.coerce.number().int().min(0).max(100).default(0),
});

export const goalUpdateSchema = goalSchema.partial().extend({
  id: z.string().uuid("Invalid goal identifier."),
});

export const goalIdSchema = z.object({
  id: z.string().uuid("Invalid goal identifier."),
});

export const milestoneSchema = z.object({
  goal_id: z.string().uuid("Invalid goal identifier."),
  title: z
    .string()
    .trim()
    .min(1, "Milestone title is required.")
    .max(160, "Milestone title cannot exceed 160 characters."),
  position: z.coerce.number().int().min(0).default(0),
});

export const milestoneUpdateSchema = z.object({
  id: z.string().uuid("Invalid milestone identifier."),
  title: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .optional(),
  position: z.coerce.number().int().min(0).optional(),
  completed: z.boolean().optional(),
});

export const milestoneIdSchema = z.object({
  id: z.string().uuid("Invalid milestone identifier."),
});
