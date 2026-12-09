import { z } from "zod";
import { calculateAge, localDateKey } from "@/lib/date";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must contain at least 8 characters."),
});

export const dateOfBirthSchema = z.string().superRefine((value, context) => {
  const age = calculateAge(value);

  if (age === null) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Enter a valid date of birth.",
    });
    return;
  }

  if (value >= localDateKey()) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Date of birth must be in the past.",
    });
    return;
  }

  if (age < 13) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "You must be at least 13 years old.",
    });
  }
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Enter your full name.")
      .max(120, "Name cannot exceed 120 characters."),
    dateOfBirth: dateOfBirthSchema,
    email: z.string().trim().email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must contain at least 8 characters.")
      .max(128, "Password cannot exceed 128 characters."),
    confirmPassword: z.string(),
  })
  .superRefine((value, context) => {
    if (value.password !== value.confirmPassword) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords do not match.",
        path: ["confirmPassword"],
      });
    }
  });

export const emailSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const passwordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must contain at least 8 characters.")
      .max(128, "Password cannot exceed 128 characters."),
    confirmation: z.string(),
  })
  .refine((value) => value.password === value.confirmation, {
    message: "Passwords do not match.",
    path: ["confirmation"],
  });
