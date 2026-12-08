"use server";

import {
  getAuthenticatedContext,
  readableDatabaseError,
} from "@/lib/actions/helpers";
import { actionError, type ActionResult } from "@/lib/actions/types";
import type {
  Goal,
  Habit,
  HabitCompletion,
  Task,
  TaskCategory,
} from "@/lib/supabase/types";

export type AnalyticsRange = "day" | "week" | "month";

export interface AnalyticsPoint {
  date: string;
  total: number;
  completed: number;
  completionRate: number;
}

export interface AnalyticsData {
  range: AnalyticsRange;
  from: string;
  to: string;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  completionRate: number;
  habitConsistency: number;
  averageGoalProgress: number;
  productivityScore: number;
  categoryDistribution: Record<TaskCategory, number>;
  priorityDistribution: {
    low: number;
    medium: number;
    high: number;
  };
  trend: AnalyticsPoint[];
}

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function rangeDays(range: AnalyticsRange) {
  if (range === "day") return 1;
  if (range === "week") return 7;
  return 30;
}

export async function getAnalytics(
  range: AnalyticsRange = "week"
): Promise<ActionResult<AnalyticsData>> {
  try {
    const { supabase, user } = await getAuthenticatedContext();
    const days = rangeDays(range);
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - (days - 1));

    const end = new Date();
    end.setUTCHours(23, 59, 59, 999);

    const [
      { data: tasks, error: tasksError },
      { data: goals, error: goalsError },
      { data: habits, error: habitsError },
      { data: completions, error: completionsError },
    ] = await Promise.all([
      supabase
        .from("tasks")
        .select("*")
        .eq("user_id", user.id),
      supabase
        .from("goals")
        .select("*")
        .eq("user_id", user.id),
      supabase
        .from("habits")
        .select("*")
        .eq("user_id", user.id)
        .eq("active", true),
      supabase
        .from("habit_completions")
        .select("*")
        .eq("user_id", user.id)
        .gte("completed_on", dayKey(start))
        .lte("completed_on", dayKey(end)),
    ]);

    if (tasksError) return actionError(readableDatabaseError(tasksError));
    if (goalsError) return actionError(readableDatabaseError(goalsError));
    if (habitsError) return actionError(readableDatabaseError(habitsError));
    if (completionsError) {
      return actionError(readableDatabaseError(completionsError));
    }

    return {
      ok: true,
      data: buildAnalytics(
        range,
        start,
        end,
        tasks,
        goals,
        habits,
        completions
      ),
    };
  } catch {
    return actionError("You must be signed in to view analytics.");
  }
}

function buildAnalytics(
  range: AnalyticsRange,
  start: Date,
  end: Date,
  allTasks: Task[],
  goals: Goal[],
  habits: Habit[],
  completions: HabitCompletion[]
): AnalyticsData {
  const days = rangeDays(range);
  const now = new Date();

  const tasks = allTasks.filter((task) => {
    const reference = task.due_at ?? task.created_at;
    const date = new Date(reference);
    return date >= start && date <= end;
  });

  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = tasks.length - completedTasks;
  const overdueTasks = tasks.filter(
    (task) =>
      !task.completed &&
      task.due_at !== null &&
      new Date(task.due_at) < now
  ).length;

  const completionRate =
    tasks.length === 0
      ? 0
      : Math.round((completedTasks / tasks.length) * 100);

  const possibleHabitCompletions = habits.length * days;
  const habitConsistency =
    possibleHabitCompletions === 0
      ? 0
      : Math.min(
          100,
          Math.round(
            (completions.length / possibleHabitCompletions) * 100
          )
        );

  const averageGoalProgress =
    goals.length === 0
      ? 0
      : Math.round(
          goals.reduce((sum, goal) => sum + goal.progress, 0) /
            goals.length
        );

  const productivityScore = Math.round(
    completionRate * 0.5 +
      habitConsistency * 0.3 +
      averageGoalProgress * 0.2
  );

  const categoryDistribution: Record<TaskCategory, number> = {
    home: 0,
    college: 0,
    work: 0,
    shopping: 0,
    personal: 0,
    important: 0,
  };

  const priorityDistribution = {
    low: 0,
    medium: 0,
    high: 0,
  };

  tasks.forEach((task) => {
    categoryDistribution[task.category] += 1;
    priorityDistribution[task.priority] += 1;
  });

  const trend: AnalyticsPoint[] = [];

  for (let offset = 0; offset < days; offset += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + offset);
    const key = dayKey(date);

    const dayTasks = tasks.filter((task) => {
      const reference = task.due_at ?? task.created_at;
      return reference.slice(0, 10) === key;
    });

    const dayCompleted = dayTasks.filter(
      (task) => task.completed
    ).length;

    trend.push({
      date: key,
      total: dayTasks.length,
      completed: dayCompleted,
      completionRate:
        dayTasks.length === 0
          ? 0
          : Math.round((dayCompleted / dayTasks.length) * 100),
    });
  }

  return {
    range,
    from: dayKey(start),
    to: dayKey(end),
    totalTasks: tasks.length,
    completedTasks,
    pendingTasks,
    overdueTasks,
    completionRate,
    habitConsistency,
    averageGoalProgress,
    productivityScore,
    categoryDistribution,
    priorityDistribution,
    trend,
  };
}
