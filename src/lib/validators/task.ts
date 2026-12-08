import { z } from "zod";

const optionalDateTime = z
  .union([z.string().datetime({ offset: true }), z.literal(""), z.null()])
  .transform((value) => (value === "" ? null : value));

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Task title is required.")
    .max(160, "Task title cannot exceed 160 characters."),
  description: z
    .string()
    .trim()
    .max(10000, "Description cannot exceed 10,000 characters.")
    .default(""),
  due_at: optionalDateTime.optional().default(null),
  priority: z.enum(["low", "medium", "high"]),
  category: z.enum([
    "home",
    "college",
    "work",
    "shopping",
    "personal",
    "important",
  ]),
});

export const taskUpdateSchema = taskSchema.partial().extend({
  id: z.string().uuid("Invalid task identifier."),
});

export const taskToggleSchema = z.object({
  id: z.string().uuid("Invalid task identifier."),
  completed: z.boolean(),
});

export const taskIdSchema = z.object({
  id: z.string().uuid("Invalid task identifier."),
});
