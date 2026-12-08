"use client";

import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import {
  createMilestone,
  deleteMilestone,
  updateMilestone,
  type GoalWithMilestones
} from "@/lib/actions/goals";
import { cn } from "@/lib/utils";

export function MilestoneList({
  goal,
  onMilestonesChange
}: {
  goal: GoalWithMilestones;
  onMilestonesChange: (milestones: GoalWithMilestones["milestones"]) => void;
}) {
  const { notify } = useToast();
  const [milestones, setMilestones] = useState(goal.milestones);
  const [newTitle, setNewTitle] = useState("");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  function sync(updated: GoalWithMilestones["milestones"]) {
    setMilestones(updated);
    onMilestonesChange(updated);
  }

  async function handleAdd() {
    if (!newTitle.trim()) return;
    setAdding(true);
    const result = await createMilestone({
      goal_id: goal.id,
      title: newTitle.trim(),
      position: milestones.length
    });
    setAdding(false);
    if (!result.ok) {
      notify(result.error, "error");
      return;
    }
    sync([...milestones, result.data]);
    setNewTitle("");
  }

  async function handleToggle(id: string, completed: boolean) {
    setBusyId(id);
    const result = await updateMilestone({ id, completed: !completed });
    setBusyId(null);
    if (!result.ok) {
      notify(result.error, "error");
      return;
    }
    sync(milestones.map((m) => (m.id === id ? result.data : m)));
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    const result = await deleteMilestone({ id });
    setBusyId(null);
    if (!result.ok) {
      notify(result.error, "error");
      return;
    }
    sync(milestones.filter((m) => m.id !== id));
    notify("Milestone deleted.");
  }

  return (
    <div>
      <p className="mb-3 text-xs font-extrabold uppercase tracking-wide text-neutral-500">
        Milestones
      </p>
      <div className="grid gap-2">
        {milestones.map((m) => (
          <div
            key={m.id}
            className="flex items-center gap-3 rounded-2xl border border-dayglow-line p-3"
          >
            <button
              onClick={() => handleToggle(m.id, m.completed)}
              disabled={busyId === m.id}
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-lg border-2 transition",
                m.completed
                  ? "border-dayglow-yellow bg-dayglow-yellow"
                  : "border-neutral-300 hover:border-dayglow-yellow"
              )}
            >
              {m.completed ? <Check className="size-4" /> : null}
            </button>
            <p
              className={cn(
                "flex-1 text-sm font-semibold",
                m.completed && "text-neutral-400 line-through"
              )}
            >
              {m.title}
            </p>
            <button
              onClick={() => handleDelete(m.id)}
              disabled={busyId === m.id}
              className="grid size-8 place-items-center rounded-xl text-red-400 hover:bg-red-50"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <Input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="Add a milestone"
          className="flex-1"
        />
        <Button
          size="sm"
          onClick={handleAdd}
          disabled={adding || !newTitle.trim()}
        >
          <Plus className="size-4" />
        </Button>
      </div>
    </div>
  );
}
