import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-32 w-full resize-y rounded-2xl border border-dayglow-line bg-white px-4 py-3 text-sm leading-6 text-dayglow-ink outline-none transition placeholder:text-neutral-400 focus:border-dayglow-yellow focus:ring-4 focus:ring-yellow-300/20",
        className
      )}
      {...props}
    />
  );
}
