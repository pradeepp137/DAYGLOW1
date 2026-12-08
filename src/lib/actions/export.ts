"use server";

import {
  getAuthenticatedContext,
  readableDatabaseError,
} from "@/lib/actions/helpers";
import { actionError, type ActionResult } from "@/lib/actions/types";

export interface ExportBundle {
  exported_at: string;
  profile: unknown;
  tasks: unknown[];
  notes: unknown[];
  goals: unknown[];
  milestones: unknown[];
  habits: unknown[];
  habit_completions: unknown[];
  activity_history: unknown[];
}

export async function exportAccountData(): Promise<
  ActionResult<ExportBundle>
> {
  try {
    const { supabase, user } = await getAuthenticatedContext();

    const [
      profileResult,
      tasksResult,
      notesResult,
      goalsResult,
      milestonesResult,
      habitsResult,
      completionsResult,
      activityResult,
    ] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("tasks").select("*").eq("user_id", user.id),
      supabase.from("notes").select("*").eq("user_id", user.id),
      supabase.from("goals").select("*").eq("user_id", user.id),
      supabase
        .from("goal_milestones")
        .select("*")
        .eq("user_id", user.id),
      supabase.from("habits").select("*").eq("user_id", user.id),
      supabase
        .from("habit_completions")
        .select("*")
        .eq("user_id", user.id),
      supabase
        .from("activity_history")
        .select("*")
        .eq("user_id", user.id),
    ]);

    const firstError = [
      profileResult.error,
      tasksResult.error,
      notesResult.error,
      goalsResult.error,
      milestonesResult.error,
      habitsResult.error,
      completionsResult.error,
      activityResult.error,
    ].find(Boolean);

    if (firstError) {
      return actionError(readableDatabaseError(firstError));
    }

    return {
      ok: true,
      data: {
        exported_at: new Date().toISOString(),
        profile: profileResult.data,
        tasks: tasksResult.data ?? [],
        notes: notesResult.data ?? [],
        goals: goalsResult.data ?? [],
        milestones: milestonesResult.data ?? [],
        habits: habitsResult.data ?? [],
        habit_completions: completionsResult.data ?? [],
        activity_history: activityResult.data ?? [],
      },
    };
  } catch {
    return actionError("You must be signed in to export your data.");
  }
}
