"use server";

import { revalidatePath } from "next/cache";
import { profileSchema } from "@/lib/validators/profile";
import {
  getAuthenticatedContext,
  logActivity,
  readableDatabaseError,
} from "@/lib/actions/helpers";
import { actionError, type ActionResult } from "@/lib/actions/types";
import type { Profile } from "@/lib/supabase/types";

export async function getProfile(): Promise<ActionResult<Profile>> {
  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error) return actionError(readableDatabaseError(error));
    return { ok: true, data };
  } catch {
    return actionError("You must be signed in to view your profile.");
  }
}

export async function updateProfile(
  input: unknown
): Promise<ActionResult<Profile>> {
  const parsed = profileSchema.safeParse(input);

  if (!parsed.success) {
    return actionError(
      "Check your profile details and try again.",
      parsed.error.flatten().fieldErrors
    );
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase
      .from("profiles")
      .update(parsed.data)
      .eq("id", user.id)
      .select()
      .single();

    if (error) return actionError(readableDatabaseError(error));

    await supabase.auth.updateUser({
      data: { full_name: data.full_name },
    });

    await logActivity(supabase, {
      userId: user.id,
      kind: "profile_updated",
      entityType: "profile",
      entityId: user.id,
      message: "Updated profile settings",
    });

    revalidatePath("/", "layout");
    revalidatePath("/settings");
    revalidatePath("/dashboard");
    revalidatePath("/activity");

    return { ok: true, data, message: "Profile saved." };
  } catch {
    return actionError("You must be signed in to update your profile.");
  }
}
