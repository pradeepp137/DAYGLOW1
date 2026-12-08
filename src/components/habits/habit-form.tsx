"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { HABIT_ICONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { HabitWithCompletions } from "@/lib/actions/habits";

export function HabitForm({
  initial,
  onSubmit,
  submitting
}: {
  initial?: HabitWithCompletions | null;
  onSubmit: (values: {
    title: string;
    description: string;
    icon: string;
    target_count: number;
  }) => void;
  submitting: boolean;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "check");
  const [targetCount, setTargetCount] = useState(initial?.target_count ?? 1);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Habit title is required.");
      return;
    }
    setError("");
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      icon,
      target_count: targetCount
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
        <label className="label">Habit title</label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Morning workout"
          autoFocus
        />
      </div>
      <div>
        <label className="label">Description</label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional note"
          className="min-h-16"
        />
      </div>
      <div>
        <label className="label">Icon</label>
        <div className="flex flex-wrap gap-2">
          {HABIT_ICONS.map((name) => (
            <button
              type="button"
              key={name}
              onClick={() => setIcon(name)}
              className={cn(
                "rounded-xl px-3 py-2 text-xs font-extrabold transition",
                icon === name
                  ? "bg-dayglow-yellow text-dayglow-ink"
                  : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
              )}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="label">Daily target (times per day)</label>
        <Input
          type="number"
          min={1}
          max={100}
          value={targetCount}
          onChange={(e) => setTargetCount(Number(e.target.value))}
        />
      </div>
      <Button type="submit" disabled={submitting} className="mt-2 w-full">
        {submitting ? "Saving..." : initial ? "Save changes" : "Create habit"}
      </Button>
    </form>
  );
}
