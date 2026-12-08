begin;

create extension if not exists pgcrypto;

create type public.task_priority as enum ('low', 'medium', 'high');
create type public.task_category as enum (
  'home',
  'college',
  'work',
  'shopping',
  'personal',
  'important'
);
create type public.activity_kind as enum (
  'task_created',
  'task_updated',
  'task_completed',
  'task_reopened',
  'task_deleted',
  'note_created',
  'note_updated',
  'note_deleted',
  'goal_created',
  'goal_updated',
  'goal_completed',
  'goal_deleted',
  'milestone_created',
  'milestone_updated',
  'milestone_completed',
  'milestone_deleted',
  'habit_created',
  'habit_updated',
  'habit_completed',
  'habit_unchecked',
  'habit_deleted',
  'profile_updated'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  avatar_url text,
  bio text not null default '' check (char_length(bio) <= 500),
  timezone text not null default 'Asia/Kolkata'
    check (char_length(timezone) between 1 and 100),
  week_starts_on smallint not null default 1
    check (week_starts_on between 0 and 6),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 160),
  description text not null default '' check (char_length(description) <= 10000),
  due_at timestamptz,
  priority public.task_priority not null default 'medium',
  category public.task_category not null default 'personal',
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_completion_consistency check (
    (completed = true and completed_at is not null)
    or (completed = false and completed_at is null)
  )
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled note'
    check (char_length(trim(title)) between 1 and 160),
  content text not null default '' check (char_length(content) <= 100000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 160),
  description text not null default '' check (char_length(description) <= 10000),
  deadline date,
  progress smallint not null default 0 check (progress between 0 and 100),
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint goals_completion_consistency check (
    (completed = true and progress = 100 and completed_at is not null)
    or (completed = false and completed_at is null)
  )
);

create table public.goal_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 160),
  completed boolean not null default false,
  completed_at timestamptz,
  position integer not null default 0 check (position >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint milestones_completion_consistency check (
    (completed = true and completed_at is not null)
    or (completed = false and completed_at is null)
  )
);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 160),
  description text not null default '' check (char_length(description) <= 2000),
  icon text not null default 'check' check (char_length(icon) between 1 and 40),
  target_count integer not null default 1 check (target_count between 1 and 1000),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  completed_on date not null,
  count integer not null default 1 check (count between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (habit_id, completed_on)
);

create table public.activity_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind public.activity_kind not null,
  entity_type text not null
    check (entity_type in ('task', 'note', 'goal', 'milestone', 'habit', 'profile')),
  entity_id uuid,
  message text not null check (char_length(trim(message)) between 1 and 500),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index tasks_user_created_idx
  on public.tasks (user_id, created_at desc);
create index tasks_user_due_idx
  on public.tasks (user_id, due_at)
  where due_at is not null;
create index tasks_user_status_idx
  on public.tasks (user_id, completed, due_at);
create index tasks_user_category_idx
  on public.tasks (user_id, category);
create index notes_user_updated_idx
  on public.notes (user_id, updated_at desc);
create index goals_user_deadline_idx
  on public.goals (user_id, deadline);
create index goal_milestones_goal_position_idx
  on public.goal_milestones (goal_id, position, created_at);
create index habits_user_active_idx
  on public.habits (user_id, active);
create index habit_completions_user_date_idx
  on public.habit_completions (user_id, completed_on desc);
create index habit_completions_habit_date_idx
  on public.habit_completions (habit_id, completed_on desc);
create index activity_user_created_idx
  on public.activity_history (user_id, created_at desc);
create index activity_user_entity_idx
  on public.activity_history (user_id, entity_type, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger tasks_set_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();

create trigger notes_set_updated_at
before update on public.notes
for each row execute function public.set_updated_at();

create trigger goals_set_updated_at
before update on public.goals
for each row execute function public.set_updated_at();

create trigger milestones_set_updated_at
before update on public.goal_milestones
for each row execute function public.set_updated_at();

create trigger habits_set_updated_at
before update on public.habits
for each row execute function public.set_updated_at();

create trigger habit_completions_set_updated_at
before update on public.habit_completions
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.enforce_goal_milestone_owner()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.goals
    where id = new.goal_id
      and user_id = new.user_id
  ) then
    raise exception 'Goal does not belong to the authenticated user';
  end if;

  return new;
end;
$$;

create trigger goal_milestone_owner_check
before insert or update on public.goal_milestones
for each row execute function public.enforce_goal_milestone_owner();

create or replace function public.enforce_habit_completion_owner()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.habits
    where id = new.habit_id
      and user_id = new.user_id
  ) then
    raise exception 'Habit does not belong to the authenticated user';
  end if;

  return new;
end;
$$;

create trigger habit_completion_owner_check
before insert or update on public.habit_completions
for each row execute function public.enforce_habit_completion_owner();

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.notes enable row level security;
alter table public.goals enable row level security;
alter table public.goal_milestones enable row level security;
alter table public.habits enable row level security;
alter table public.habit_completions enable row level security;
alter table public.activity_history enable row level security;

create policy "profiles_select_own"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy "profiles_insert_own"
on public.profiles
for insert
to authenticated
with check ((select auth.uid()) = id);

create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "tasks_select_own"
on public.tasks
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "tasks_insert_own"
on public.tasks
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "tasks_update_own"
on public.tasks
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "tasks_delete_own"
on public.tasks
for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy "notes_select_own"
on public.notes
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "notes_insert_own"
on public.notes
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "notes_update_own"
on public.notes
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "notes_delete_own"
on public.notes
for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy "goals_select_own"
on public.goals
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "goals_insert_own"
on public.goals
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "goals_update_own"
on public.goals
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "goals_delete_own"
on public.goals
for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy "milestones_select_own"
on public.goal_milestones
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "milestones_insert_own"
on public.goal_milestones
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "milestones_update_own"
on public.goal_milestones
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "milestones_delete_own"
on public.goal_milestones
for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy "habits_select_own"
on public.habits
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "habits_insert_own"
on public.habits
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "habits_update_own"
on public.habits
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "habits_delete_own"
on public.habits
for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy "habit_completions_select_own"
on public.habit_completions
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "habit_completions_insert_own"
on public.habit_completions
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "habit_completions_update_own"
on public.habit_completions
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "habit_completions_delete_own"
on public.habit_completions
for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy "activity_select_own"
on public.activity_history
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "activity_insert_own"
on public.activity_history
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "activity_delete_own"
on public.activity_history
for delete
to authenticated
using ((select auth.uid()) = user_id);

grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;
grant select, insert, update, delete on public.notes to authenticated;
grant select, insert, update, delete on public.goals to authenticated;
grant select, insert, update, delete on public.goal_milestones to authenticated;
grant select, insert, update, delete on public.habits to authenticated;
grant select, insert, update, delete on public.habit_completions to authenticated;
grant select, insert, delete on public.activity_history to authenticated;

commit;
