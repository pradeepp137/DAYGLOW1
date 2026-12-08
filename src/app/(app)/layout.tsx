import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PathnameAwareTopbar } from "@/components/layout/pathname-provider";
import { Providers } from "@/components/providers";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name,avatar_url")
    .eq("id", user.id)
    .single();

  return (
    <Providers>
      <div className="min-h-screen">
        <Sidebar profile={profile} email={user.email ?? "user@dayglow.app"} />
        <PathnameAwareTopbar />
        <main className="px-4 pb-28 pt-6 md:px-8 xl:ml-72 xl:pb-10">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
        <MobileNav />
      </div>
    </Providers>
  );
}
