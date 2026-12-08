import Link from "next/link";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/dashboard",
  className
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 font-extrabold tracking-tight text-dayglow-ink",
        className
      )}
    >
      <span className="grid size-10 place-items-center rounded-2xl bg-dayglow-yellow shadow-[0_10px_30px_rgba(255,214,51,0.35)]">
        <Sparkles className="size-5" />
      </span>
      DayGlow
    </Link>
  );
}
