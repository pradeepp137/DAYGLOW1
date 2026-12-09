"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  getAuthenticatedContext,
  logActivity,
  readableDatabaseError
} from "@/lib/actions/helpers";
import { actionError, type ActionResult } from "@/lib/actions/types";
import { dateOfBirthSchema } from "@/lib/validators/auth";
import { profileSchema } from "@/lib/validators/profile";
import type { Profile } from "@/lib/supabase/types";
import { z } from "zod";

const completionSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name.").max(120),
  date_of_birth: dateOfBirthSchema
});

const avatarTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxAvatarSize = 2 * 1024 * 1024;
const avatarPublicPath = "/storage/v1/object/public/avatars/";

function getOwnedAvatarPath(avatarUrl: string | null, userId: string) {
  if (!avatarUrl) return null;

  try {
    const pathname = new URL(avatarUrl).pathname;
    const pathStart = pathname.indexOf(avatarPublicPath);
    if (pathStart < 0) return null;

    const objectPath = decodeURIComponent(
      pathname.slice(pathStart + avatarPublicPath.length)
    );
    return objectPath.startsWith(`${userId}/`) ? objectPath : null;
  } catch {
    return null;
  }
}

function revalidateProfile() {
  revalidatePath("/", "layout");
  revalidatePath("/profile");
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/activity");
}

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
  } catch (error) {
    if (error instanceof Error && error.message === "AUTH_REQUIRED") {
      return actionError("You must be signed in to view your profile.");
    }
    throw error;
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

  let context: Awaited<ReturnType<typeof getAuthenticatedContext>>;
  try {
    context = await getAuthenticatedContext();
  } catch (error) {
    if (error instanceof Error && error.message === "AUTH_REQUIRED") {
      return actionError("You must be signed in to update your profile.");
    }
    throw error;
  }

  const { supabase, user } = context;
  const { data, error } = await supabase
    .from("profiles")
    .update(parsed.data)
    .eq("id", user.id)
    .select()
    .single();

  if (error) return actionError(readableDatabaseError(error));

  const metadata: { full_name: string; date_of_birth?: string } = {
    full_name: data.full_name
  };
  if (parsed.data.date_of_birth) {
    metadata.date_of_birth = parsed.data.date_of_birth;
  }

  const { error: metadataError } = await supabase.auth.updateUser({
    data: metadata
  });
  if (metadataError) {
    console.error("Profile metadata update failed:", metadataError.message);
    return actionError("Profile saved, but account metadata could not be updated.");
  }

  await logActivity(supabase, {
    userId: user.id,
    kind: "profile_updated",
    entityType: "profile",
    entityId: user.id,
    message: "Updated profile settings"
  });

  revalidateProfile();
  return { ok: true, data, message: "Profile saved." };
}

export async function completeProfileAction(
  _previousState: ActionResult<null>,
  formData: FormData
): Promise<ActionResult<null>> {
  const parsed = completionSchema.safeParse({
    full_name: formData.get("full_name"),
    date_of_birth: formData.get("date_of_birth")
  });

  if (!parsed.success) {
    return actionError(
      "Check your profile details and try again.",
      parsed.error.flatten().fieldErrors
    );
  }

  let context: Awaited<ReturnType<typeof getAuthenticatedContext>>;
  try {
    context = await getAuthenticatedContext();
  } catch (error) {
    if (error instanceof Error && error.message === "AUTH_REQUIRED") {
      return actionError("You must be signed in to complete your profile.");
    }
    throw error;
  }

  const { supabase, user } = context;
  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      full_name: parsed.data.full_name,
      date_of_birth: parsed.data.date_of_birth
    },
    { onConflict: "id" }
  );

  if (error) return actionError(readableDatabaseError(error));

  const { error: metadataError } = await supabase.auth.updateUser({
    data: {
      full_name: parsed.data.full_name,
      date_of_birth: parsed.data.date_of_birth
    }
  });
  if (metadataError) {
    console.error("Completed profile metadata update failed:", metadataError.message);
    return actionError("Profile saved, but account metadata could not be updated.");
  }

  revalidateProfile();
  redirect("/dashboard");
}

export async function uploadAvatarAction(
  formData: FormData
): Promise<ActionResult<string>> {
  const file = formData.get("file");
  if (
    !(file instanceof Blob) ||
    !avatarTypes.has(file.type) ||
    file.size === 0 ||
    file.size > maxAvatarSize
  ) {
    return actionError("Choose a JPEG, PNG or WebP image smaller than 2 MB.");
  }

  let context: Awaited<ReturnType<typeof getAuthenticatedContext>>;
  try {
    context = await getAuthenticatedContext();
  } catch (error) {
    if (error instanceof Error && error.message === "AUTH_REQUIRED") {
      return actionError("You must be signed in to upload a profile photo.");
    }
    throw error;
  }

  const { supabase, user } = context;
  const { data: current, error: currentError } = await supabase
    .from("profiles")
    .select("avatar_url")
    .eq("id", user.id)
    .single();

  if (currentError) return actionError(readableDatabaseError(currentError));

  const extension =
    file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const objectPath = `${user.id}/${randomUUID()}.${extension}`;
  const storage = supabase.storage.from("avatars");
  const { error: uploadError } = await storage.upload(objectPath, file, {
    contentType: file.type,
    cacheControl: "3600",
    upsert: false
  });

  if (uploadError) return actionError(uploadError.message);

  const { data: publicUrl } = storage.getPublicUrl(objectPath);
  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: publicUrl.publicUrl })
    .eq("id", user.id);

  if (updateError) {
    const { error: cleanupError } = await storage.remove([objectPath]);
    if (cleanupError) {
      console.error("Failed to clean up an unlinked avatar:", cleanupError.message);
    }
    return actionError(readableDatabaseError(updateError));
  }

  const oldObjectPath = getOwnedAvatarPath(current.avatar_url, user.id);
  if (oldObjectPath && oldObjectPath !== objectPath) {
    const { error: removeError } = await storage.remove([oldObjectPath]);
    if (removeError) {
      console.error("Old avatar cleanup failed:", removeError.message);
    }
  }

  revalidateProfile();
  return { ok: true, data: publicUrl.publicUrl, message: "Profile photo updated." };
}

export async function removeAvatarAction(
  avatarUrl: string | null
): Promise<ActionResult<null>> {
  let context: Awaited<ReturnType<typeof getAuthenticatedContext>>;
  try {
    context = await getAuthenticatedContext();
  } catch (error) {
    if (error instanceof Error && error.message === "AUTH_REQUIRED") {
      return actionError("You must be signed in to remove a profile photo.");
    }
    throw error;
  }

  const { supabase, user } = context;
  const objectPath = getOwnedAvatarPath(avatarUrl, user.id);
  if (objectPath) {
    const { error } = await supabase.storage.from("avatars").remove([objectPath]);
    if (error) return actionError(error.message);
  }

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_url: null })
    .eq("id", user.id);

  if (error) return actionError(readableDatabaseError(error));

  revalidateProfile();
  return { ok: true, data: null, message: "Profile photo removed." };
}

export async function deleteMyDataAction(
  _previousState: ActionResult<null>,
  formData: FormData
): Promise<ActionResult<null>> {
  if (formData.get("confirmation") !== "DELETE") {
    return actionError("Type DELETE to confirm removing your data.");
  }

  let context: Awaited<ReturnType<typeof getAuthenticatedContext>>;
  try {
    context = await getAuthenticatedContext();
  } catch (error) {
    if (error instanceof Error && error.message === "AUTH_REQUIRED") {
      return actionError("You must be signed in to delete your data.");
    }
    throw error;
  }

  const { supabase, user } = context;
  const storage = supabase.storage.from("avatars");
  const { data: avatarFiles, error: listError } = await storage.list(user.id, {
    limit: 1000
  });

  if (listError) return actionError(listError.message);

  const avatarPaths = (avatarFiles ?? [])
    .filter((file) => file.id !== null)
    .map((file) => `${user.id}/${file.name}`);

  if (avatarPaths.length > 0) {
    const { error } = await storage.remove(avatarPaths);
    if (error) return actionError(error.message);
  }

  const { error: completionError } = await supabase
    .from("habit_completions")
    .delete()
    .eq("user_id", user.id);
  if (completionError) return actionError(readableDatabaseError(completionError));

  const { error: milestoneError } = await supabase
    .from("goal_milestones")
    .delete()
    .eq("user_id", user.id);
  if (milestoneError) return actionError(readableDatabaseError(milestoneError));

  const { error: taskError } = await supabase
    .from("tasks")
    .delete()
    .eq("user_id", user.id);
  if (taskError) return actionError(readableDatabaseError(taskError));

  const { error: noteError } = await supabase
    .from("notes")
    .delete()
    .eq("user_id", user.id);
  if (noteError) return actionError(readableDatabaseError(noteError));

  const { error: goalError } = await supabase
    .from("goals")
    .delete()
    .eq("user_id", user.id);
  if (goalError) return actionError(readableDatabaseError(goalError));

  const { error: habitError } = await supabase
    .from("habits")
    .delete()
    .eq("user_id", user.id);
  if (habitError) return actionError(readableDatabaseError(habitError));

  const { error: activityError } = await supabase
    .from("activity_history")
    .delete()
    .eq("user_id", user.id);
  if (activityError) return actionError(readableDatabaseError(activityError));

  const { error: profileError } = await supabase
    .from("profiles")
    .delete()
    .eq("id", user.id);
  if (profileError) return actionError(readableDatabaseError(profileError));

  const { error: metadataError } = await supabase.auth.updateUser({
    data: {
      full_name: null,
      date_of_birth: null,
      picture: null,
      avatar_url: null
    }
  });
  if (metadataError) {
    console.error("Profile data was deleted but metadata cleanup failed:", metadataError.message);
    return actionError("Your data was deleted, but account metadata could not be cleared.");
  }

  const { error: signOutError } = await supabase.auth.signOut();
  if (signOutError) {
    console.error("Data was deleted but sign-out failed:", signOutError.message);
    return actionError("Your data was deleted, but sign-out failed. Please sign out.");
  }

  revalidatePath("/", "layout");
  redirect("/login?deleted=1");
}
