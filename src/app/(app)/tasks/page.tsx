import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { getTasks } from "@/lib/actions/tasks";
import { TasksView } from "@/components/tasks/tasks-view";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Tasks" };
export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const result = await getTasks();

  if (!result.ok) {
    return (
      <EmptyState
        icon={<AlertTriangle className="size-6" />}
        title="Unable to load tasks"
        description={result.error}
      />
    );
  }

  return <TasksView initialTasks={result.data} />;
}
