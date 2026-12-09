import { Search } from "lucide-react";
import { Logo } from "@/components/brand/logo";

const titles: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Dashboard",
    subtitle: "Your day at a glance"
  },
  "/tasks": {
    title: "Tasks",
    subtitle: "Everything on your plate"
  },
  "/calendar": {
    title: "Calendar",
    subtitle: "Plan across the month"
  },
  "/notes": {
    title: "Notes",
    subtitle: "Thoughts and meeting notes"
  },
  "/goals": {
    title: "Goals",
    subtitle: "Track bigger outcomes"
  },
  "/habits": {
    title: "Habits",
    subtitle: "Build streaks one day at a time"
  },
  "/analytics": {
    title: "Analytics",
    subtitle: "Progress in numbers"
  },
  "/activity": {
    title: "Activity",
    subtitle: "Everything you have done"
  },
  "/profile": {
    title: "My profile",
    subtitle: "Your personal details and account"
  },
  "/settings": {
    title: "Settings",
    subtitle: "Profile and account preferences"
  }
};

export function Topbar({
  pathname
}: {
  pathname: string;
}) {
  const current =
    Object.entries(titles).find(([path]) => pathname.startsWith(path))?.[1] ??
    titles["/dashboard"];

  return (
    <header className="sticky top-0 z-30 border-b border-dayglow-line bg-dayglow-cream/85 px-4 py-4 backdrop-blur md:px-8 xl:ml-72">
      <div className="flex items-center gap-4">
        <Logo className="xl:hidden" />
        <div className="hidden md:block">
          <h1 className="text-xl font-extrabold tracking-tight">
            {current.title}
          </h1>
          <p className="text-xs font-semibold text-neutral-500">
            {current.subtitle}
          </p>
        </div>
        <div className="ml-auto hidden items-center gap-3 rounded-2xl border border-dayglow-line bg-white px-4 py-3 text-sm font-semibold text-neutral-500 shadow-sm md:flex">
          <Search className="size-4" />
          Press / to search inside pages
        </div>
      </div>
    </header>
  );
}
