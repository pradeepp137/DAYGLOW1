import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in"
};

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{
    error?: string | string[];
    deleted?: string | string[];
    switch?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const oauthError =
    params.error === "google_oauth"
      ? "Google sign-in could not be completed. Please try again."
      : null;
  const statusMessage =
    params.deleted === "1"
      ? "Your DayGlow data was deleted. Your sign-in account remains."
      : params.switch === "1"
        ? "Choose Google to select another account, or sign in with email."
        : null;

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to continue to your DayGlow workspace."
    >
      <LoginForm oauthError={oauthError} statusMessage={statusMessage} />
    </AuthCard>
  );
}
