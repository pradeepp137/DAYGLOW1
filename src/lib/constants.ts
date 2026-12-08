import type { TaskCategory, TaskPriority } from "@/lib/supabase/types";

export const CATEGORY_META: Record<
  TaskCategory,
  { label: string; color: string; tone: string }
> = {
  home: { label: "Home", color: "#4C8DFF", tone: "blue" },
  college: { label: "College", color: "#8B6CF6", tone: "purple" },
  work: { label: "Work", color: "#E9BE12", tone: "yellow" },
  shopping: { label: "Shopping", color: "#2FB573", tone: "green" },
  personal: { label: "Personal", color: "#FF9F43", tone: "yellow" },
  important: { label: "Important", color: "#EF5350", tone: "red" }
};

export const CATEGORIES = Object.keys(CATEGORY_META) as TaskCategory[];

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; tone: "green" | "yellow" | "red"; weight: number }
> = {
  low: { label: "Low", tone: "green", weight: 1 },
  medium: { label: "Medium", tone: "yellow", weight: 2 },
  high: { label: "High", tone: "red", weight: 3 }
};

export const PRIORITIES: TaskPriority[] = ["low", "medium", "high"];

export const HABIT_ICONS = [
  "check",
  "book",
  "dumbbell",
  "droplet",
  "sunrise",
  "moon",
  "brain",
  "heart",
  "code",
  "pen"
];

export const TIMEZONES = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Los_Angeles",
  "Australia/Sydney",
  "UTC"
];
