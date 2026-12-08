import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
}

const variants = {
  primary: "bg-dayglow-yellow text-dayglow-ink shadow-[0_12px_28px_rgba(255,214,51,0.35)] hover:bg-[#E9BE12]",
  secondary: "bg-neutral-100 text-dayglow-ink hover:bg-neutral-200",
  danger: "bg-red-50 text-red-600 hover:bg-red-100",
  ghost: "bg-transparent text-neutral-600 hover:bg-neutral-100 hover:text-dayglow-ink"
};

const sizes = {
  sm: "rounded-xl px-3 py-2 text-xs",
  md: "rounded-2xl px-4 py-3 text-sm",
  lg: "rounded-2xl px-6 py-4 text-base"
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-bold transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}
