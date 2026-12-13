import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PathnameAwareTopbar } from "@/components/layout/pathname-provider";
import { Providers } from "@/components/providers";
import { getAuthenticatedContext } from "@/lib/actions/helpers";

export default async function AppLayout({
  children
}: {
  children: React.ReactNode;
}) {
  let context: Awaited<ReturnType<typeof getAuthenticatedContext>>;
  try {
    context = await getAuthenticatedContext();
  } catch (error) {
    if (error instanceof Error && error.message === "AUTH_REQUIRED") {
      redirect("/login");
    }
    throw error;
  }

  const { supabase, user } = context;
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name,avatar_url,date_of_birth")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load profile: ${error.message}`);
  }

  if (!profile?.date_of_birth) {
    redirect("/complete-profile");
  }

  return (
    <Providers>
      <div className="min-h-screen min-w-0">
        <Sidebar profile={profile} email={user.email ?? "user@dayglow.app"} />
        <PathnameAwareTopbar />
        <main className="min-w-0 overflow-x-hidden px-4 pb-28 pt-6 md:px-8 xl:ml-72 xl:pb-10">
          <div className="mx-auto w-full min-w-0 max-w-7xl">{children}</div>
        </main>
        <MobileNav
          profile={profile}
          email={user.email ?? "user@dayglow.app"}
        />
      </div>
    </Providers>
  );
}
