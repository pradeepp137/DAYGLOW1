import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  icon,
  label,
  value,
  hint,
  tone = "default"
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  hint?: string;
  tone?: "default" | "yellow" | "green" | "red";
}) {
  const toneClass = {
    default: "bg-white",
    yellow: "bg-dayglow-soft",
    green: "bg-emerald-50",
    red: "bg-red-50"
  }[tone];

  return (
    <div className={cn("card card-pad", toneClass)}>
      <div className="flex items-center justify-between">
        <span className="grid size-10 place-items-center rounded-2xl bg-dayglow-cream text-[#A78300]">
          {icon}
        </span>
        {hint ? (
          <span className="text-xs font-bold text-neutral-400">{hint}</span>
        ) : null}
      </div>
      <p className="mt-4 text-3xl font-extrabold tracking-tight">{value}</p>
      <p className="text-sm font-semibold text-neutral-500">{label}</p>
    </div>
  );
}
