"use client";

import { Check, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_META, PRIORITY_META } from "@/lib/constants";
import { formatDateTime, isOverdue } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { Task } from "@/lib/supabase/types";

export function TaskItem({
  task,
  onToggle,
  onEdit,
  onDelete,
  busy
}: {
  task: Task;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  busy: boolean;
}) {
  const overdue = isOverdue(task.due_at, task.completed);

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-2xl border p-4 transition",
        task.completed
          ? "border-dayglow-line bg-dayglow-cream/60"
          : overdue
            ? "border-red-200 bg-red-50/40"
            : "border-dayglow-line bg-white"
      )}
    >
      <button
        onClick={() => onToggle(task)}
        disabled={busy}
        aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
        className={cn(
          "mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg border-2 transition",
          task.completed
            ? "border-dayglow-yellow bg-dayglow-yellow text-dayglow-ink"
            : "border-neutral-300 hover:border-dayglow-yellow"
        )}
      >
        {task.completed ? <Check className="size-4" /> : null}
      </button>

      <div className="min-w-0 flex-1">
        <p className={cn("text-sm font-extrabold", task.completed && "text-neutral-400 line-through")}>
          {task.title}
        </p>
        {task.description ? (
          <p className="mt-1 line-clamp-2 text-xs font-semibold text-neutral-500">
            {task.description}
          </p>
        ) : null}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Badge tone={PRIORITY_META[task.priority].tone}>
            {PRIORITY_META[task.priority].label}
          </Badge>
          <span
            className="badge"
            style={{
              backgroundColor: CATEGORY_META[task.category].color + "22",
              color: CATEGORY_META[task.category].color
            }}
          >
            {CATEGORY_META[task.category].label}
          </span>
          {task.due_at ? (
            <span className={cn("text-xs font-bold", overdue ? "text-red-600" : "text-neutral-500")}>
              {overdue ? "Overdue · " : ""}
              {formatDateTime(task.due_at)}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 gap-1">
        <button
          onClick={() => onEdit(task)}
          disabled={busy}
          className="grid size-9 place-items-center rounded-xl text-neutral-500 hover:bg-neutral-100"
          aria-label="Edit task"
        >
          <Pencil className="size-4" />
        </button>
        <button
          onClick={() => onDelete(task)}
          disabled={busy}
          className="grid size-9 place-items-center rounded-xl text-red-500 hover:bg-red-50"
          aria-label="Delete task"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </div>
  );
}
