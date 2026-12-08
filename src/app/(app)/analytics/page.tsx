import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { getAnalytics } from "@/lib/actions/analytics";
import { AnalyticsView } from "@/components/analytics/analytics-view";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Analytics" };
export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const result = await getAnalytics("week");

  if (!result.ok) {
    return (
      <EmptyState
        icon={<AlertTriangle className="size-6" />}
        title="Unable to load analytics"
        description={result.error}
      />
    );
  }

  return <AnalyticsView initialData={result.data} />;
}
