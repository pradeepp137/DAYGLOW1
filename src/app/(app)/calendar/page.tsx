import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { getTasks } from "@/lib/actions/tasks";
import { CalendarView } from "@/components/calendar/calendar-view";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Calendar" };
export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const result = await getTasks();

  if (!result.ok) {
    return (
      <EmptyState
        icon={<AlertTriangle className="size-6" />}
        title="Unable to load calendar"
        description={result.error}
      />
    );
  }

  return <CalendarView initialTasks={result.data} />;
}
