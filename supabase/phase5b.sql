-- ─────────────────────────────────────────────────────────────────
--  Sri Ramakrishna Students Home — Phase 5b migration
--  Access requests: people connected to the Home (old boarders,
--  residents, committee) may ask for a members' login from the
--  website. The Steward, the Collector or the admin review and
--  approve — the Home stays in control of who is "in".
--
--  HOW TO APPLY: SQL Editor → New query → click inside the editor so
--  NOTHING is selected → paste this whole file → Run.
--  Requires phase3.sql to have been run already.
-- ─────────────────────────────────────────────────────────────────

create table if not exists public.access_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  relation text not null
    check (relation in ('resident', 'alumnus', 'committee', 'other')),
  message text,                       -- "I stayed 2015–19, room 12…"
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  decided_by uuid references public.profiles (id),
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

-- Who reviews requests: admin, Steward, or Collector.
create or replace function public.can_review_access()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin()
      or public.has_post('steward')
      or public.has_post('collector');
$$;

alter table public.access_requests enable row level security;

-- Anyone may ASK (the website form inserts as anon) — but only as a
-- clean pending request, never pre-decided.
drop policy if exists "anyone may request access" on public.access_requests;
create policy "anyone may request access"
  on public.access_requests for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and decided_by is null
    and decided_at is null
  );

-- Only reviewers see and decide requests. The public can never read
-- back what was submitted.
drop policy if exists "reviewers read access requests" on public.access_requests;
create policy "reviewers read access requests"
  on public.access_requests for select
  to authenticated
  using (public.can_review_access());

drop policy if exists "reviewers decide access requests" on public.access_requests;
create policy "reviewers decide access requests"
  on public.access_requests for update
  to authenticated
  using (public.can_review_access())
  with check (public.can_review_access());

-- Approving a request means creating the member's profile, so the
-- reviewers (not only the admin) may also create profiles.
drop policy if exists "access reviewers create profiles" on public.profiles;
create policy "access reviewers create profiles"
  on public.profiles for insert
  to authenticated
  with check (public.can_review_access());
