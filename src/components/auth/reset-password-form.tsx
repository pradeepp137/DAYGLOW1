"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updatePasswordAction } from "@/lib/actions/auth";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

const initialState = {
  ok: true as const,
  data: null
};

export function ResetPasswordForm() {
  const [state, formAction] = useActionState(
    updatePasswordAction,
    initialState
  );

  return (
    <form action={formAction} className="grid gap-4">
      <FormMessage
        message={state.ok ? state.message : state.error}
        tone={state.ok && state.message ? "success" : "error"}
      />
      <div>
        <label className="label" htmlFor="password">New password</label>
        <Input id="password" name="password" type="password" autoComplete="new-password" required />
      </div>
      <div>
        <label className="label" htmlFor="confirmation">Confirm password</label>
        <Input id="confirmation" name="confirmation" type="password" autoComplete="new-password" required />
      </div>
      <SubmitButton className="mt-2 w-full" pendingText="Updating password...">
        Update password
      </SubmitButton>
      <p className="text-center text-sm font-semibold text-neutral-500">
        <Link href="/login" className="font-extrabold text-[#A78300] hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
