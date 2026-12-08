"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { appNav } from "@/components/layout/nav-config";
import { cn } from "@/lib/utils";

const visible = ["/dashboard", "/tasks", "/calendar", "/notes", "/analytics"];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-dayglow-line bg-white/95 px-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur xl:hidden">
      {appNav
        .filter((item) => visible.includes(item.href))
        .map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[10px] font-extrabold",
                active
                  ? "bg-dayglow-soft text-[#A78300]"
                  : "text-neutral-500"
              )}
            >
              <Icon className="size-5" />
              {item.title}
            </Link>
          );
        })}
    </nav>
  );
}
