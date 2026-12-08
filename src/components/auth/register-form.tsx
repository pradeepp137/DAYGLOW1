"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUpAction } from "@/lib/actions/auth";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

const initialState = {
  ok: true as const,
  data: null
};

export function RegisterForm() {
  const [state, formAction] = useActionState(signUpAction, initialState);

  return (
    <form action={formAction} className="grid gap-4">
      <FormMessage message={!state.ok ? state.error : null} />
      <div>
        <label className="label" htmlFor="fullName">Full name</label>
        <Input id="fullName" name="fullName" autoComplete="name" required />
        {!state.ok && state.fieldErrors?.fullName ? (
          <p className="mt-2 text-xs font-semibold text-red-600">
            {state.fieldErrors.fullName[0]}
          </p>
        ) : null}
      </div>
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
        <label className="label" htmlFor="password">Password</label>
        <Input id="password" name="password" type="password" autoComplete="new-password" required />
        {!state.ok && state.fieldErrors?.password ? (
          <p className="mt-2 text-xs font-semibold text-red-600">
            {state.fieldErrors.password[0]}
          </p>
        ) : null}
      </div>
      <SubmitButton className="mt-2 w-full" pendingText="Creating account...">
        Create account
      </SubmitButton>
      <p className="text-center text-sm font-semibold text-neutral-500">
        Already have an account?{" "}
        <Link href="/login" className="font-extrabold text-[#A78300] hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
