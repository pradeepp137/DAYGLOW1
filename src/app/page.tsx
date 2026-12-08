import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Flame,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  Target
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-3 font-extrabold tracking-tight text-dayglow-ink">
          <span className="grid size-10 place-items-center rounded-2xl bg-dayglow-yellow shadow-[0_10px_30px_rgba(255,214,51,0.35)]">
            <Sparkles className="size-5" />
          </span>
          DayGlow
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-bold text-neutral-600 md:flex">
          <a href="#features" className="hover:text-dayglow-ink">Features</a>
          <a href="#security" className="hover:text-dayglow-ink">Security</a>
          <a href="#workflow" className="hover:text-dayglow-ink">Workflow</a>
        </nav>
        <Link
          href={user ? "/dashboard" : "/login"}
          className="btn btn-primary"
        >
          {user ? "Open app" : "Sign in"}
          <ArrowRight className="size-4" />
        </Link>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-12 md:grid-cols-[1.05fr_0.95fr] md:py-20">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-dayglow-line bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-neutral-600 shadow-glow">
            <ShieldCheck className="size-4 text-[#E9BE12]" />
            Supabase Auth + PostgreSQL + RLS
          </div>
          <h1 className="max-w-4xl text-5xl font-extrabold leading-[1.02] tracking-[-0.05em] text-dayglow-ink md:text-7xl">
            Productivity that feels calm, bright and complete.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-neutral-600">
            DayGlow brings tasks, calendar planning, notes, goals, habits,
            analytics and activity history into one full-stack workspace.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={user ? "/dashboard" : "/register"} className="btn btn-primary px-6">
              Start using DayGlow
              <ArrowRight className="size-4" />
            </Link>
            <Link href="/login" className="btn btn-secondary px-6">
              I already have an account
            </Link>
          </div>
          <p className="mt-5 text-sm font-semibold text-neutral-500">
            Each user only sees their own data through Row Level Security.
          </p>
        </div>

        <div className="card p-4 md:p-5">
          <div className="rounded-[1.35rem] bg-dayglow-cream p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-neutral-500">Today</p>
                <h2 className="text-xl font-extrabold tracking-tight">Good morning</h2>
              </div>
              <div className="grid size-16 place-items-center rounded-full bg-dayglow-yellow text-lg font-extrabold">
                72%
              </div>
            </div>
            <div className="grid gap-3">
              {[
                ["Finish project report", "High", "college"],
                ["Morning workout", "Low", "personal"],
                ["Deploy staging build", "High", "important"]
              ].map(([title, priority, category]) => (
                <div key={title} className="rounded-2xl border border-dayglow-line bg-white p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="size-5 text-[#E9BE12]" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold">{title}</p>
                      <p className="text-xs font-semibold text-neutral-500">{category}</p>
                    </div>
                    <span className="badge bg-yellow-100 text-[#8A6A00]">{priority}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <MiniStat icon={<Target className="size-4" />} label="Goals" value="4" />
              <MiniStat icon={<Flame className="size-4" />} label="Habits" value="9" />
              <MiniStat icon={<BarChart3 className="size-4" />} label="Score" value="86" />
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-extrabold uppercase tracking-wide text-[#A78300]">Everything connected</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">
            One app for the full productivity loop.
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Feature icon={<CheckCircle2 />} title="Tasks" text="Create, edit, prioritise, complete and schedule tasks with real database writes." />
          <Feature icon={<CalendarDays />} title="Calendar" text="See dated tasks by month, week and day without fake events." />
          <Feature icon={<NotebookPen />} title="Notes" text="Save long-form notes with server actions and autosave-ready updates." />
          <Feature icon={<Target />} title="Goals" text="Track progress and milestones with ownership checks." />
          <Feature icon={<Flame />} title="Habits" text="Daily completion tracking, streaks and consistency analytics." />
          <Feature icon={<BarChart3 />} title="Analytics" text="Completion rate, overdue work, habits and goal progress in one dashboard." />
        </div>
      </section>

      <section id="security" className="mx-auto max-w-7xl px-6 pb-20">
        <div className="card grid gap-8 p-6 md:grid-cols-[0.9fr_1.1fr] md:p-8">
          <div>
            <ShieldCheck className="mb-4 size-10 text-[#E9BE12]" />
            <h2 className="text-3xl font-extrabold tracking-tight">Built around real user data security.</h2>
            <p className="mt-4 leading-7 text-neutral-600">
              Authentication is handled by Supabase. Every application table has
              user ownership and Row Level Security policies, so users cannot
              access someone else’s tasks, notes, goals, habits or activity.
            </p>
          </div>
          <div className="grid gap-3">
            {[
              "Auth sessions refreshed by Next.js middleware",
              "Server actions validate inputs with Zod",
              "PostgreSQL constraints, foreign keys and indexes included",
              "No mock data or localStorage as primary storage"
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-2xl bg-dayglow-cream p-4 text-sm font-bold">
                <CheckCircle2 className="size-5 text-[#E9BE12]" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function MiniStat({
  icon,
  label,
  value
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-4 text-center shadow-sm">
      <div className="mx-auto mb-2 grid size-8 place-items-center rounded-xl bg-dayglow-soft">
        {icon}
      </div>
      <div className="text-xl font-extrabold">{value}</div>
      <div className="text-xs font-bold text-neutral-500">{label}</div>
    </div>
  );
}

function Feature({
  icon,
  title,
  text
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="card p-6">
      <div className="mb-4 grid size-11 place-items-center rounded-2xl bg-dayglow-soft text-[#A78300]">
        {icon}
      </div>
      <h3 className="text-lg font-extrabold tracking-tight">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-neutral-600">{text}</p>
    </div>
  );
}
