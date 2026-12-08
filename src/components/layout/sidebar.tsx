"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { appNav } from "@/components/layout/nav-config";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn, initials } from "@/lib/utils";
import { signOutAction } from "@/lib/actions/auth";

export function Sidebar({
  profile,
  email
}: {
  profile: {
    full_name: string;
    avatar_url: string | null;
  } | null;
  email: string;
}) {
  const pathname = usePathname();
  const name = profile?.full_name || email.split("@")[0];

  return (
    <aside className="hidden min-h-screen w-72 border-r border-dayglow-line bg-white/85 px-4 py-5 backdrop-blur xl:fixed xl:flex xl:flex-col">
      <Logo />
      <nav className="mt-8 grid gap-1">
        {appNav.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition",
                active
                  ? "bg-dayglow-yellow text-dayglow-ink shadow-[0_10px_24px_rgba(255,214,51,0.32)]"
                  : "text-neutral-600 hover:bg-neutral-100 hover:text-dayglow-ink"
              )}
            >
              <Icon className="size-5" />
              {item.title}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-dayglow-line pt-4">
        <Link
          href="/settings"
          className="mb-3 flex items-center gap-3 rounded-2xl p-3 hover:bg-neutral-100"
        >
          <div className="grid size-11 place-items-center rounded-2xl bg-dayglow-yellow text-sm font-extrabold">
            {initials(name)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold">{name}</p>
            <p className="truncate text-xs font-semibold text-neutral-500">
              {email}
            </p>
          </div>
        </Link>
        <form action={signOutAction}>
          <Button variant="ghost" className="w-full justify-start">
            <LogOut className="size-4" />
            Sign out
          </Button>
        </form>
      </div>
    </aside>
  );
}
