"use client";

import { useState } from "react";
import { Flame, Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { HabitForm } from "@/components/habits/habit-form";
import {
  createHabit,
  deleteHabit,
  removeHabitCompletion,
  setHabitCompletion,
  updateHabit,
  type HabitWithCompletions
} from "@/lib/actions/habits";
import { cn } from "@/lib/utils";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function last7Days() {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export function HabitsView({
  initialHabits
}: {
  initialHabits: HabitWithCompletions[];
}) {
  const { notify } = useToast();
  const [habits, setHabits] = useState<HabitWithCompletions[]>(initialHabits);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HabitWithCompletions | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const days = last7Days();
  const today = todayKey();

  async function handleSubmit(values: {
    title: string;
    description: string;
    icon: string;
    target_count: number;
  }) {
    setSubmitting(true);
    const result = editing
      ? await updateHabit({ id: editing.id, ...values })
      : await createHabit(values);
    setSubmitting(false);

    if (!result.ok) {
      notify(result.error, "error");
      return;
    }

    if (editing) {
      setHabits((current) =>
        current.map((h) =>
          h.id === result.data.id
            ? { ...result.data, completions: h.completions, streak: h.streak }
            : h
        )
      );
    } else {
      setHabits((current) => [
        { ...result.data, completions: [], streak: 0 },
        ...current
      ]);
    }

    notify(result.message ?? "Saved.");
    setModalOpen(false);
    setEditing(null);
  }

  async function handleToggleDay(
    habit: HabitWithCompletions,
    day: string
  ) {
    const isCompleted = habit.completions.some((c) => c.completed_on === day);
    setBusyId(habit.id + day);

    const result = isCompleted
      ? await removeHabitCompletion({ habit_id: habit.id, completed_on: day })
      : await setHabitCompletion({
          habit_id: habit.id,
          completed_on: day,
          count: 1
        });

    setBusyId(null);

    if (!result.ok) {
      notify(result.error, "error");
      return;
    }

    setHabits((current) =>
      current.map((h) => {
        if (h.id !== habit.id) return h;
        const completions = isCompleted
          ? h.completions.filter((c) => c.completed_on !== day)
          : [
              ...h.completions,
              {
                id: Math.random().toString(),
                user_id: h.user_id,
                habit_id: h.id,
                completed_on: day,
                count: 1,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              }
            ];

        const completionDates = completions.map((c) => c.completed_on);
        const streak = calcStreak(completionDates);
        return { ...h, completions, streak };
      })
    );
  }

  async function handleDelete(habit: HabitWithCompletions) {
    if (!confirm("Delete this habit and all its history?")) return;
    setBusyId(habit.id);
    const result = await deleteHabit({ id: habit.id });
    setBusyId(null);
    if (!result.ok) {
      notify(result.error, "error");
      return;
    }
    setHabits((current) => current.filter((h) => h.id !== habit.id));
    notify("Habit deleted.");
  }

  return (
    <div className="min-w-0">
      <PageHeader
        title="Habits"
        subtitle="Build streaks day by day"
        action={
          <Button size="sm" onClick={() => { setEditing(null); setModalOpen(true); }}>
            <Plus className="size-4" /> New habit
          </Button>
        }
      />

      {habits.length === 0 ? (
        <EmptyState
          icon={<Flame className="size-6" />}
          title="No habits yet"
          description="Start tracking a daily habit to build your streaks."
          action={
            <Button onClick={() => { setEditing(null); setModalOpen(true); }}>
              <Plus className="size-4" /> New habit
            </Button>
          }
        />
      ) : (
        <div className="card min-w-0 overflow-hidden">
          <div className="min-w-0 overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-dayglow-line">
                  <th className="px-5 py-4 text-left text-xs font-extrabold uppercase tracking-wide text-neutral-500">
                    Habit
                  </th>
                  {days.map((day) => (
                    <th
                      key={day}
                      className={cn(
                        "px-3 py-4 text-center text-xs font-extrabold",
                        day === today
                          ? "text-[#A78300]"
                          : "text-neutral-500"
                      )}
                    >
                      {new Date(day + "T12:00:00").toLocaleDateString(
                        "en-IN",
                        { weekday: "short" }
                      )}
                      <br />
                      <span className="text-[10px]">
                        {new Date(day + "T12:00:00").getDate()}
                      </span>
                    </th>
                  ))}
                  <th className="px-4 py-4 text-center text-xs font-extrabold uppercase tracking-wide text-neutral-500">
                    Streak
                  </th>
                  <th className="px-4 py-4" />
                </tr>
              </thead>
              <tbody>
                {habits.map((habit) => (
                  <tr
                    key={habit.id}
                    className="border-b border-dayglow-line last:border-0 hover:bg-neutral-50/60"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-extrabold">{habit.title}</p>
                      {habit.description ? (
                        <p className="text-xs font-semibold text-neutral-500">
                          {habit.description}
                        </p>
                      ) : null}
                    </td>
                    {days.map((day) => {
                      const done = habit.completions.some(
                        (c) => c.completed_on === day
                      );
                      const isBusy = busyId === habit.id + day;
                      return (
                        <td key={day} className="px-3 py-4 text-center">
                          <button
                            onClick={() => handleToggleDay(habit, day)}
                            disabled={isBusy}
                            className={cn(
                              "mx-auto grid size-9 place-items-center rounded-xl transition",
                              done
                                ? "bg-dayglow-yellow text-dayglow-ink"
                                : "border-2 border-neutral-200 hover:border-dayglow-yellow"
                            )}
                            aria-label={
                              done ? "Mark incomplete" : "Mark complete"
                            }
                          >
                            {done ? (
                              <span className="text-sm">✓</span>
                            ) : null}
                          </button>
                        </td>
                      );
                    })}
                    <td className="px-4 py-4 text-center">
                      <Badge tone={habit.streak > 0 ? "yellow" : "neutral"}>
                        🔥 {habit.streak}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => { setEditing(habit); setModalOpen(true); }}
                          className="grid size-8 place-items-center rounded-xl text-neutral-500 hover:bg-neutral-100"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(habit)}
                          disabled={busyId === habit.id}
                          className="grid size-8 place-items-center rounded-xl text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        title={editing ? "Edit habit" : "New habit"}
      >
        <HabitForm
          initial={editing}
          onSubmit={handleSubmit}
          submitting={submitting}
        />
      </Modal>
    </div>
  );
}

function calcStreak(completionDates: string[]) {
  const completed = new Set(completionDates);
  const cursor = new Date();
  cursor.setUTCHours(0, 0, 0, 0);
  const key = (d: Date) => d.toISOString().slice(0, 10);
  if (!completed.has(key(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (completed.has(key(cursor))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}
