import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        "w-full rounded-2xl border border-dayglow-line bg-white px-4 py-3 text-sm text-dayglow-ink outline-none transition placeholder:text-neutral-400 focus:border-dayglow-yellow focus:ring-4 focus:ring-yellow-300/20",
        className
      )}
      {...props}
    />
  );
});
