import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ListChecks
} from "lucide-react";
import { getDashboardData } from "@/lib/actions/dashboard";
import { StatCard } from "@/components/ui/stat-card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { WeeklyActivityChart } from "@/components/dashboard/weekly-activity-chart";
import { CATEGORY_META, PRIORITY_META } from "@/lib/constants";
import { formatDateTime } from "@/lib/date";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const result = await getDashboardData();

  if (!result.ok) {
    return (
      <EmptyState
        icon={<AlertTriangle className="size-6" />}
        title="Unable to load dashboard"
        description={result.error}
      />
    );
  }

  const { profile, stats, weeklyActivity, upcomingDeadlines, recentActivity } =
    result.data;

  const firstName = profile.full_name.split(" ")[0] || "there";

  return (
    <div className="grid gap-6">
      <div className="card card-pad flex flex-col gap-4 bg-gradient-to-br from-dayglow-yellow to-[#FFE573] md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wide text-black/55">
            Your day at a glance
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">
            Hello, {firstName}
          </h2>
          <p className="mt-1 text-sm font-semibold text-black/60">
            {stats.todayCompleted} of {stats.todayTotal} tasks done today
          </p>
        </div>
        <div className="grid size-24 place-items-center rounded-full bg-white/70 text-2xl font-extrabold text-dayglow-ink">
          {stats.todayProgress}%
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<ListChecks className="size-5" />} label="Total tasks" value={stats.total} />
        <StatCard icon={<CheckCircle2 className="size-5" />} label="Completed" value={stats.completed} tone="green" />
        <StatCard icon={<Clock className="size-5" />} label="Pending" value={stats.pending} tone="yellow" />
        <StatCard icon={<AlertTriangle className="size-5" />} label="Overdue" value={stats.overdue} tone="red" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card">
          <div className="flex items-center justify-between border-b border-dayglow-line px-5 py-4">
            <h3 className="text-lg font-extrabold tracking-tight">Weekly activity</h3>
            <Badge tone="yellow">Last 7 days</Badge>
          </div>
          <div className="p-5">
            <WeeklyActivityChart data={weeklyActivity} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between border-b border-dayglow-line px-5 py-4">
            <h3 className="text-lg font-extrabold tracking-tight">Upcoming deadlines</h3>
            <Link href="/tasks" className="text-xs font-extrabold text-[#A78300] hover:underline">
              View all
            </Link>
          </div>
          <div className="grid gap-3 p-5">
            {upcomingDeadlines.length === 0 ? (
              <p className="py-6 text-center text-sm font-semibold text-neutral-500">
                No upcoming deadlines. Enjoy the clear runway.
              </p>
            ) : (
              upcomingDeadlines.map((task) => (
                <div key={task.id} className="rounded-2xl border border-dayglow-line p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-extrabold">{task.title}</p>
                    <Badge tone={PRIORITY_META[task.priority].tone}>
                      {PRIORITY_META[task.priority].label}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs font-semibold text-neutral-500">
                    <span style={{ color: CATEGORY_META[task.category].color }}>
                      {CATEGORY_META[task.category].label}
                    </span>
                    {task.due_at ? <span>{formatDateTime(task.due_at)}</span> : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="card card-pad">
          <h3 className="text-lg font-extrabold tracking-tight">Today’s progress</h3>
          <p className="mt-1 text-sm font-semibold text-neutral-500">
            {stats.todayCompleted} of {stats.todayTotal} completed
          </p>
          <div className="mt-5">
            <Progress value={stats.todayProgress} />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-dayglow-cream p-4">
              <p className="text-2xl font-extrabold">{stats.todayTotal}</p>
              <p className="text-xs font-bold text-neutral-500">Scheduled today</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-4">
              <p className="text-2xl font-extrabold text-emerald-700">{stats.todayCompleted}</p>
              <p className="text-xs font-bold text-neutral-500">Completed today</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between border-b border-dayglow-line px-5 py-4">
            <h3 className="text-lg font-extrabold tracking-tight">Recent activity</h3>
            <Link href="/activity" className="text-xs font-extrabold text-[#A78300] hover:underline">
              Full history
            </Link>
          </div>
          <div className="grid gap-2 p-5">
            {recentActivity.length === 0 ? (
              <p className="py-6 text-center text-sm font-semibold text-neutral-500">
                Your activity will appear here as you work.
              </p>
            ) : (
              recentActivity.map((item) => (
                <div key={item.id} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-neutral-50">
                  <span className="size-2.5 shrink-0 rounded-full bg-dayglow-yellow" />
                  <p className="flex-1 truncate text-sm font-semibold">{item.message}</p>
                  <span className="text-xs font-bold text-neutral-400">
                    {formatDateTime(item.created_at)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
