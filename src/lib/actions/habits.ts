"use server";

import { revalidatePath } from "next/cache";
import {
  habitCompletionSchema,
  habitIdSchema,
  habitSchema,
  habitUpdateSchema,
} from "@/lib/validators/habit";
import {
  getAuthenticatedContext,
  logActivity,
  readableDatabaseError,
} from "@/lib/actions/helpers";
import { actionError, type ActionResult } from "@/lib/actions/types";
import type {
  Habit,
  HabitCompletion,
} from "@/lib/supabase/types";

export type HabitWithCompletions = Habit & {
  completions: HabitCompletion[];
  streak: number;
};

function refreshHabitViews() {
  revalidatePath("/habits");
  revalidatePath("/dashboard");
  revalidatePath("/analytics");
  revalidatePath("/activity");
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function calculateStreak(completionDates: string[]) {
  const completed = new Set(completionDates);
  const cursor = new Date();
  cursor.setUTCHours(0, 0, 0, 0);

  if (!completed.has(dateKey(cursor))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  let streak = 0;

  while (completed.has(dateKey(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
}

export async function getHabits(): Promise<
  ActionResult<HabitWithCompletions[]>
> {
  try {
    const { supabase, user } = await getAuthenticatedContext();
    const from = new Date();
    from.setUTCDate(from.getUTCDate() - 365);

    const [
      { data: habits, error: habitsError },
      { data: completions, error: completionsError },
    ] = await Promise.all([
      supabase
        .from("habits")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("habit_completions")
        .select("*")
        .eq("user_id", user.id)
        .gte("completed_on", dateKey(from))
        .order("completed_on", { ascending: false }),
    ]);

    if (habitsError) return actionError(readableDatabaseError(habitsError));
    if (completionsError) {
      return actionError(readableDatabaseError(completionsError));
    }

    const data = habits.map((habit) => {
      const habitCompletions = completions.filter(
        (completion) => completion.habit_id === habit.id
      );

      return {
        ...habit,
        completions: habitCompletions,
        streak: calculateStreak(
          habitCompletions.map((completion) => completion.completed_on)
        ),
      };
    });

    return { ok: true, data };
  } catch {
    return actionError("You must be signed in to view habits.");
  }
}

export async function createHabit(
  input: unknown
): Promise<ActionResult<Habit>> {
  const parsed = habitSchema.safeParse(input);

  if (!parsed.success) {
    return actionError(
      "Check the habit details and try again.",
      parsed.error.flatten().fieldErrors
    );
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase
      .from("habits")
      .insert({
        user_id: user.id,
        ...parsed.data,
      })
      .select()
      .single();

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: "habit_created",
      entityType: "habit",
      entityId: data.id,
      message: "Created habit: " + data.title,
    });

    refreshHabitViews();
    return { ok: true, data, message: "Habit created." };
  } catch {
    return actionError("You must be signed in to create a habit.");
  }
}

export async function updateHabit(
  input: unknown
): Promise<ActionResult<Habit>> {
  const parsed = habitUpdateSchema.safeParse(input);

  if (!parsed.success) {
    return actionError(
      "Check the habit details and try again.",
      parsed.error.flatten().fieldErrors
    );
  }

  const { id, ...changes } = parsed.data;

  if (Object.keys(changes).length === 0) {
    return actionError("No habit changes were provided.");
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase
      .from("habits")
      .update(changes)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: "habit_updated",
      entityType: "habit",
      entityId: data.id,
      message: "Updated habit: " + data.title,
    });

    refreshHabitViews();
    return { ok: true, data, message: "Habit updated." };
  } catch {
    return actionError("You must be signed in to update a habit.");
  }
}

export async function setHabitCompletion(
  input: unknown
): Promise<ActionResult<HabitCompletion | null>> {
  const parsed = habitCompletionSchema.safeParse(input);

  if (!parsed.success) {
    return actionError(
      "The habit completion is invalid.",
      parsed.error.flatten().fieldErrors
    );
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data: habit, error: habitError } = await supabase
      .from("habits")
      .select("id,title")
      .eq("id", parsed.data.habit_id)
      .eq("user_id", user.id)
      .single();

    if (habitError || !habit) {
      return actionError("The selected habit could not be found.");
    }

    const { data, error } = await supabase
      .from("habit_completions")
      .upsert(
        {
          user_id: user.id,
          ...parsed.data,
        },
        {
          onConflict: "habit_id,completed_on",
        }
      )
      .select()
      .single();

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: "habit_completed",
      entityType: "habit",
      entityId: habit.id,
      message: "Completed habit: " + habit.title,
      metadata: {
        completed_on: parsed.data.completed_on,
        count: parsed.data.count,
      },
    });

    refreshHabitViews();
    return { ok: true, data, message: "Habit checked off." };
  } catch {
    return actionError("You must be signed in to track a habit.");
  }
}

export async function removeHabitCompletion(
  input: unknown
): Promise<ActionResult<null>> {
  const parsed = habitCompletionSchema
    .pick({
      habit_id: true,
      completed_on: true,
    })
    .safeParse(input);

  if (!parsed.success) {
    return actionError("The habit completion is invalid.");
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data: habit, error: habitError } = await supabase
      .from("habits")
      .select("id,title")
      .eq("id", parsed.data.habit_id)
      .eq("user_id", user.id)
      .single();

    if (habitError || !habit) {
      return actionError("The selected habit could not be found.");
    }

    const { error } = await supabase
      .from("habit_completions")
      .delete()
      .eq("habit_id", parsed.data.habit_id)
      .eq("completed_on", parsed.data.completed_on)
      .eq("user_id", user.id);

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: "habit_unchecked",
      entityType: "habit",
      entityId: habit.id,
      message: "Unchecked habit: " + habit.title,
      metadata: { completed_on: parsed.data.completed_on },
    });

    refreshHabitViews();
    return { ok: true, data: null, message: "Habit unchecked." };
  } catch {
    return actionError("You must be signed in to update a habit.");
  }
}

export async function deleteHabit(
  input: unknown
): Promise<ActionResult<null>> {
  const parsed = habitIdSchema.safeParse(input);

  if (!parsed.success) {
    return actionError("The habit identifier is invalid.");
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data: habit, error: readError } = await supabase
      .from("habits")
      .select("id,title")
      .eq("id", parsed.data.id)
      .eq("user_id", user.id)
      .single();

    if (readError) return actionError(readableDatabaseError(readError));

    const { error } = await supabase
      .from("habits")
      .delete()
      .eq("id", parsed.data.id)
      .eq("user_id", user.id);

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: "habit_deleted",
      entityType: "habit",
      entityId: null,
      message: "Deleted habit: " + habit.title,
      metadata: { deleted_id: habit.id },
    });

    refreshHabitViews();
    return { ok: true, data: null, message: "Habit deleted." };
  } catch {
    return actionError("You must be signed in to delete a habit.");
  }
}
