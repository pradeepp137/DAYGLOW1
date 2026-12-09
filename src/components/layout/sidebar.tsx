"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut, Settings, UserRound } from "lucide-react";
import { appNav } from "@/components/layout/nav-config";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import {
  signOutAction,
  switchAccountAction
} from "@/lib/actions/auth";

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
  const [menuOpen, setMenuOpen] = useState(false);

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
      <div className="relative mt-auto border-t border-dayglow-line pt-4">
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          aria-controls="sidebar-profile-menu"
          onClick={() => setMenuOpen((open) => !open)}
          className="flex w-full items-center gap-3 rounded-2xl p-3 text-left hover:bg-neutral-100"
        >
          <ProfileAvatar
            avatarUrl={profile?.avatar_url ?? null}
            fullName={name}
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold">{name}</p>
            <p className="truncate text-xs font-semibold text-neutral-500">
              {email}
            </p>
          </div>
          <ChevronDown className="ml-auto size-4 shrink-0 text-neutral-500" />
        </button>
        {menuOpen ? (
          <div
            id="sidebar-profile-menu"
            role="menu"
            className="absolute bottom-full left-0 z-50 mb-3 w-full rounded-2xl border border-dayglow-line bg-white p-2 shadow-glow-lg"
          >
            <Link
              href="/profile"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-neutral-700 hover:bg-dayglow-cream"
            >
              <UserRound className="size-4" />
              My profile
            </Link>
            <Link
              href="/settings"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-neutral-700 hover:bg-dayglow-cream"
            >
              <Settings className="size-4" />
              Settings
            </Link>
            <form action={switchAccountAction}>
              <Button
                type="submit"
                variant="ghost"
                role="menuitem"
                className="w-full justify-start px-3 py-2 text-sm"
              >
                <UserRound className="size-4" />
                Switch account
              </Button>
            </form>
            <form action={signOutAction}>
              <Button
                type="submit"
                variant="ghost"
                role="menuitem"
                className="w-full justify-start px-3 py-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="size-4" />
                Log out
              </Button>
            </form>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
