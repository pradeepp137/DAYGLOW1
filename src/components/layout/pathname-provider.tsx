"use client";

import { usePathname } from "next/navigation";
import { Topbar } from "@/components/layout/topbar";

export function PathnameAwareTopbar() {
  const pathname = usePathname();
  return <Topbar pathname={pathname} />;
}
