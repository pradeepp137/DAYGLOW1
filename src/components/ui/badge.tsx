import * as React from "react";
import { cn } from "@/lib/utils";

const styles = {
  neutral: "bg-neutral-100 text-neutral-700",
  yellow: "bg-yellow-100 text-[#8A6A00]",
  green: "bg-emerald-100 text-emerald-700",
  red: "bg-red-100 text-red-700",
  blue: "bg-blue-100 text-blue-700",
  purple: "bg-violet-100 text-violet-700"
};

export function Badge({
  className,
  tone = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  tone?: keyof typeof styles;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold",
        styles[tone],
        className
      )}
      {...props}
    />
  );
}
