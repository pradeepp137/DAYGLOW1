import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create account"
};

export default function RegisterPage() {
  return (
    <AuthCard
      title="Create your account"
      subtitle="Start organising your tasks, notes, goals and habits."
    >
      <RegisterForm />
    </AuthCard>
  );
}
