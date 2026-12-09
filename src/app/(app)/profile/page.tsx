import type { Metadata } from "next";
import { getAuthenticatedContext } from "@/lib/actions/helpers";
import { ProfileView } from "@/components/profile/profile-view";

export const metadata: Metadata = { title: "My profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const { supabase, user } = await getAuthenticatedContext();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) {
    throw new Error(`Could not load profile: ${error.message}`);
  }

  const appProvider =
    typeof user.app_metadata.provider === "string"
      ? user.app_metadata.provider
      : null;
  const linkedProviders = Array.isArray(user.app_metadata.providers)
    ? user.app_metadata.providers.filter(
        (provider): provider is string => typeof provider === "string"
      )
    : [];
  const providers = Array.from(
    new Set([appProvider, ...linkedProviders].filter(
      (provider): provider is string => Boolean(provider)
    ))
  );
  const signInMethods = providers.map((provider) =>
    provider === "google"
      ? "Google"
      : provider === "email"
        ? "Email"
        : provider
  );

  return (
    <ProfileView
      initialProfile={profile}
      email={user.email ?? ""}
      signInMethods={signInMethods}
      canChangePassword={providers.includes("email")}
    />
  );
}
