"use client";

import { useState } from "react";
import { Activity, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { clearActivityHistory } from "@/lib/actions/activity";
import type { Activity as ActivityRow } from "@/lib/supabase/types";

const entityColors: Record<string, "blue" | "purple" | "green" | "yellow" | "neutral"> = {
  task: "blue",
  note: "purple",
  goal: "green",
  milestone: "green",
  habit: "yellow",
  profile: "neutral"
};

export function ActivityView({
  initialActivity
}: {
  initialActivity: ActivityRow[];
}) {
  const { notify } = useToast();
  const [activity, setActivity] = useState<ActivityRow[]>(initialActivity);
  const [filter, setFilter] = useState("all");
  const [clearing, setClearing] = useState(false);

  const entityTypes = ["all", "task", "note", "goal", "habit", "profile"];

  const visible =
    filter === "all"
      ? activity
      : activity.filter((item) => item.entity_type === filter);

  async function handleClear() {
    if (!confirm("Clear all activity history? This cannot be undone.")) return;

    setClearing(true);
    const result = await clearActivityHistory();
    setClearing(false);

    if (!result.ok) {
      notify(result.error, "error");
      return;
    }

    setActivity([]);
    notify("Activity history cleared.");
  }

  const grouped = visible.reduce<Record<string, ActivityRow[]>>((acc, item) => {
    const key = item.created_at.slice(0, 10);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div>
      <PageHeader
        title="Activity history"
        subtitle="Everything you have done"
        action={
          <Button
            variant="danger"
            size="sm"
            onClick={handleClear}
            disabled={clearing || activity.length === 0}
          >
            <Trash2 className="size-4" />
            Clear history
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {entityTypes.map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={
              "rounded-full px-4 py-2 text-xs font-extrabold capitalize transition " +
              (filter === type
                ? "bg-dayglow-yellow text-dayglow-ink"
                : "bg-white text-neutral-500 hover:bg-neutral-100")
            }
          >
            {type}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Activity className="size-6" />}
          title="No activity yet"
          description="Your actions in DayGlow will appear here."
        />
      ) : (
        <div className="grid gap-6">
          {Object.entries(grouped)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([date, items]) => (
              <div key={date}>
                <p className="mb-3 text-xs font-extrabold uppercase tracking-wide text-neutral-500">
                  {new Date(date + "T12:00:00").toLocaleDateString("en-IN", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric"
                  })}
                </p>
                <div className="card overflow-hidden">
                  {items.map((item, index) => (
                    <div
                      key={item.id}
                      className={
                        "flex items-start gap-4 px-5 py-4 " +
                        (index < items.length - 1 ? "border-b border-dayglow-line" : "")
                      }
                    >
                      <span className="mt-1 size-2.5 shrink-0 rounded-full bg-dayglow-yellow" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{item.message}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Badge tone={entityColors[item.entity_type] ?? "neutral"}>
                          {item.entity_type}
                        </Badge>
                        <span className="text-xs font-bold text-neutral-400">
                          {new Date(item.created_at).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
