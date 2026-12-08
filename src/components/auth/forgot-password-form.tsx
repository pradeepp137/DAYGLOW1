"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetPasswordRequestAction } from "@/lib/actions/auth";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

const initialState = {
  ok: true as const,
  data: null
};

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(
    resetPasswordRequestAction,
    initialState
  );

  return (
    <form action={formAction} className="grid gap-4">
      <FormMessage
        message={state.ok ? state.message : state.error}
        tone={state.ok && state.message ? "success" : "error"}
      />
      <div>
        <label className="label" htmlFor="email">Email address</label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <SubmitButton className="mt-2 w-full" pendingText="Sending link...">
        Send recovery link
      </SubmitButton>
      <p className="text-center text-sm font-semibold text-neutral-500">
        Remembered it?{" "}
        <Link href="/login" className="font-extrabold text-[#A78300] hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
