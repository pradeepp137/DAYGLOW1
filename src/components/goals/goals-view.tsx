"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Pencil,
  Plus,
  Target,
  Trash2
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { GoalForm } from "@/components/goals/goal-form";
import { MilestoneList } from "@/components/goals/milestone-list";
import {
  createGoal,
  deleteGoal,
  updateGoal,
  type GoalWithMilestones
} from "@/lib/actions/goals";
import { formatDate } from "@/lib/date";
import { cn } from "@/lib/utils";

export function GoalsView({
  initialGoals
}: {
  initialGoals: GoalWithMilestones[];
}) {
  const { notify } = useToast();
  const [goals, setGoals] = useState<GoalWithMilestones[]>(initialGoals);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GoalWithMilestones | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleSubmit(values: {
    title: string;
    description: string;
    deadline: string | null;
    progress: number;
  }) {
    setSubmitting(true);
    const result = editing
      ? await updateGoal({ id: editing.id, ...values })
      : await createGoal(values);
    setSubmitting(false);

    if (!result.ok) {
      notify(result.error, "error");
      return;
    }

    if (editing) {
      setGoals((current) =>
        current.map((g) =>
          g.id === result.data.id
            ? { ...result.data, milestones: g.milestones }
            : g
        )
      );
    } else {
      setGoals((current) => [
        { ...result.data, milestones: [] },
        ...current
      ]);
    }

    notify(result.message ?? "Saved.");
    setModalOpen(false);
    setEditing(null);
  }

  async function handleDelete(goal: GoalWithMilestones) {
    if (!confirm("Delete this goal and all its milestones?")) return;
    setBusyId(goal.id);
    const result = await deleteGoal({ id: goal.id });
    setBusyId(null);
    if (!result.ok) {
      notify(result.error, "error");
      return;
    }
    setGoals((current) => current.filter((g) => g.id !== goal.id));
    notify("Goal deleted.");
  }

  function onMilestonesChange(
    goalId: string,
    milestones: GoalWithMilestones["milestones"]
  ) {
    setGoals((current) =>
      current.map((g) => (g.id === goalId ? { ...g, milestones } : g))
    );
  }

  const active = goals.filter((g) => !g.completed);
  const completed = goals.filter((g) => g.completed);

  return (
    <div className="min-w-0">
      <PageHeader
        title="Goals"
        subtitle="Track bigger outcomes with milestones"
        action={
          <Button
            size="sm"
            onClick={() => { setEditing(null); setModalOpen(true); }}
          >
            <Plus className="size-4" /> New goal
          </Button>
        }
      />

      {goals.length === 0 ? (
        <EmptyState
          icon={<Target className="size-6" />}
          title="No goals yet"
          description="Set your first goal and break it into milestones."
          action={
            <Button onClick={() => { setEditing(null); setModalOpen(true); }}>
              <Plus className="size-4" /> New goal
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4">
          {active.length > 0 && (
            <section>
              <p className="mb-3 text-xs font-extrabold uppercase tracking-wide text-neutral-500">
                In progress — {active.length}
              </p>
              <div className="grid gap-4">
                {active.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    expanded={expanded === goal.id}
                    onExpand={() =>
                      setExpanded((prev) =>
                        prev === goal.id ? null : goal.id
                      )
                    }
                    onEdit={() => { setEditing(goal); setModalOpen(true); }}
                    onDelete={() => handleDelete(goal)}
                    onMilestonesChange={(m) => onMilestonesChange(goal.id, m)}
                    busy={busyId === goal.id}
                  />
                ))}
              </div>
            </section>
          )}
          {completed.length > 0 && (
            <section>
              <p className="mb-3 text-xs font-extrabold uppercase tracking-wide text-neutral-500">
                Completed — {completed.length}
              </p>
              <div className="grid gap-4">
                {completed.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    expanded={expanded === goal.id}
                    onExpand={() =>
                      setExpanded((prev) =>
                        prev === goal.id ? null : goal.id
                      )
                    }
                    onEdit={() => { setEditing(goal); setModalOpen(true); }}
                    onDelete={() => handleDelete(goal)}
                    onMilestonesChange={(m) => onMilestonesChange(goal.id, m)}
                    busy={busyId === goal.id}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        title={editing ? "Edit goal" : "New goal"}
      >
        <GoalForm
          initial={editing}
          onSubmit={handleSubmit}
          submitting={submitting}
        />
      </Modal>
    </div>
  );
}

function GoalCard({
  goal,
  expanded,
  onExpand,
  onEdit,
  onDelete,
  onMilestonesChange,
  busy
}: {
  goal: GoalWithMilestones;
  expanded: boolean;
  onExpand: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onMilestonesChange: (m: GoalWithMilestones["milestones"]) => void;
  busy: boolean;
}) {
  return (
    <div className={cn("card", goal.completed && "opacity-75")}>
      <div className="p-5">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "mt-1 grid size-8 shrink-0 place-items-center rounded-xl",
              goal.completed
                ? "bg-emerald-100 text-emerald-600"
                : "bg-dayglow-soft text-[#A78300]"
            )}
          >
            {goal.completed ? (
              <CheckCircle2 className="size-5" />
            ) : (
              <Target className="size-5" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className={cn("font-extrabold tracking-tight", goal.completed && "line-through text-neutral-500")}>
              {goal.title}
            </p>
            {goal.description ? (
              <p className="mt-1 line-clamp-2 text-sm font-semibold text-neutral-500">
                {goal.description}
              </p>
            ) : null}
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between text-xs font-bold text-neutral-500">
                <span>Progress</span>
                <span>{goal.progress}%</span>
              </div>
              <Progress value={goal.progress} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {goal.deadline ? (
                <Badge tone="yellow">
                  Due {formatDate(goal.deadline)}
                </Badge>
              ) : null}
              <Badge tone={goal.completed ? "green" : "neutral"}>
                {goal.milestones.filter((m) => m.completed).length} /{" "}
                {goal.milestones.length} milestones
              </Badge>
            </div>
          </div>
          <div className="flex shrink-0 gap-1">
            <button
              onClick={onEdit}
              disabled={busy}
              className="grid size-9 place-items-center rounded-xl text-neutral-500 hover:bg-neutral-100"
            >
              <Pencil className="size-4" />
            </button>
            <button
              onClick={onDelete}
              disabled={busy}
              className="grid size-9 place-items-center rounded-xl text-red-500 hover:bg-red-50"
            >
              <Trash2 className="size-4" />
            </button>
            <button
              onClick={onExpand}
              className="grid size-9 place-items-center rounded-xl text-neutral-500 hover:bg-neutral-100 text-xs font-extrabold"
            >
              {expanded ? "▲" : "▼"}
            </button>
          </div>
        </div>
      </div>
      {expanded && (
        <div className="border-t border-dayglow-line p-5">
          <MilestoneList
            goal={goal}
            onMilestonesChange={onMilestonesChange}
          />
        </div>
      )}
    </div>
  );
}
