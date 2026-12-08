"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  emailSchema,
  loginSchema,
  passwordSchema,
  registerSchema
} from "@/lib/validators/auth";
import { actionError, type ActionResult } from "@/lib/actions/types";

export async function signInAction(
  _previousState: ActionResult<null>,
  formData: FormData
): Promise<ActionResult<null>> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password")
  });

  if (!parsed.success) {
    return actionError(
      "Check your email and password.",
      parsed.error.flatten().fieldErrors
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return actionError(error.message);
  }

  redirect("/dashboard");
}

export async function signUpAction(
  _previousState: ActionResult<null>,
  formData: FormData
): Promise<ActionResult<null>> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password")
  });

  if (!parsed.success) {
    return actionError(
      "Check your registration details.",
      parsed.error.flatten().fieldErrors
    );
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback`
    }
  });

  if (error) {
    return actionError(error.message);
  }

  redirect("/dashboard");
}

export async function resetPasswordRequestAction(
  _previousState: ActionResult<null>,
  formData: FormData
): Promise<ActionResult<null>> {
  const parsed = emailSchema.safeParse({
    email: formData.get("email")
  });

  if (!parsed.success) {
    return actionError(
      "Enter a valid email address.",
      parsed.error.flatten().fieldErrors
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/reset-password`
    }
  );

  if (error) {
    return actionError(error.message);
  }

  return {
    ok: true,
    data: null,
    message: "Password recovery link sent. Check your inbox."
  };
}

export async function updatePasswordAction(
  _previousState: ActionResult<null>,
  formData: FormData
): Promise<ActionResult<null>> {
  const parsed = passwordSchema.safeParse({
    password: formData.get("password"),
    confirmation: formData.get("confirmation")
  });

  if (!parsed.success) {
    return actionError(
      "Check the new password.",
      parsed.error.flatten().fieldErrors
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password
  });

  if (error) {
    return actionError(error.message);
  }

  return {
    ok: true,
    data: null,
    message: "Password updated."
  };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
