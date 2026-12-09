"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction } from "@/lib/actions/auth";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

const initialState = {
  ok: true as const,
  data: null
};

export function LoginForm({
  oauthError,
  statusMessage
}: {
  oauthError?: string | null;
  statusMessage?: string | null;
}) {
  const [state, formAction] = useActionState(signInAction, initialState);

  return (
    <>
      <FormMessage message={oauthError} />
      <FormMessage message={statusMessage} tone="success" />
      <form action={formAction} className="grid gap-4">
        <FormMessage message={!state.ok ? state.error : null} />
        <div>
          <label className="label" htmlFor="email">Email address</label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
          {!state.ok && state.fieldErrors?.email ? (
            <p className="mt-2 text-xs font-semibold text-red-600">
              {state.fieldErrors.email[0]}
            </p>
          ) : null}
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="label mb-0" htmlFor="password">Password</label>
            <Link href="/forgot-password" className="text-xs font-bold text-[#A78300] hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
          {!state.ok && state.fieldErrors?.password ? (
            <p className="mt-2 text-xs font-semibold text-red-600">
              {state.fieldErrors.password[0]}
            </p>
          ) : null}
        </div>
        <SubmitButton className="mt-2 w-full" pendingText="Signing in...">
          Sign in
        </SubmitButton>
        <p className="text-center text-sm font-semibold text-neutral-500">
          New to DayGlow?{" "}
          <Link href="/register" className="font-extrabold text-[#A78300] hover:underline">
            Create an account
          </Link>
        </p>
      </form>
      <GoogleSignInButton />
    </>
  );
}
