"use server";

import {
  getAuthenticatedContext,
  readableDatabaseError,
} from "@/lib/actions/helpers";
import { actionError, type ActionResult } from "@/lib/actions/types";
import type {
  Activity,
  Profile,
  Task,
} from "@/lib/supabase/types";

export interface DashboardStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  todayTotal: number;
  todayCompleted: number;
  todayProgress: number;
}

export interface WeeklyActivityPoint {
  date: string;
  total: number;
  completed: number;
  pending: number;
}

export interface DashboardData {
  profile: Profile;
  stats: DashboardStats;
  weeklyActivity: WeeklyActivityPoint[];
  upcomingDeadlines: Task[];
  recentActivity: Activity[];
  todayTasks: Task[];
}

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function getDashboardData(): Promise<
  ActionResult<DashboardData>
> {
  try {
    const { supabase, user } = await getAuthenticatedContext();

    const [
      { data: profile, error: profileError },
      { data: tasks, error: tasksError },
      { data: activity, error: activityError },
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single(),
      supabase
        .from("tasks")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("activity_history")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

    if (profileError) {
      return actionError(readableDatabaseError(profileError));
    }
    if (tasksError) return actionError(readableDatabaseError(tasksError));
    if (activityError) {
      return actionError(readableDatabaseError(activityError));
    }

    const now = new Date();
    const today = dayKey(now);
    const todayTasks = tasks.filter(
      (task) => task.due_at?.slice(0, 10) === today
    );
    const completed = tasks.filter((task) => task.completed).length;
    const todayCompleted = todayTasks.filter(
      (task) => task.completed
    ).length;

    const upcomingDeadlines = tasks
      .filter(
        (task) =>
          !task.completed &&
          task.due_at !== null &&
          new Date(task.due_at) >= now
      )
      .sort(
        (a, b) =>
          new Date(a.due_at as string).getTime() -
          new Date(b.due_at as string).getTime()
      )
      .slice(0, 6);

    const weeklyActivity: WeeklyActivityPoint[] = [];

    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setUTCHours(0, 0, 0, 0);
      date.setUTCDate(date.getUTCDate() - offset);
      const key = dayKey(date);

      const dayTasks = tasks.filter(
        (task) => task.due_at?.slice(0, 10) === key
      );
      const dayCompleted = dayTasks.filter(
        (task) => task.completed
      ).length;

      weeklyActivity.push({
        date: key,
        total: dayTasks.length,
        completed: dayCompleted,
        pending: dayTasks.length - dayCompleted,
      });
    }

    return {
      ok: true,
      data: {
        profile,
        stats: {
          total: tasks.length,
          completed,
          pending: tasks.length - completed,
          overdue: tasks.filter(
            (task) =>
              !task.completed &&
              task.due_at !== null &&
              new Date(task.due_at) < now
          ).length,
          todayTotal: todayTasks.length,
          todayCompleted,
          todayProgress:
            todayTasks.length === 0
              ? 0
              : Math.round(
                  (todayCompleted / todayTasks.length) * 100
                ),
        },
        weeklyActivity,
        upcomingDeadlines,
        recentActivity: activity,
        todayTasks,
      },
    };
  } catch {
    return actionError("You must be signed in to view the dashboard.");
  }
}
