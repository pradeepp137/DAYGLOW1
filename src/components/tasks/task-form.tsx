"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { CATEGORIES, CATEGORY_META, PRIORITIES, PRIORITY_META } from "@/lib/constants";
import type { Task } from "@/lib/supabase/types";

export type TaskFormValues = {
  title: string;
  description: string;
  due_at: string | null;
  priority: "low" | "medium" | "high";
  category: Task["category"];
};

function toLocalInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export function TaskForm({
  initial,
  onSubmit,
  submitting
}: {
  initial?: Task | null;
  onSubmit: (values: TaskFormValues) => void;
  submitting: boolean;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [due, setDue] = useState(toLocalInput(initial?.due_at ?? null));
  const [priority, setPriority] = useState<TaskFormValues["priority"]>(
    initial?.priority ?? "medium"
  );
  const [category, setCategory] = useState<Task["category"]>(
    initial?.category ?? "personal"
  );
  const [error, setError] = useState("");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (title.trim().length === 0) {
      setError("Task title is required.");
      return;
    }

    setError("");
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      due_at: due ? new Date(due).toISOString() : null,
      priority,
      category
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      {error ? (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {error}
        </p>
      ) : null}
      <div>
        <label className="label">Title</label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs doing?" autoFocus />
      </div>
      <div>
        <label className="label">Description</label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional details"
          className="min-h-24"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Due date and time</label>
          <Input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />
        </div>
        <div>
          <label className="label">Priority</label>
          <Select value={priority} onChange={(e) => setPriority(e.target.value as TaskFormValues["priority"])}>
            {PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {PRIORITY_META[value].label}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div>
        <label className="label">Category</label>
        <Select value={category} onChange={(e) => setCategory(e.target.value as Task["category"])}>
          {CATEGORIES.map((value) => (
            <option key={value} value={value}>
              {CATEGORY_META[value].label}
            </option>
          ))}
        </Select>
      </div>
      <Button type="submit" disabled={submitting} className="mt-2 w-full">
        {submitting ? "Saving..." : initial ? "Save changes" : "Create task"}
      </Button>
    </form>
  );
}
