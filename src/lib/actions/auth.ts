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

export async function signInWithGoogleAction(
  _previousState: ActionResult<null>,
  _formData: FormData
): Promise<ActionResult<null>> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!siteUrl) {
    return actionError("Google sign-in is not configured. Please try again later.");
  }

  let redirectTo: string;
  try {
    const callbackUrl = new URL("/auth/callback", siteUrl);
    redirectTo = callbackUrl.toString();
  } catch {
    return actionError("Google sign-in is not configured. Please try again later.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      queryParams: { prompt: "select_account" }
    }
  });

  if (error) {
    return actionError(error.message);
  }

  if (!data.url) {
    return actionError("Could not start Google sign-in. Please try again.");
  }

  redirect(data.url);
}

export async function signUpAction(
  _previousState: ActionResult<null>,
  formData: FormData
): Promise<ActionResult<null>> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    dateOfBirth: formData.get("dateOfBirth"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword")
  });

  if (!parsed.success) {
    return actionError(
      "Check your registration details.",
      parsed.error.flatten().fieldErrors
    );
  }

  const supabase = await createClient();
  let emailRedirectTo: string;
  try {
    emailRedirectTo = new URL(
      "/auth/callback?next=%2Fdashboard",
      process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
    ).toString();
  } catch {
    return actionError("Sign-up redirects are not configured correctly.");
  }

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
        date_of_birth: parsed.data.dateOfBirth
      },
      emailRedirectTo
    }
  });

  if (error) {
    return actionError(error.message);
  }

  if (data.session) {
    redirect("/dashboard");
  }

  return {
    ok: true,
    data: null,
    message: "Account created. Check your email to confirm your address."
  };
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

async function signOutAndRedirect(path: string) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(`Could not sign out: ${error.message}`);
  }

  redirect(path);
}

export async function signOutAction() {
  await signOutAndRedirect("/login");
}

export async function switchAccountAction() {
  await signOutAndRedirect("/login?switch=1");
}

export async function createNewAccountAction() {
  await signOutAndRedirect("/register");
}
