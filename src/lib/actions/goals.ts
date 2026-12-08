"use server";

import { revalidatePath } from "next/cache";
import {
  goalIdSchema,
  goalSchema,
  goalUpdateSchema,
  milestoneIdSchema,
  milestoneSchema,
  milestoneUpdateSchema,
} from "@/lib/validators/goal";
import {
  getAuthenticatedContext,
  logActivity,
  readableDatabaseError,
} from "@/lib/actions/helpers";
import { actionError, type ActionResult } from "@/lib/actions/types";
import type {
  Goal,
  GoalMilestone,
} from "@/lib/supabase/types";

export type GoalWithMilestones = Goal & {
  milestones: GoalMilestone[];
};

function refreshGoalViews() {
  revalidatePath("/goals");
  revalidatePath("/dashboard");
  revalidatePath("/analytics");
  revalidatePath("/activity");
}

async function syncGoalProgress(
  goalId: string,
  userId: string,
  supabase: Awaited<
    ReturnType<typeof getAuthenticatedContext>
  >["supabase"]
) {
  const { data: milestones, error } = await supabase
    .from("goal_milestones")
    .select("completed")
    .eq("goal_id", goalId)
    .eq("user_id", userId);

  if (error || !milestones || milestones.length === 0) return;

  const completedCount = milestones.filter((item) => item.completed).length;
  const progress = Math.round(
    (completedCount / milestones.length) * 100
  );
  const completed = progress === 100;

  await supabase
    .from("goals")
    .update({
      progress,
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    })
    .eq("id", goalId)
    .eq("user_id", userId);
}

export async function getGoals(): Promise<
  ActionResult<GoalWithMilestones[]>
> {
  try {
    const { supabase, user } = await getAuthenticatedContext();

    const [
      { data: goals, error: goalsError },
      { data: milestones, error: milestonesError },
    ] = await Promise.all([
      supabase
        .from("goals")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("goal_milestones")
        .select("*")
        .eq("user_id", user.id)
        .order("position", { ascending: true }),
    ]);

    if (goalsError) return actionError(readableDatabaseError(goalsError));
    if (milestonesError) {
      return actionError(readableDatabaseError(milestonesError));
    }

    const data = goals.map((goal) => ({
      ...goal,
      milestones: milestones.filter(
        (milestone) => milestone.goal_id === goal.id
      ),
    }));

    return { ok: true, data };
  } catch {
    return actionError("You must be signed in to view goals.");
  }
}

export async function createGoal(input: unknown): Promise<ActionResult<Goal>> {
  const parsed = goalSchema.safeParse(input);

  if (!parsed.success) {
    return actionError(
      "Check the goal details and try again.",
      parsed.error.flatten().fieldErrors
    );
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const completed = parsed.data.progress === 100;

    const { data, error } = await supabase
      .from("goals")
      .insert({
        user_id: user.id,
        ...parsed.data,
        completed,
        completed_at: completed ? new Date().toISOString() : null,
      })
      .select()
      .single();

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: "goal_created",
      entityType: "goal",
      entityId: data.id,
      message: "Created goal: " + data.title,
    });

    refreshGoalViews();
    return { ok: true, data, message: "Goal created." };
  } catch {
    return actionError("You must be signed in to create a goal.");
  }
}

export async function updateGoal(input: unknown): Promise<ActionResult<Goal>> {
  const parsed = goalUpdateSchema.safeParse(input);

  if (!parsed.success) {
    return actionError(
      "Check the goal details and try again.",
      parsed.error.flatten().fieldErrors
    );
  }

  const { id, ...rawChanges } = parsed.data;

  if (Object.keys(rawChanges).length === 0) {
    return actionError("No goal changes were provided.");
  }

  const changes = { ...rawChanges } as typeof rawChanges & {
    completed?: boolean;
    completed_at?: string | null;
  };

  if (typeof changes.progress === "number") {
    changes.completed = changes.progress === 100;
    changes.completed_at =
      changes.progress === 100 ? new Date().toISOString() : null;
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase
      .from("goals")
      .update(changes)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: data.completed ? "goal_completed" : "goal_updated",
      entityType: "goal",
      entityId: data.id,
      message:
        (data.completed ? "Completed goal: " : "Updated goal: ") + data.title,
    });

    refreshGoalViews();
    return { ok: true, data, message: "Goal updated." };
  } catch {
    return actionError("You must be signed in to update a goal.");
  }
}

export async function deleteGoal(input: unknown): Promise<ActionResult<null>> {
  const parsed = goalIdSchema.safeParse(input);

  if (!parsed.success) {
    return actionError("The goal identifier is invalid.");
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data: goal, error: readError } = await supabase
      .from("goals")
      .select("id,title")
      .eq("id", parsed.data.id)
      .eq("user_id", user.id)
      .single();

    if (readError) return actionError(readableDatabaseError(readError));

    const { error } = await supabase
      .from("goals")
      .delete()
      .eq("id", parsed.data.id)
      .eq("user_id", user.id);

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: "goal_deleted",
      entityType: "goal",
      entityId: null,
      message: "Deleted goal: " + goal.title,
      metadata: { deleted_id: goal.id },
    });

    refreshGoalViews();
    return { ok: true, data: null, message: "Goal deleted." };
  } catch {
    return actionError("You must be signed in to delete a goal.");
  }
}

export async function createMilestone(
  input: unknown
): Promise<ActionResult<GoalMilestone>> {
  const parsed = milestoneSchema.safeParse(input);

  if (!parsed.success) {
    return actionError(
      "Check the milestone details and try again.",
      parsed.error.flatten().fieldErrors
    );
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();

    const { data: ownedGoal, error: goalError } = await supabase
      .from("goals")
      .select("id")
      .eq("id", parsed.data.goal_id)
      .eq("user_id", user.id)
      .single();

    if (goalError || !ownedGoal) {
      return actionError("The selected goal could not be found.");
    }

    const { data, error } = await supabase
      .from("goal_milestones")
      .insert({
        user_id: user.id,
        ...parsed.data,
      })
      .select()
      .single();

    if (error) return actionError(readableDatabaseError(error));

    await syncGoalProgress(data.goal_id, user.id, supabase);

    await logActivity(supabase, {
      userId: user.id,
      kind: "milestone_created",
      entityType: "milestone",
      entityId: data.id,
      message: "Created milestone: " + data.title,
      metadata: { goal_id: data.goal_id },
    });

    refreshGoalViews();
    return { ok: true, data, message: "Milestone created." };
  } catch {
    return actionError("You must be signed in to create a milestone.");
  }
}

export async function updateMilestone(
  input: unknown
): Promise<ActionResult<GoalMilestone>> {
  const parsed = milestoneUpdateSchema.safeParse(input);

  if (!parsed.success) {
    return actionError(
      "Check the milestone details and try again.",
      parsed.error.flatten().fieldErrors
    );
  }

  const { id, ...rawChanges } = parsed.data;

  if (Object.keys(rawChanges).length === 0) {
    return actionError("No milestone changes were provided.");
  }

  const changes = { ...rawChanges } as typeof rawChanges & {
    completed_at?: string | null;
  };

  if (typeof changes.completed === "boolean") {
    changes.completed_at = changes.completed
      ? new Date().toISOString()
      : null;
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase
      .from("goal_milestones")
      .update(changes)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) return actionError(readableDatabaseError(error));

    await syncGoalProgress(data.goal_id, user.id, supabase);

    await logActivity(supabase, {
      userId: user.id,
      kind: data.completed
        ? "milestone_completed"
        : "milestone_updated",
      entityType: "milestone",
      entityId: data.id,
      message:
        (data.completed
          ? "Completed milestone: "
          : "Updated milestone: ") + data.title,
      metadata: { goal_id: data.goal_id },
    });

    refreshGoalViews();
    return { ok: true, data, message: "Milestone updated." };
  } catch {
    return actionError("You must be signed in to update a milestone.");
  }
}

export async function deleteMilestone(
  input: unknown
): Promise<ActionResult<null>> {
  const parsed = milestoneIdSchema.safeParse(input);

  if (!parsed.success) {
    return actionError("The milestone identifier is invalid.");
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();

    const { data: milestone, error: readError } = await supabase
      .from("goal_milestones")
      .select("id,title,goal_id")
      .eq("id", parsed.data.id)
      .eq("user_id", user.id)
      .single();

    if (readError) return actionError(readableDatabaseError(readError));

    const { error } = await supabase
      .from("goal_milestones")
      .delete()
      .eq("id", parsed.data.id)
      .eq("user_id", user.id);

    if (error) return actionError(readableDatabaseError(error));

    await syncGoalProgress(milestone.goal_id, user.id, supabase);

    await logActivity(supabase, {
      userId: user.id,
      kind: "milestone_deleted",
      entityType: "milestone",
      entityId: null,
      message: "Deleted milestone: " + milestone.title,
      metadata: {
        deleted_id: milestone.id,
        goal_id: milestone.goal_id,
      },
    });

    refreshGoalViews();
    return { ok: true, data: null, message: "Milestone deleted." };
  } catch {
    return actionError("You must be signed in to delete a milestone.");
  }
}
