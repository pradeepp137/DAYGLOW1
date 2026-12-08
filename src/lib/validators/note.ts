import { z } from "zod";

export const noteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Note title is required.")
    .max(160, "Note title cannot exceed 160 characters."),
  content: z
    .string()
    .max(100000, "Note cannot exceed 100,000 characters.")
    .default(""),
});

export const noteUpdateSchema = noteSchema.partial().extend({
  id: z.string().uuid("Invalid note identifier."),
});

export const noteIdSchema = z.object({
  id: z.string().uuid("Invalid note identifier."),
});
