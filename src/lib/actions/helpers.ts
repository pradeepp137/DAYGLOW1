import { cache } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type {
  ActivityKind,
  Database,
  Json,
} from "@/lib/supabase/types";
import { createClient } from "@/lib/supabase/server";

export const getAuthenticatedContext = cache(async (): Promise<{
  supabase: SupabaseClient<Database>;
  user: User;
}> => {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("AUTH_REQUIRED");
  }

  return { supabase, user };
});

export function readableDatabaseError(error: {
  code?: string;
  message: string;
}) {
  if (error.code === "23505") {
    return "That record already exists.";
  }

  if (error.code === "23503") {
    return "A related record could not be found.";
  }

  if (error.code === "23514") {
    return "One or more values failed database validation.";
  }

  return error.message || "The database operation failed.";
}

export async function logActivity(
  supabase: SupabaseClient<Database>,
  input: {
    userId: string;
    kind: ActivityKind;
    entityType:
      | "task"
      | "note"
      | "goal"
      | "milestone"
      | "habit"
      | "profile";
    entityId?: string | null;
    message: string;
    metadata?: Json;
  }
) {
  const { error } = await supabase.from("activity_history").insert({
    user_id: input.userId,
    kind: input.kind,
    entity_type: input.entityType,
    entity_id: input.entityId ?? null,
    message: input.message.slice(0, 500),
    metadata: input.metadata ?? {},
  });

  if (error) {
    console.error("Activity log failed:", error.message);
  }
}
