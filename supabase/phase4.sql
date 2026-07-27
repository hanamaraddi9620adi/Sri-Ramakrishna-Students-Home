-- ─────────────────────────────────────────────────────────────────
--  Sri Ramakrishna Students Home — Phase 4 migration
--  The Turn List: turn types, daily allotments, and the rules of
--  who may touch what.
--
--  HOW TO APPLY: SQL Editor → New query → click inside the editor so
--  NOTHING is selected → paste this whole file → Run.
--  Requires phase3.sql to have been run already.
-- ─────────────────────────────────────────────────────────────────

-- ── 1. Turn types ────────────────────────────────────────────────
-- The kinds of daily shared work (defined by the TLP): e.g. dining
-- hall, prayer hall, gate duty. people_needed = how many residents
-- each day's allotment of this turn requires.

create table if not exists public.turn_types (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  people_needed int not null default 1 check (people_needed between 1 and 20),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.profiles (id),
  updated_by uuid references public.profiles (id)
);

drop trigger if exists turn_types_set_updated_at on public.turn_types;
create trigger turn_types_set_updated_at
  before update on public.turn_types
  for each row execute function public.set_updated_at();

-- ── 2. Turn assignments ──────────────────────────────────────────
-- One row = one person doing one turn on one date.

create table if not exists public.turn_assignments (
  id uuid primary key default gen_random_uuid(),
  turn_date date not null,
  turn_type_id uuid not null references public.turn_types (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'done')),
  assigned_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (turn_date, turn_type_id, profile_id)
);

drop trigger if exists turn_assignments_set_updated_at on public.turn_assignments;
create trigger turn_assignments_set_updated_at
  before update on public.turn_assignments
  for each row execute function public.set_updated_at();

create index if not exists idx_turn_assignments_date
  on public.turn_assignments (turn_date desc);
create index if not exists idx_turn_assignments_profile_date
  on public.turn_assignments (profile_id, turn_date desc);

-- ── 3. Who manages turns ─────────────────────────────────────────
create or replace function public.can_manage_turns()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin() or public.has_post('tlp');
$$;

-- A member may tick their own turn done — but must not be able to
-- move it to someone else, change its date, or otherwise rewrite
-- the allotment. Row Level Security cannot compare old and new
-- values, so this trigger is the real guard.
create or replace function public.guard_turn_assignment_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.can_manage_turns() then
    return new;
  end if;
  if new.turn_date      is distinct from old.turn_date
     or new.turn_type_id is distinct from old.turn_type_id
     or new.profile_id   is distinct from old.profile_id
     or new.assigned_by  is distinct from old.assigned_by then
    raise exception 'Only the TLP or the admin may change an allotment.';
  end if;
  return new;
end;
$$;

drop trigger if exists turn_assignments_guard_update on public.turn_assignments;
create trigger turn_assignments_guard_update
  before update on public.turn_assignments
  for each row execute function public.guard_turn_assignment_update();

-- ── 4. Row Level Security ────────────────────────────────────────

alter table public.turn_types enable row level security;
alter table public.turn_assignments enable row level security;

-- turn_types: members read; TLP/admin write.
drop policy if exists "members read turn types" on public.turn_types;
create policy "members read turn types"
  on public.turn_types for select
  to authenticated
  using (public.is_member() or public.can_manage_turns());

drop policy if exists "tlp creates turn types" on public.turn_types;
create policy "tlp creates turn types"
  on public.turn_types for insert
  to authenticated
  with check (public.can_manage_turns());

drop policy if exists "tlp updates turn types" on public.turn_types;
create policy "tlp updates turn types"
  on public.turn_types for update
  to authenticated
  using (public.can_manage_turns())
  with check (public.can_manage_turns());

drop policy if exists "tlp deletes turn types" on public.turn_types;
create policy "tlp deletes turn types"
  on public.turn_types for delete
  to authenticated
  using (public.can_manage_turns());

-- turn_assignments: members read; TLP/admin create, edit, delete;
-- a member may update ONLY their own row (the trigger above then
-- restricts that update to the status field).
drop policy if exists "members read turn assignments" on public.turn_assignments;
create policy "members read turn assignments"
  on public.turn_assignments for select
  to authenticated
  using (public.is_member() or public.can_manage_turns());

drop policy if exists "tlp creates turn assignments" on public.turn_assignments;
create policy "tlp creates turn assignments"
  on public.turn_assignments for insert
  to authenticated
  with check (public.can_manage_turns());

drop policy if exists "tlp or owner updates turn assignments" on public.turn_assignments;
create policy "tlp or owner updates turn assignments"
  on public.turn_assignments for update
  to authenticated
  using (
    public.can_manage_turns()
    or exists (
      select 1 from public.profiles p
       where p.id = profile_id and p.auth_user_id = auth.uid()
    )
  )
  with check (
    public.can_manage_turns()
    or exists (
      select 1 from public.profiles p
       where p.id = profile_id and p.auth_user_id = auth.uid()
    )
  );

drop policy if exists "tlp deletes turn assignments" on public.turn_assignments;
create policy "tlp deletes turn assignments"
  on public.turn_assignments for delete
  to authenticated
  using (public.can_manage_turns());
