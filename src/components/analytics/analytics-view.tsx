"use client";

import { useState, useTransition } from "react";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Flame,
  ListChecks,
  Target,
  TrendingUp
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { TrendChart } from "@/components/analytics/trend-chart";
import { getAnalytics, type AnalyticsData, type AnalyticsRange } from "@/lib/actions/analytics";
import { CATEGORY_META, PRIORITY_META } from "@/lib/constants";

export function AnalyticsView({
  initialData
}: {
  initialData: AnalyticsData;
}) {
  const { notify } = useToast();
  const [data, setData] = useState<AnalyticsData>(initialData);
  const [range, setRange] = useState<AnalyticsRange>("week");
  const [isPending, startTransition] = useTransition();

  function handleRange(next: AnalyticsRange) {
    setRange(next);
    startTransition(async () => {
      const result = await getAnalytics(next);
      if (!result.ok) {
        notify(result.error, "error");
        return;
      }
      setData(result.data);
    });
  }

  const ranges: { key: AnalyticsRange; label: string }[] = [
    { key: "day", label: "Today" },
    { key: "week", label: "This week" },
    { key: "month", label: "This month" }
  ];

  return (
    <div className="min-w-0">
      <PageHeader
        title="Analytics"
        subtitle="Productivity in numbers"
        action={
          <div className="flex gap-1">
            {ranges.map((r) => (
              <button
                key={r.key}
                onClick={() => handleRange(r.key)}
                className={
                  "rounded-2xl px-4 py-2 text-xs font-extrabold transition " +
                  (range === r.key
                    ? "bg-dayglow-yellow text-dayglow-ink"
                    : "bg-white text-neutral-500 hover:bg-neutral-100")
                }
              >
                {r.label}
              </button>
            ))}
          </div>
        }
      />

      <div className={isPending ? "pointer-events-none min-w-0 opacity-60" : "min-w-0"}>
        <div className="mb-5 grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={<ListChecks className="size-5" />} label="Total tasks" value={data.totalTasks} />
          <StatCard icon={<CheckCircle2 className="size-5" />} label="Completed" value={data.completedTasks} tone="green" />
          <StatCard icon={<Clock className="size-5" />} label="Overdue" value={data.overdueTasks} tone="red" />
          <StatCard icon={<TrendingUp className="size-5" />} label="Completion rate" value={data.completionRate + "%"} tone="yellow" />
        </div>

        <div className="mb-5 grid min-w-0 gap-5 lg:grid-cols-3">
          <ScoreCard label="Habit consistency" value={data.habitConsistency} icon={<Flame className="size-5" />} />
          <ScoreCard label="Avg goal progress" value={data.averageGoalProgress} icon={<Target className="size-5" />} />
          <ScoreCard label="Productivity score" value={data.productivityScore} icon={<BarChart3 className="size-5" />} highlight />
        </div>

        <div className="mb-5 grid min-w-0 gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="card min-w-0">
            <div className="border-b border-dayglow-line px-5 py-4">
              <h3 className="text-lg font-extrabold tracking-tight">Completion trend</h3>
            </div>
            <div className="p-5">
              <TrendChart data={data.trend} />
            </div>
          </div>

          <div className="card card-pad min-w-0">
            <h3 className="mb-4 text-lg font-extrabold tracking-tight">By category</h3>
            <div className="grid gap-3">
              {Object.entries(data.categoryDistribution).map(([cat, count]) => {
                const meta = CATEGORY_META[cat as keyof typeof CATEGORY_META];
                const pct = data.totalTasks === 0 ? 0 : Math.round((count / data.totalTasks) * 100);

                return (
                  <div key={cat}>
                    <div className="mb-1 flex items-center justify-between text-xs font-bold">
                      <span style={{ color: meta.color }}>{meta.label}</span>
                      <span className="text-neutral-500">{count} tasks · {pct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: pct + "%", backgroundColor: meta.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card card-pad min-w-0">
          <h3 className="mb-4 text-lg font-extrabold tracking-tight">By priority</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {(["high", "medium", "low"] as const).map((p) => {
              const count = data.priorityDistribution[p];
              const pct = data.totalTasks === 0 ? 0 : Math.round((count / data.totalTasks) * 100);

              return (
                <div key={p} className="rounded-2xl bg-dayglow-cream p-4 text-center">
                  <Badge tone={PRIORITY_META[p].tone}>{PRIORITY_META[p].label}</Badge>
                  <p className="mt-3 text-3xl font-extrabold">{count}</p>
                  <p className="text-xs font-bold text-neutral-500">{pct}% of total</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function ScoreCard({
  label,
  value,
  icon,
  highlight = false
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div className={"card card-pad " + (highlight ? "bg-dayglow-soft" : "")}>
      <div className="mb-3 flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-xl bg-white text-[#A78300]">
          {icon}
        </span>
        <span className="text-sm font-extrabold">{label}</span>
      </div>
      <p className="text-4xl font-extrabold">{value}%</p>
      <div className="mt-3">
        <Progress value={value} />
      </div>
    </div>
  );
}
