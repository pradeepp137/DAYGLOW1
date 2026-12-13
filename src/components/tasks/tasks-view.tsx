"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, ListTodo, Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { TaskItem } from "@/components/tasks/task-item";
import { TaskForm, type TaskFormValues } from "@/components/tasks/task-form";
import {
  createTask,
  deleteTask,
  toggleTask,
  updateTask
} from "@/lib/actions/tasks";
import { CATEGORIES, CATEGORY_META, PRIORITY_META } from "@/lib/constants";
import { downloadBlob, stamp } from "@/lib/export-client";
import { isOverdue } from "@/lib/date";
import type { Task } from "@/lib/supabase/types";

type Filter = "all" | "today" | "upcoming" | "completed" | "overdue";
type SortKey = "created" | "due" | "priority" | "title";

export function TasksView({ initialTasks }: { initialTasks: Task[] }) {
  const { notify } = useToast();
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("created");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const visible = useMemo(() => {
    const now = Date.now();
    const today = new Date().toISOString().slice(0, 10);

    let list = tasks.filter((task) => {
      if (query) {
        const haystack = (task.title + " " + task.description).toLowerCase();
        if (!haystack.includes(query.toLowerCase())) return false;
      }
      if (category !== "all" && task.category !== category) return false;

      if (filter === "today") return task.due_at?.slice(0, 10) === today;
      if (filter === "completed") return task.completed;
      if (filter === "overdue") return isOverdue(task.due_at, task.completed);
      if (filter === "upcoming") {
        return (
          !task.completed &&
          task.due_at !== null &&
          new Date(task.due_at).getTime() >= now
        );
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "priority") {
        return (
          PRIORITY_META[b.priority].weight - PRIORITY_META[a.priority].weight
        );
      }
      if (sort === "due") {
        if (!a.due_at) return 1;
        if (!b.due_at) return -1;
        return new Date(a.due_at).getTime() - new Date(b.due_at).getTime();
      }
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });

    return list;
  }, [tasks, query, filter, category, sort]);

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
        ? current.map((task) => (task.id === result.data.id ? result.data : task))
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
    setTasks((current) =>
      current.map((item) => (item.id === result.data.id ? result.data : item))
    );
  }

  async function handleDelete(task: Task) {
    if (!confirm("Delete this task?")) return;
    setBusyId(task.id);
    const result = await deleteTask({ id: task.id });
    setBusyId(null);
    if (!result.ok) return notify(result.error, "error");
    setTasks((current) => current.filter((item) => item.id !== task.id));
    notify("Task deleted.");
  }

  function exportCsv() {
    const header = "title,description,due_at,priority,category,completed\n";
    const rows = tasks
      .map((task) =>
        [
          task.title,
          task.description,
          task.due_at ?? "",
          task.priority,
          task.category,
          task.completed
        ]
          .map((value) => '"' + String(value).replace(/"/g, '""') + '"')
          .join(",")
      )
      .join("\n");
    downloadBlob(header + rows, "dayglow-tasks-" + stamp() + ".csv", "text/csv");
  }

  function exportJson() {
    downloadBlob(
      JSON.stringify(tasks, null, 2),
      "dayglow-tasks-" + stamp() + ".json",
      "application/json"
    );
  }

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "today", label: "Today" },
    { key: "upcoming", label: "Upcoming" },
    { key: "overdue", label: "Overdue" },
    { key: "completed", label: "Completed" }
  ];

  return (
    <div className="min-w-0">
      <PageHeader
        title="My tasks"
        subtitle="Everything on your plate, stored in Supabase"
        action={
          <>
            <Button variant="secondary" size="sm" onClick={exportCsv}>
              <Download className="size-4" /> CSV
            </Button>
            <Button variant="secondary" size="sm" onClick={exportJson}>
              <Download className="size-4" /> JSON
            </Button>
            <Button size="sm" onClick={() => { setEditing(null); setModalOpen(true); }}>
              <Plus className="size-4" /> New task
            </Button>
          </>
        }
      />

      <div className="card card-pad mb-5 grid min-w-0 gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <Input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks (Ctrl/Cmd + K)"
            className="pl-11"
          />
        </div>
        <Select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {CATEGORIES.map((value) => (
            <option key={value} value={value}>
              {CATEGORY_META[value].label}
            </option>
          ))}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
          <option value="created">Newest first</option>
          <option value="due">By due date</option>
          <option value="priority">By priority</option>
          <option value="title">Alphabetical</option>
        </Select>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.key}
            onClick={() => setFilter(item.key)}
            className={
              "rounded-full px-4 py-2 text-xs font-extrabold transition " +
              (filter === item.key
                ? "bg-dayglow-yellow text-dayglow-ink"
                : "bg-white text-neutral-500 hover:bg-neutral-100")
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<ListTodo className="size-6" />}
          title="No tasks here"
          description="Create your first task or adjust the filters to see more."
          action={
            <Button onClick={() => { setEditing(null); setModalOpen(true); }}>
              <Plus className="size-4" /> New task
            </Button>
          }
        />
      ) : (
        <div className="grid min-w-0 gap-3">
          {visible.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              busy={busyId === task.id}
              onToggle={handleToggle}
              onEdit={(selected) => { setEditing(selected); setModalOpen(true); }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        title={editing ? "Edit task" : "New task"}
      >
        <TaskForm initial={editing} onSubmit={handleSubmit} submitting={submitting} />
      </Modal>
    </div>
  );
}
