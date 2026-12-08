"use server";

import {
  getAuthenticatedContext,
  readableDatabaseError,
} from "@/lib/actions/helpers";
import { actionError, type ActionResult } from "@/lib/actions/types";
import type { Activity } from "@/lib/supabase/types";

export async function getActivityHistory(
  entityType?: string,
  limit = 100
): Promise<ActionResult<Activity[]>> {
  try {
    const { supabase, user } = await getAuthenticatedContext();

    let query = supabase
      .from("activity_history")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(Math.min(Math.max(limit, 1), 250));

    if (
      entityType &&
      ["task", "note", "goal", "milestone", "habit", "profile"].includes(
        entityType
      )
    ) {
      query = query.eq("entity_type", entityType);
    }

    const { data, error } = await query;

    if (error) return actionError(readableDatabaseError(error));
    return { ok: true, data };
  } catch {
    return actionError("You must be signed in to view activity.");
  }
}

export async function clearActivityHistory(): Promise<
  ActionResult<null>
> {
  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { error } = await supabase
      .from("activity_history")
      .delete()
      .eq("user_id", user.id);

    if (error) return actionError(readableDatabaseError(error));
    return { ok: true, data: null, message: "Activity history cleared." };
  } catch {
    return actionError("You must be signed in to clear activity.");
  }
}
