import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { getActivityHistory } from "@/lib/actions/activity";
import { ActivityView } from "@/components/activity/activity-view";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Activity" };
export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  const result = await getActivityHistory(undefined, 100);

  if (!result.ok) {
    return (
      <EmptyState
        icon={<AlertTriangle className="size-6" />}
        title="Unable to load activity"
        description={result.error}
      />
    );
  }

  return <ActivityView initialActivity={result.data} />;
}
