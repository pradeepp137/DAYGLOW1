"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { GoalWithMilestones } from "@/lib/actions/goals";

export function GoalForm({
  initial,
  onSubmit,
  submitting
}: {
  initial?: GoalWithMilestones | null;
  onSubmit: (values: {
    title: string;
    description: string;
    deadline: string | null;
    progress: number;
  }) => void;
  submitting: boolean;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [deadline, setDeadline] = useState(initial?.deadline ?? "");
  const [progress, setProgress] = useState(initial?.progress ?? 0);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Goal title is required.");
      return;
    }
    setError("");
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      deadline: deadline || null,
      progress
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
        <label className="label">Goal title</label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What do you want to achieve?"
          autoFocus
        />
      </div>
      <div>
        <label className="label">Description</label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Why does this matter?"
          className="min-h-20"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Deadline</label>
          <Input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Initial progress ({progress}%)</label>
          <input
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            className="mt-3 w-full accent-dayglow-yellow"
          />
        </div>
      </div>
      <Button type="submit" disabled={submitting} className="mt-2 w-full">
        {submitting ? "Saving..." : initial ? "Save changes" : "Create goal"}
      </Button>
    </form>
  );
}
