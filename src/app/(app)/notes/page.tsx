import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { getNotes } from "@/lib/actions/notes";
import { NotesView } from "@/components/notes/notes-view";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Notes" };
export const dynamic = "force-dynamic";

export default async function NotesPage() {
  const result = await getNotes();

  if (!result.ok) {
    return (
      <EmptyState
        icon={<AlertTriangle className="size-6" />}
        title="Unable to load notes"
        description={result.error}
      />
    );
  }

  return <NotesView initialNotes={result.data} />;
}
