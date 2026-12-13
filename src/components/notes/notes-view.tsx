"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Download,
  NotebookPen,
  Plus,
  Search,
  Trash2
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import {
  createNote,
  deleteNote,
  updateNote
} from "@/lib/actions/notes";
import { downloadBlob, stamp } from "@/lib/export-client";
import { formatDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { Note } from "@/lib/supabase/types";

const AUTOSAVE_MS = 1400;

export function NotesView({ initialNotes }: { initialNotes: Note[] }) {
  const { notify } = useToast();
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [activeId, setActiveId] = useState<string | null>(
    initialNotes[0]?.id ?? null
  );
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const active = notes.find((n) => n.id === activeId) ?? null;

  const filtered = notes.filter((n) => {
    if (!query) return true;
    return (
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.content.toLowerCase().includes(query.toLowerCase())
    );
  });

  const scheduleSave = useCallback(
    (id: string, title: string, content: string) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        setSaving(true);
        const result = await updateNote({ id, title, content });
        setSaving(false);
        if (!result.ok) notify(result.error, "error");
      }, AUTOSAVE_MS);
    },
    [notify]
  );

  function handleTitleChange(value: string) {
    if (!active) return;
    setNotes((current) =>
      current.map((n) =>
        n.id === active.id ? { ...n, title: value } : n
      )
    );
    scheduleSave(active.id, value, active.content);
  }

  function handleContentChange(value: string) {
    if (!active) return;
    setNotes((current) =>
      current.map((n) =>
        n.id === active.id ? { ...n, content: value } : n
      )
    );
    scheduleSave(active.id, active.title, value);
  }

  async function handleCreate() {
    const result = await createNote({
      title: "Untitled note",
      content: ""
    });
    if (!result.ok) {
      notify(result.error, "error");
      return;
    }
    setNotes((current) => [result.data, ...current]);
    setActiveId(result.data.id);
  }

  async function handleDelete(note: Note) {
    if (!confirm("Delete this note permanently?")) return;
    setBusyId(note.id);
    const result = await deleteNote({ id: note.id });
    setBusyId(null);
    if (!result.ok) {
      notify(result.error, "error");
      return;
    }
    const remaining = notes.filter((n) => n.id !== note.id);
    setNotes(remaining);
    setActiveId(remaining[0]?.id ?? null);
    notify("Note deleted.");
  }

  function exportMarkdown() {
    if (!active) return;
    downloadBlob(
      "# " + active.title + "\n\n" + active.content,
      "dayglow-notes-" + stamp() + ".md",
      "text/markdown"
    );
  }

  return (
    <div className="min-w-0">
      <PageHeader
        title="Notes"
        subtitle="Stored in Supabase, saved automatically"
        action={
          <Button size="sm" onClick={handleCreate}>
            <Plus className="size-4" /> New note
          </Button>
        }
      />

      <div className="grid h-[calc(100vh-13rem)] min-w-0 grid-cols-1 overflow-hidden rounded-3xl border border-dayglow-line bg-white shadow-glow md:grid-cols-[300px_1fr]">
        <aside className="flex min-w-0 flex-col border-r border-dayglow-line">
          <div className="border-b border-dayglow-line p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
              <input
                className="w-full rounded-xl border border-dayglow-line bg-dayglow-cream py-2 pl-9 pr-3 text-sm font-semibold outline-none focus:border-dayglow-yellow"
                placeholder="Search notes"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="p-6 text-center text-sm font-semibold text-neutral-500">
                No notes found.
              </p>
            ) : (
              filtered.map((note) => (
                <button
                  key={note.id}
                  onClick={() => setActiveId(note.id)}
                  className={cn(
                    "group w-full border-b border-dayglow-line px-4 py-3 text-left transition last:border-0 hover:bg-neutral-50",
                    activeId === note.id && "bg-dayglow-soft"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-1 text-sm font-extrabold">
                      {note.title || "Untitled note"}
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(note);
                      }}
                      disabled={busyId === note.id}
                      className="shrink-0 opacity-0 transition group-hover:opacity-100"
                      aria-label="Delete note"
                    >
                      <Trash2 className="size-4 text-red-500" />
                    </button>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs font-semibold text-neutral-500">
                    {note.content || "No content yet"}
                  </p>
                  <p className="mt-1 text-[10px] font-bold text-neutral-400">
                    {formatDateTime(note.updated_at)}
                  </p>
                </button>
              ))
            )}
          </div>
        </aside>

        {active ? (
          <div className="flex min-w-0 flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-dayglow-line px-5 py-3">
              <span className="text-xs font-bold text-neutral-400">
                {saving ? "Saving..." : "Saved to Supabase"}
              </span>
              <Button variant="ghost" size="sm" onClick={exportMarkdown}>
                <Download className="size-4" /> Export .md
              </Button>
            </div>
            <input
              className="border-b border-dayglow-line px-6 py-4 text-2xl font-extrabold tracking-tight outline-none focus:border-dayglow-yellow"
              value={active.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Note title"
            />
            <textarea
              className="flex-1 resize-none px-6 py-4 text-sm leading-7 text-dayglow-ink outline-none placeholder:text-neutral-400"
              value={active.content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Start writing..."
            />
          </div>
        ) : (
          <div className="grid place-items-center">
            <EmptyState
              icon={<NotebookPen className="size-6" />}
              title="No note selected"
              description="Pick a note from the list or create a new one."
              action={
                <Button onClick={handleCreate}>
                  <Plus className="size-4" /> New note
                </Button>
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
