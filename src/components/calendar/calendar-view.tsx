"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { TaskForm, type TaskFormValues } from "@/components/tasks/task-form";
import { TaskItem } from "@/components/tasks/task-item";
import {
  createTask,
  deleteTask,
  toggleTask,
  updateTask
} from "@/lib/actions/tasks";
import { CATEGORY_META, PRIORITY_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Task } from "@/lib/supabase/types";

type ViewMode = "month" | "week" | "day";

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function sameDay(a: Date, b: Date) {
  return dateKey(a) === dateKey(b);
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function startOfWeek(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  return d;
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function CalendarView({ initialTasks }: { initialTasks: Task[] }) {
  const { notify } = useToast();
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [current, setCurrent] = useState(new Date());
  const [view, setView] = useState<ViewMode>("month");
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const tasksByDate = useMemo(() => {
    const map: Record<string, Task[]> = {};
    tasks.forEach((task) => {
      if (!task.due_at) return;
      const key = task.due_at.slice(0, 10);
      if (!map[key]) map[key] = [];
      map[key].push(task);
    });
    return map;
  }, [tasks]);

  function navigate(direction: 1 | -1) {
    setCurrent((prev) => {
      const d = new Date(prev);
      if (view === "month") d.setMonth(d.getMonth() + direction);
      else if (view === "week") d.setDate(d.getDate() + direction * 7);
      else d.setDate(d.getDate() + direction);
      return d;
    });
  }

  function headerLabel() {
    if (view === "month") {
      return current.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
      });
    }
    if (view === "week") {
      const start = startOfWeek(current);
      const end = addDays(start, 6);
      return (
        start.toLocaleDateString("en-IN", { month: "short", day: "numeric" }) +
        " – " +
        end.toLocaleDateString("en-IN", {
          month: "short",
          day: "numeric",
          year: "numeric"
        })
      );
    }
    return current.toLocaleDateString("en-IN", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  }

  async function handleSubmit(values: TaskFormValues) {
    setSubmitting(true);
    const result = editing
      ? await updateTask({ id: editing.id, ...values })
      : await createTask(values);
    setSubmitting(false);

    if (!result.ok) {
      notify(result.error, "error");
      return;
    }

    setTasks((current) =>
      editing
        ? current.map((t) => (t.id === result.data.id ? result.data : t))
        : [result.data, ...current]
    );
    notify(result.message ?? "Saved.");
    setModalOpen(false);
    setEditing(null);
  }

  async function handleToggle(task: Task) {
    setBusyId(task.id);
    const result = await toggleTask({ id: task.id, completed: !task.completed });
    setBusyId(null);
    if (!result.ok) return notify(result.error, "error");
    setTasks((c) => c.map((t) => (t.id === result.data.id ? result.data : t)));
  }

  async function handleDelete(task: Task) {
    if (!confirm("Delete this task?")) return;
    setBusyId(task.id);
    const result = await deleteTask({ id: task.id });
    setBusyId(null);
    if (!result.ok) return notify(result.error, "error");
    setTasks((c) => c.filter((t) => t.id !== task.id));
    notify("Task deleted.");
  }

  const dayTasks = selectedDay
    ? (tasksByDate[dateKey(selectedDay)] ?? [])
    : [];

  return (
    <div className="min-w-0">
      <PageHeader
        title="Calendar"
        subtitle="Plan across the month"
        action={
          <Button
            size="sm"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            + New task
          </Button>
        }
      />

      <div className="card mb-5 min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dayglow-line px-3 py-3 sm:px-5 sm:py-4">
          <div className="flex w-full min-w-0 items-center gap-1 sm:w-auto sm:flex-1 sm:gap-2">
            <button
              onClick={() => navigate(-1)}
              className="grid size-9 shrink-0 place-items-center rounded-xl hover:bg-neutral-100"
            >
              <ChevronLeft className="size-5" />
            </button>
            <h2 className="min-w-0 flex-1 truncate text-center text-base font-extrabold tracking-tight sm:min-w-52 sm:text-lg">
              {headerLabel()}
            </h2>
            <button
              onClick={() => navigate(1)}
              className="grid size-9 shrink-0 place-items-center rounded-xl hover:bg-neutral-100"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
          <div className="flex w-full flex-wrap gap-1 sm:w-auto sm:shrink-0">
            {(["month", "week", "day"] as ViewMode[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  "shrink-0 rounded-xl px-3 py-2 text-xs font-extrabold transition",
                  view === v
                    ? "bg-dayglow-yellow text-dayglow-ink"
                    : "text-neutral-500 hover:bg-neutral-100"
                )}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0 p-3 sm:p-4">
          {view === "month" && (
            <MonthGrid
              current={current}
              tasksByDate={tasksByDate}
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
            />
          )}
          {view === "week" && (
            <WeekGrid
              current={current}
              tasksByDate={tasksByDate}
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
            />
          )}
          {view === "day" && (
            <DayColumn
              date={current}
              tasks={tasksByDate[dateKey(current)] ?? []}
              onToggle={handleToggle}
              onEdit={(t) => { setEditing(t); setModalOpen(true); }}
              onDelete={handleDelete}
              busyId={busyId}
            />
          )}
        </div>
      </div>

      {selectedDay && view !== "day" && (
        <div className="card card-pad">
          <h3 className="mb-4 text-lg font-extrabold tracking-tight">
            {selectedDay.toLocaleDateString("en-IN", {
              weekday: "long",
              month: "long",
              day: "numeric"
            })}
          </h3>
          {dayTasks.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="size-6" />}
              title="Nothing scheduled"
              description="No tasks due on this day."
            />
          ) : (
            <div className="grid gap-3">
              {dayTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  busy={busyId === task.id}
                  onToggle={handleToggle}
                  onEdit={(t) => { setEditing(t); setModalOpen(true); }}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        title={editing ? "Edit task" : "New task"}
      >
        <TaskForm
          initial={editing}
          onSubmit={handleSubmit}
          submitting={submitting}
        />
      </Modal>
    </div>
  );
}

function MonthGrid({
  current,
  tasksByDate,
  selectedDay,
  onSelectDay
}: {
  current: Date;
  tasksByDate: Record<string, Task[]>;
  selectedDay: Date | null;
  onSelectDay: (d: Date) => void;
}) {
  const today = new Date();
  const start = startOfMonth(current);
  const end = endOfMonth(current);
  const firstCell = new Date(start);
  firstCell.setDate(firstCell.getDate() - firstCell.getDay());

  const cells: Date[] = [];
  const cursor = new Date(firstCell);
  while (cursor <= end || cells.length % 7 !== 0) {
    cells.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
    if (cells.length > 42) break;
  }

  return (
    <div className="min-w-0">
      <div className="mb-2 grid min-w-0 grid-cols-7 gap-0.5 text-center text-xs font-extrabold uppercase text-neutral-400 sm:gap-1">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="min-w-0 overflow-hidden py-2">{d}</div>
        ))}
      </div>
      <div className="grid min-w-0 grid-cols-7 gap-0.5 sm:gap-1">
        {cells.map((cell, idx) => {
          const key = dateKey(cell);
          const isToday = sameDay(cell, today);
          const isSelected = selectedDay ? sameDay(cell, selectedDay) : false;
          const isCurrentMonth = cell.getMonth() === current.getMonth();
          const dayTasks = tasksByDate[key] ?? [];
          const completed = dayTasks.filter((t) => t.completed).length;

          return (
            <button
              key={idx}
              onClick={() => onSelectDay(new Date(cell))}
              className={cn(
                "relative min-h-14 min-w-0 overflow-hidden rounded-xl p-1 text-left transition sm:min-h-16 sm:rounded-2xl sm:p-2",
                isSelected
                  ? "bg-dayglow-yellow"
                  : isToday
                    ? "bg-dayglow-soft"
                    : "hover:bg-neutral-50",
                !isCurrentMonth && "opacity-30"
              )}
            >
              <span
                className={cn(
                  "text-xs font-extrabold",
                  isSelected ? "text-dayglow-ink" : isToday ? "text-[#A78300]" : "text-neutral-700"
                )}
              >
                {cell.getDate()}
              </span>
              {dayTasks.length > 0 && (
                <div className="mt-1 flex min-w-0 flex-col gap-0.5">
                  {dayTasks.slice(0, 3).map((task) => (
                    <div
                      key={task.id}
                      className="min-w-0 truncate rounded px-1 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor:
                          CATEGORY_META[task.category].color + "22",
                        color: CATEGORY_META[task.category].color
                      }}
                    >
                      {task.title}
                    </div>
                  ))}
                  {dayTasks.length > 3 && (
                    <span className="block min-w-0 truncate text-[10px] font-bold text-neutral-400">
                      +{dayTasks.length - 3} more
                    </span>
                  )}
                </div>
              )}
              {completed > 0 && (
                <span className="absolute right-1 top-1 size-2 rounded-full bg-emerald-400 sm:right-2 sm:top-2" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function WeekGrid({
  current,
  tasksByDate,
  selectedDay,
  onSelectDay
}: {
  current: Date;
  tasksByDate: Record<string, Task[]>;
  selectedDay: Date | null;
  onSelectDay: (d: Date) => void;
}) {
  const today = new Date();
  const start = startOfWeek(current);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));

  return (
    <div className="grid min-w-0 grid-cols-7 gap-0.5 sm:gap-1">
      {days.map((day) => {
        const key = dateKey(day);
        const isToday = sameDay(day, today);
        const isSelected = selectedDay ? sameDay(day, selectedDay) : false;
        const dayTasks = tasksByDate[key] ?? [];

        return (
          <button
            key={key}
            onClick={() => onSelectDay(new Date(day))}
            className={cn(
              "min-h-28 min-w-0 overflow-hidden rounded-xl p-1 text-left transition sm:min-h-32 sm:rounded-2xl sm:p-2",
              isSelected
                ? "bg-dayglow-yellow"
                : isToday
                  ? "bg-dayglow-soft"
                  : "border border-dayglow-line hover:bg-neutral-50"
            )}
          >
            <p className={cn("min-w-0 truncate text-xs font-extrabold", isToday && !isSelected ? "text-[#A78300]" : "")}>
              {day.toLocaleDateString("en-IN", { weekday: "short" })}
            </p>
            <p className="min-w-0 truncate text-lg font-extrabold sm:text-xl">{day.getDate()}</p>
            <div className="mt-1 grid min-w-0 gap-1 sm:mt-2">
              {dayTasks.slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  className="min-w-0 truncate rounded px-1 py-0.5 text-[10px] font-bold"
                  style={{
                    backgroundColor: CATEGORY_META[task.category].color + "22",
                    color: CATEGORY_META[task.category].color
                  }}
                >
                  {task.title}
                </div>
              ))}
              {dayTasks.length > 4 && (
                <span className="text-[10px] font-bold text-neutral-400">
                  +{dayTasks.length - 4}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

function DayColumn({
  date,
  tasks,
  onToggle,
  onEdit,
  onDelete,
  busyId
}: {
  date: Date;
  tasks: Task[];
  onToggle: (t: Task) => void;
  onEdit: (t: Task) => void;
  onDelete: (t: Task) => void;
  busyId: string | null;
}) {
  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={<CalendarDays className="size-6" />}
        title="Nothing scheduled"
        description={
          "No tasks due on " +
          date.toLocaleDateString("en-IN", {
            weekday: "long",
            month: "long",
            day: "numeric"
          }) +
          "."
        }
      />
    );
  }

  return (
    <div className="grid gap-3">
      {tasks
        .sort((a, b) => {
          if (!a.due_at) return 1;
          if (!b.due_at) return -1;
          return new Date(a.due_at).getTime() - new Date(b.due_at).getTime();
        })
        .map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            busy={busyId === task.id}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
    </div>
  );
}
