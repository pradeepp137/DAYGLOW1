"use client";

import { useActionState, useState } from "react";
import { completeProfileAction } from "@/lib/actions/profile";
import { DateOfBirthFields } from "@/components/auth/date-of-birth-fields";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

const initialState = {
  ok: true as const,
  data: null
};

export function CompleteProfileForm({ initialName }: { initialName: string }) {
  const [state, formAction] = useActionState(completeProfileAction, initialState);
  const [dateOfBirth, setDateOfBirth] = useState("");

  return (
    <form action={formAction} className="grid gap-4">
      <FormMessage message={!state.ok ? state.error : null} />
      <div>
        <label className="label" htmlFor="completeFullName">Full name</label>
        <Input
          id="completeFullName"
          name="full_name"
          autoComplete="name"
          defaultValue={initialName}
          required
        />
        {!state.ok && state.fieldErrors?.full_name ? (
          <p className="mt-2 text-xs font-semibold text-red-600">
            {state.fieldErrors.full_name[0]}
          </p>
        ) : null}
      </div>
      <div>
        <DateOfBirthFields
          id="completeDateOfBirth"
          name="date_of_birth"
          value={dateOfBirth}
          onChange={setDateOfBirth}
        />
        {!state.ok && state.fieldErrors?.date_of_birth ? (
          <p className="mt-2 text-xs font-semibold text-red-600">
            {state.fieldErrors.date_of_birth[0]}
          </p>
        ) : null}
      </div>
      <SubmitButton className="w-full" pendingText="Saving profile...">
        Continue to DayGlow
      </SubmitButton>
    </form>
  );
}
