import * as React from "react";
import { cn } from "@/lib/utils";

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full rounded-2xl border border-dayglow-line bg-white px-4 py-3 text-sm font-semibold text-dayglow-ink outline-none transition focus:border-dayglow-yellow focus:ring-4 focus:ring-yellow-300/20",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}
