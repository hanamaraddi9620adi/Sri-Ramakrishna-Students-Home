-- ─────────────────────────────────────────────────────────────────
--  Sri Ramakrishna Students Home — Phase 3 migration
--  Members, posts, announcements + Row Level Security for the
--  logged-in members' area.
--
--  HOW TO APPLY THIS:
--  1. Open the Supabase project → SQL Editor → New query
--  2. Click inside the editor so NOTHING is selected
--     (if text is selected, only the selection runs!)
--  3. Paste this whole file and press Run
--
--  This file is append-only history: never edit schema.sql or this
--  file after they have been run in production. Future changes go
--  into phase4.sql, phase5.sql, …
-- ─────────────────────────────────────────────────────────────────

-- ── 1. The posts ─────────────────────────────────────────────────
-- The seven yearly posts of the Home, plus:
--   'admin'     — website administration rights (Steward + maintainer)
--   'committee' — non-resident committee members (admissions only, Phase 6)
-- Admin rights follow the post, not the person: next year the admin
-- rows are simply created for the new post-holders.

do $$ begin
  create type public.post_type as enum (
    'steward',
    'tlp',
    'veg_minister',
    'stock_minister',
    'store_keeper',
    'scholarship_manager',
    'collector',
    'admin',
    'committee'
  );
exception when duplicate_object then null;
end $$;

-- ── 2. Member profiles ───────────────────────────────────────────
-- One row per person. auth_user_id links to the Supabase login and
-- is filled automatically (see triggers below) when the person is
-- invited by email — so no service_role key is ever needed.

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users (id) on delete set null,
  email text not null unique,
  full_name text not null,
  photo_url text,
  course_type text,                -- Engineering / MBA / MCA / BCA / Other
  course_name text,                -- e.g. "B.E. Computer Science"
  year_of_study text,              -- e.g. "3rd year"
  joined_year int,                 -- year the person joined the Home
  room text,
  phone text,
  guardian_contact text,
  -- 'committee' = non-resident committee member (gets admissions-only
  -- access in Phase 6, and is NOT part of the members' directory)
  status text not null default 'resident'
    check (status in ('resident', 'alumnus', 'committee')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.profiles (id),
  updated_by uuid references public.profiles (id),
  deleted_at timestamptz           -- soft delete: never lose history
);

-- ── 3. Post assignments per academic year ────────────────────────
create table if not exists public.post_assignments (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  post public.post_type not null,
  academic_year text not null check (academic_year ~ '^[0-9]{4}-[0-9]{2}$'), -- "2026-27"
  active boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid references public.profiles (id),
  unique (profile_id, post, academic_year)
);

-- ── 4. Announcements ─────────────────────────────────────────────
-- audience 'public'   → shown on the public /news page (no login)
-- audience 'internal' → shown only inside the members' area
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  audience text not null default 'internal'
    check (audience in ('public', 'internal')),
  author_id uuid references public.profiles (id),
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id),
  deleted_at timestamptz           -- soft delete
);

-- ── 5. Housekeeping triggers ─────────────────────────────────────

-- Keep updated_at honest on every update.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists announcements_set_updated_at on public.announcements;
create trigger announcements_set_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();

-- Link logins to profiles BY EMAIL, automatically, in both directions.
-- This is what lets an admin invite members from the Supabase
-- dashboard without the website ever touching the service_role key.

-- (a) A new login is created (dashboard invite / add user)
--     → attach it to the waiting profile with the same email.
create or replace function public.link_profile_to_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
     set auth_user_id = new.id
   where lower(email) = lower(new.email)
     and auth_user_id is null;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.link_profile_to_auth_user();

-- (b) A profile is created and a login with that email already exists
--     → attach immediately.
create or replace function public.link_auth_user_to_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  existing_user uuid;
begin
  if new.auth_user_id is null then
    select id into existing_user
      from auth.users
     where lower(email) = lower(new.email)
     limit 1;
    if existing_user is not null then
      new.auth_user_id := existing_user;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_link_auth_user on public.profiles;
create trigger profiles_link_auth_user
  before insert on public.profiles
  for each row execute function public.link_auth_user_to_profile();

-- ── 6. Permission helper functions ───────────────────────────────
-- SECURITY DEFINER lets these read the tables without tripping RLS
-- recursion (a profiles policy may not itself query profiles under
-- RLS). They only ever answer questions about the CURRENT user.

-- Is the logged-in user a member of the Home (resident or alumnus)?
-- Committee members are deliberately NOT members: they must not see
-- the directory or internal notices (their access arrives in Phase 6).
create or replace function public.is_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
     where auth_user_id = auth.uid()
       and deleted_at is null
       and status in ('resident', 'alumnus')
  );
$$;

-- Does the logged-in user hold a given post (active assignment)?
create or replace function public.has_post(p public.post_type)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from public.post_assignments pa
      join public.profiles pr on pr.id = pa.profile_id
     where pr.auth_user_id = auth.uid()
       and pr.deleted_at is null
       and pa.post = p
       and pa.active
  );
$$;

-- Admin rights: ONLY the 'admin' post. Assign it each year to the
-- Steward and the website maintainer alongside their own posts.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_post('admin');
$$;

-- Who may publish announcements: admin or the Steward.
create or replace function public.can_post_announcements()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin() or public.has_post('steward');
$$;

-- ── 7. Row Level Security ────────────────────────────────────────

alter table public.profiles enable row level security;
alter table public.post_assignments enable row level security;
alter table public.announcements enable row level security;

-- profiles: every logged-in person may read their OWN profile;
-- members read the directory; admin reads everything (including
-- soft-deleted rows, so mistakes can be undone from the dashboard).
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile"
  on public.profiles for select
  to authenticated
  using (auth_user_id = auth.uid() and deleted_at is null);

drop policy if exists "members read directory" on public.profiles;
create policy "members read directory"
  on public.profiles for select
  to authenticated
  using (public.is_member() and deleted_at is null);

drop policy if exists "admin reads all profiles" on public.profiles;
create policy "admin reads all profiles"
  on public.profiles for select
  to authenticated
  using (public.is_admin());

drop policy if exists "admin creates profiles" on public.profiles;
create policy "admin creates profiles"
  on public.profiles for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "admin updates profiles" on public.profiles;
create policy "admin updates profiles"
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- No DELETE policy on profiles: removal is a soft delete (set
-- deleted_at via update). History is never destroyed.

-- post_assignments: members see who holds what; everyone sees their
-- own; only admin assigns or changes.
drop policy if exists "read post assignments" on public.post_assignments;
create policy "read post assignments"
  on public.post_assignments for select
  to authenticated
  using (
    public.is_member()
    or public.is_admin()
    or exists (
      select 1 from public.profiles p
       where p.id = profile_id and p.auth_user_id = auth.uid()
    )
  );

drop policy if exists "admin creates post assignments" on public.post_assignments;
create policy "admin creates post assignments"
  on public.post_assignments for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "admin updates post assignments" on public.post_assignments;
create policy "admin updates post assignments"
  on public.post_assignments for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin deletes post assignments" on public.post_assignments;
create policy "admin deletes post assignments"
  on public.post_assignments for delete
  to authenticated
  using (public.is_admin());

-- announcements: the public (no login) may read ONLY public ones;
-- members also read internal ones; admin/Steward write.
drop policy if exists "anyone reads public announcements" on public.announcements;
create policy "anyone reads public announcements"
  on public.announcements for select
  to anon, authenticated
  using (audience = 'public' and deleted_at is null);

drop policy if exists "members read internal announcements" on public.announcements;
create policy "members read internal announcements"
  on public.announcements for select
  to authenticated
  using (public.is_member() and deleted_at is null);

drop policy if exists "admin steward read all announcements" on public.announcements;
create policy "admin steward read all announcements"
  on public.announcements for select
  to authenticated
  using (public.can_post_announcements());

drop policy if exists "admin steward create announcements" on public.announcements;
create policy "admin steward create announcements"
  on public.announcements for insert
  to authenticated
  with check (public.can_post_announcements());

drop policy if exists "admin steward update announcements" on public.announcements;
create policy "admin steward update announcements"
  on public.announcements for update
  to authenticated
  using (public.can_post_announcements())
  with check (public.can_post_announcements());

-- No DELETE policy on announcements: soft delete only.

-- ── 8. Helpful indexes ───────────────────────────────────────────
create index if not exists idx_profiles_auth_user on public.profiles (auth_user_id);
create index if not exists idx_post_assignments_profile on public.post_assignments (profile_id);
create index if not exists idx_post_assignments_active on public.post_assignments (post, active);
create index if not exists idx_announcements_public
  on public.announcements (published_at desc)
  where audience = 'public' and deleted_at is null;
