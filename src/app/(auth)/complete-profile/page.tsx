import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { CompleteProfileForm } from "@/components/auth/complete-profile-form";
import { getAuthenticatedContext } from "@/lib/actions/helpers";

export const metadata: Metadata = { title: "Complete your profile" };
export const dynamic = "force-dynamic";

export default async function CompleteProfilePage() {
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
    .select("full_name,date_of_birth")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load profile: ${error.message}`);
  }

  if (profile?.date_of_birth) {
    redirect("/dashboard");
  }

  const metadataName =
    typeof user.user_metadata.full_name === "string"
      ? user.user_metadata.full_name
      : typeof user.user_metadata.name === "string"
        ? user.user_metadata.name
        : "";

  return (
    <AuthCard
      title="Complete your profile"
      subtitle="Add your date of birth so DayGlow can finish setting up your account."
    >
      <CompleteProfileForm
        initialName={profile?.full_name || metadataName}
      />
    </AuthCard>
  );
}
