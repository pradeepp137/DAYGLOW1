import {
  Activity,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Flame,
  Home,
  NotebookPen,
  Settings,
  Target
} from "lucide-react";

export const appNav = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: Home
  },
  {
    title: "Tasks",
    href: "/tasks",
    icon: CheckCircle2
  },
  {
    title: "Calendar",
    href: "/calendar",
    icon: CalendarDays
  },
  {
    title: "Notes",
    href: "/notes",
    icon: NotebookPen
  },
  {
    title: "Goals",
    href: "/goals",
    icon: Target
  },
  {
    title: "Habits",
    href: "/habits",
    icon: Flame
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: BarChart3
  },
  {
    title: "Activity",
    href: "/activity",
    icon: Activity
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings
  }
] as const;
