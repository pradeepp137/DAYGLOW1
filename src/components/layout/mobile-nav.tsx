"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { appNav } from "@/components/layout/nav-config";
import { cn } from "@/lib/utils";
import { ProfileAvatar } from "@/components/profile/profile-avatar";

const visible = ["/dashboard", "/tasks", "/calendar", "/notes", "/analytics"];

export function MobileNav({
  profile,
  email
}: {
  profile: {
    full_name: string;
    avatar_url: string | null;
  };
  email: string;
}) {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-dayglow-line bg-white/95 px-1 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur xl:hidden">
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
                "flex min-w-0 flex-col items-center gap-1 rounded-2xl px-0.5 py-2 text-[10px] font-extrabold",
                active
                  ? "bg-dayglow-soft text-[#A78300]"
                  : "text-neutral-500"
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="size-5 shrink-0" />
              <span className="max-w-full truncate">{item.title}</span>
            </Link>
          );
        })}
      <Link
        href="/profile"
        className={cn(
          "flex min-w-0 flex-col items-center gap-1 rounded-2xl px-0.5 py-1 text-[10px] font-extrabold",
          pathname.startsWith("/profile")
            ? "bg-dayglow-soft text-[#A78300]"
            : "text-neutral-500"
        )}
        aria-current={pathname.startsWith("/profile") ? "page" : undefined}
        aria-label={`Profile for ${profile.full_name || email}`}
      >
        <ProfileAvatar
          avatarUrl={profile.avatar_url}
          fullName={profile.full_name || email.split("@")[0]}
          size="sm"
        />
        <span className="max-w-full truncate">Profile</span>
      </Link>
    </nav>
  );
}
