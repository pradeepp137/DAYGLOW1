"use server";

import { revalidatePath } from "next/cache";
import {
  noteIdSchema,
  noteSchema,
  noteUpdateSchema,
} from "@/lib/validators/note";
import {
  getAuthenticatedContext,
  logActivity,
  readableDatabaseError,
} from "@/lib/actions/helpers";
import { actionError, type ActionResult } from "@/lib/actions/types";
import type { Note } from "@/lib/supabase/types";

function refreshNoteViews() {
  revalidatePath("/notes");
  revalidatePath("/dashboard");
  revalidatePath("/activity");
}

export async function getNotes(): Promise<ActionResult<Note[]>> {
  try {
    const { supabase } = await getAuthenticatedContext();
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) return actionError(readableDatabaseError(error));
    return { ok: true, data };
  } catch {
    return actionError("You must be signed in to view notes.");
  }
}

export async function createNote(
  input: unknown = { title: "Untitled note", content: "" }
): Promise<ActionResult<Note>> {
  const parsed = noteSchema.safeParse(input);

  if (!parsed.success) {
    return actionError(
      "Check the note details and try again.",
      parsed.error.flatten().fieldErrors
    );
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase
      .from("notes")
      .insert({
        user_id: user.id,
        ...parsed.data,
      })
      .select()
      .single();

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: "note_created",
      entityType: "note",
      entityId: data.id,
      message: "Created note: " + data.title,
    });

    refreshNoteViews();
    return { ok: true, data, message: "Note created." };
  } catch {
    return actionError("You must be signed in to create a note.");
  }
}

export async function updateNote(input: unknown): Promise<ActionResult<Note>> {
  const parsed = noteUpdateSchema.safeParse(input);

  if (!parsed.success) {
    return actionError(
      "Check the note details and try again.",
      parsed.error.flatten().fieldErrors
    );
  }

  const { id, ...changes } = parsed.data;

  if (Object.keys(changes).length === 0) {
    return actionError("No note changes were provided.");
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase
      .from("notes")
      .update(changes)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: "note_updated",
      entityType: "note",
      entityId: data.id,
      message: "Updated note: " + data.title,
    });

    refreshNoteViews();
    return { ok: true, data, message: "Note saved." };
  } catch {
    return actionError("You must be signed in to save a note.");
  }
}

export async function deleteNote(input: unknown): Promise<ActionResult<null>> {
  const parsed = noteIdSchema.safeParse(input);

  if (!parsed.success) {
    return actionError("The note identifier is invalid.");
  }

  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data: note, error: readError } = await supabase
      .from("notes")
      .select("id,title")
      .eq("id", parsed.data.id)
      .eq("user_id", user.id)
      .single();

    if (readError) return actionError(readableDatabaseError(readError));

    const { error } = await supabase
      .from("notes")
      .delete()
      .eq("id", parsed.data.id)
      .eq("user_id", user.id);

    if (error) return actionError(readableDatabaseError(error));

    await logActivity(supabase, {
      userId: user.id,
      kind: "note_deleted",
      entityType: "note",
      entityId: null,
      message: "Deleted note: " + note.title,
      metadata: { deleted_id: note.id },
    });

    refreshNoteViews();
    return { ok: true, data: null, message: "Note deleted." };
  } catch {
    return actionError("You must be signed in to delete a note.");
  }
}
