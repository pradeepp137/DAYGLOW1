import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { getGoals } from "@/lib/actions/goals";
import { GoalsView } from "@/components/goals/goals-view";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Goals" };
export const dynamic = "force-dynamic";

export default async function GoalsPage() {
  const result = await getGoals();

  if (!result.ok) {
    return (
      <EmptyState
        icon={<AlertTriangle className="size-6" />}
        title="Unable to load goals"
        description={result.error}
      />
    );
  }

  return <GoalsView initialGoals={result.data} />;
}
