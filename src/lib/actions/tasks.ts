"use server";

import { revalidatePath } from "next/cache";
import {
  taskIdSchema,
  taskSchema,
  taskToggleSchema,
  taskUpdateSchema,
} from "@/lib/validators/task";
import {
  getAuthenticatedContext,
  logActivity,
  readableDatabaseError,
} from "@/lib/actions/helpers";
import { actionError, type ActionResult } from "@/lib/actions/types";
import type { Task } from "@/lib/supabase/types";

function refreshTaskViews() {
  revalidatePath("/dashboard");
  revalidatePath("/tasks");
  revalidatePath("/calendar");
  revalidatePath("/analytics");
  revalidatePath("/activity");
}

export async function getTasks(): Promise<ActionResult<Task[]>> {
  try {
    const { supabase } = await getAuthenticatedContext();
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return actionError(readableDatabaseError(error));
    return { ok: true, data };
  } catch {
    return actionError("You must be signed in to view tasks.");
  }
}

export async function createTask(input: unknown): Promise<ActionResult<Task>> {
  const parsed = taskSchema.safeParse(input);

  if (!parsed.success) {
    return actionError(
      "Check the task details and try again.",
      parsed.error.flatten().fieldErrors
    );
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase
      .from("tasks")
      .insert({
        user_id: user.id,
        ...parsed.data,
      })
      .select()
      .single();

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: "task_created",
      entityType: "task",
      entityId: data.id,
      message: "Created task: " + data.title,
    });

    refreshTaskViews();
    return { ok: true, data, message: "Task created." };
  } catch {
    return actionError("You must be signed in to create a task.");
  }
}

export async function updateTask(input: unknown): Promise<ActionResult<Task>> {
  const parsed = taskUpdateSchema.safeParse(input);

  if (!parsed.success) {
    return actionError(
      "Check the task details and try again.",
      parsed.error.flatten().fieldErrors
    );
  }

  const { id, ...changes } = parsed.data;

  if (Object.keys(changes).length === 0) {
    return actionError("No task changes were provided.");
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase
      .from("tasks")
      .update(changes)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: "task_updated",
      entityType: "task",
      entityId: data.id,
      message: "Updated task: " + data.title,
    });

    refreshTaskViews();
    return { ok: true, data, message: "Task updated." };
  } catch {
    return actionError("You must be signed in to update a task.");
  }
}

export async function toggleTask(input: unknown): Promise<ActionResult<Task>> {
  const parsed = taskToggleSchema.safeParse(input);

  if (!parsed.success) {
    return actionError(
      "The task status is invalid.",
      parsed.error.flatten().fieldErrors
    );
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const completedAt = parsed.data.completed
      ? new Date().toISOString()
      : null;

    const { data, error } = await supabase
      .from("tasks")
      .update({
        completed: parsed.data.completed,
        completed_at: completedAt,
      })
      .eq("id", parsed.data.id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: data.completed ? "task_completed" : "task_reopened",
      entityType: "task",
      entityId: data.id,
      message:
        (data.completed ? "Completed task: " : "Reopened task: ") + data.title,
    });

    refreshTaskViews();
    return {
      ok: true,
      data,
      message: data.completed ? "Task completed." : "Task reopened.",
    };
  } catch {
    return actionError("You must be signed in to change a task.");
  }
}

export async function deleteTask(input: unknown): Promise<ActionResult<null>> {
  const parsed = taskIdSchema.safeParse(input);

  if (!parsed.success) {
    return actionError("The task identifier is invalid.");
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();

    const { data: task, error: readError } = await supabase
      .from("tasks")
      .select("id,title")
      .eq("id", parsed.data.id)
      .eq("user_id", user.id)
      .single();

    if (readError) return actionError(readableDatabaseError(readError));

    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", parsed.data.id)
      .eq("user_id", user.id);

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: "task_deleted",
      entityType: "task",
      entityId: null,
      message: "Deleted task: " + task.title,
      metadata: { deleted_id: task.id },
    });

    refreshTaskViews();
    return { ok: true, data: null, message: "Task deleted." };
  } catch {
    return actionError("You must be signed in to delete a task.");
  }
}
