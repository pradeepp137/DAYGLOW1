import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { getHabits } from "@/lib/actions/habits";
import { HabitsView } from "@/components/habits/habits-view";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Habits" };
export const dynamic = "force-dynamic";

export default async function HabitsPage() {
  const result = await getHabits();

  if (!result.ok) {
    return (
      <EmptyState
        icon={<AlertTriangle className="size-6" />}
        title="Unable to load habits"
        description={result.error}
      />
    );
  }

  return <HabitsView initialHabits={result.data} />;
}
