import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthenticatedContext } from "@/lib/actions/helpers";
import { SettingsView } from "@/components/settings/settings-view";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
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
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <SettingsView
      initialProfile={profile}
      email={user.email ?? ""}
    />
  );
}
