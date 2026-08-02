-- ─────────────────────────────────────────────────────────────────
--  Sri Ramakrishna Students Home — Phase 6 migration
--  The Scholarship Section, and the committee's admissions pipeline.
--
--  HOW TO APPLY: SQL Editor → New query → click inside the editor so
--  NOTHING is selected → paste this whole file → Run.
--  Requires schema.sql and phase3.sql to have been run already.
-- ─────────────────────────────────────────────────────────────────

-- ── 1. Who may do what in this phase ─────────────────────────────

-- The Scholarship Section Manager keeps the schemes and every
-- student's applications. The admin can always step in.
create or replace function public.can_manage_scholarships()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin() or public.has_post('scholarship_manager');
$$;

-- Admissions are the committee's work — plus the admin and the
-- Steward, who run the process at the Home's end.
create or replace function public.can_review_admissions()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin()
      or public.has_post('committee')
      or public.has_post('steward');
$$;

-- ── 2. Scholarship schemes ───────────────────────────────────────
create table if not exists public.scholarship_schemes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  provider text,                       -- government, trust, company…
  amount numeric,                      -- rupees per year, if known
  deadline date,
  documents_needed text,
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.profiles (id),
  updated_by uuid references public.profiles (id)
);

drop trigger if exists scholarship_schemes_set_updated_at on public.scholarship_schemes;
create trigger scholarship_schemes_set_updated_at
  before update on public.scholarship_schemes
  for each row execute function public.set_updated_at();

create index if not exists idx_scholarship_schemes_deadline
  on public.scholarship_schemes (deadline)
  where active;

-- ── 3. A student's application to a scheme ───────────────────────
create table if not exists public.scholarship_applications (
  id uuid primary key default gen_random_uuid(),
  scheme_id uuid not null references public.scholarship_schemes (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'applied'
    check (status in ('applied', 'documents_pending', 'sanctioned', 'received')),
  amount_received numeric,
  remarks text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id),
  unique (scheme_id, profile_id)
);

drop trigger if exists scholarship_applications_set_updated_at on public.scholarship_applications;
create trigger scholarship_applications_set_updated_at
  before update on public.scholarship_applications
  for each row execute function public.set_updated_at();

create index if not exists idx_scholarship_applications_profile
  on public.scholarship_applications (profile_id);

-- ── 4. Row Level Security for scholarships ───────────────────────
-- Note who is NOT here: committee members. They are not residents,
-- and a student's scholarship money is none of their business. The
-- rule lives in the database, not merely in a hidden menu.

alter table public.scholarship_schemes enable row level security;
alter table public.scholarship_applications enable row level security;

drop policy if exists "members read schemes" on public.scholarship_schemes;
create policy "members read schemes"
  on public.scholarship_schemes for select
  to authenticated
  using (public.is_member() or public.can_manage_scholarships());

drop policy if exists "manager creates schemes" on public.scholarship_schemes;
create policy "manager creates schemes"
  on public.scholarship_schemes for insert
  to authenticated
  with check (public.can_manage_scholarships());

drop policy if exists "manager updates schemes" on public.scholarship_schemes;
create policy "manager updates schemes"
  on public.scholarship_schemes for update
  to authenticated
  using (public.can_manage_scholarships())
  with check (public.can_manage_scholarships());

drop policy if exists "manager deletes schemes" on public.scholarship_schemes;
create policy "manager deletes schemes"
  on public.scholarship_schemes for delete
  to authenticated
  using (public.can_manage_scholarships());

-- A student sees their OWN applications and nobody else's; the
-- manager sees everyone's.
drop policy if exists "own scholarship applications" on public.scholarship_applications;
create policy "own scholarship applications"
  on public.scholarship_applications for select
  to authenticated
  using (
    public.can_manage_scholarships()
    or exists (
      select 1 from public.profiles p
       where p.id = profile_id and p.auth_user_id = auth.uid()
    )
  );

drop policy if exists "manager creates scholarship applications" on public.scholarship_applications;
create policy "manager creates scholarship applications"
  on public.scholarship_applications for insert
  to authenticated
  with check (public.can_manage_scholarships());

drop policy if exists "manager updates scholarship applications" on public.scholarship_applications;
create policy "manager updates scholarship applications"
  on public.scholarship_applications for update
  to authenticated
  using (public.can_manage_scholarships())
  with check (public.can_manage_scholarships());

drop policy if exists "manager deletes scholarship applications" on public.scholarship_applications;
create policy "manager deletes scholarship applications"
  on public.scholarship_applications for delete
  to authenticated
  using (public.can_manage_scholarships());

-- ── 5. Admissions: the committee may now read and decide ─────────
-- The table itself is from Phase 2 and is NOT recreated here. The
-- anonymous INSERT policy from schema.sql stays exactly as it was —
-- the public may still apply and may still never read anything back.
-- Applicant data (family income, guardian details) is sensitive:
-- there is deliberately no anon SELECT policy, and none may be added.

alter table public.admission_applications enable row level security;

drop policy if exists "committee reads applications" on public.admission_applications;
create policy "committee reads applications"
  on public.admission_applications for select
  to authenticated
  using (public.can_review_admissions());

drop policy if exists "committee updates applications" on public.admission_applications;
create policy "committee updates applications"
  on public.admission_applications for update
  to authenticated
  using (public.can_review_admissions())
  with check (public.can_review_admissions());

-- No DELETE policy: an application is a record of someone's request
-- to the Home and is never thrown away.

-- Track when an application became a member profile, so the
-- "convert to member" button cannot be pressed twice by mistake.
alter table public.admission_applications
  add column if not exists converted_profile_id uuid references public.profiles (id);

-- ── 6. Enquiries: let the office read what visitors sent ─────────
-- Same reasoning as above — anon INSERT stays, reading is for the
-- Home's own people.
drop policy if exists "office reads enquiries" on public.enquiries;
create policy "office reads enquiries"
  on public.enquiries for select
  to authenticated
  using (public.is_admin() or public.has_post('steward') or public.has_post('collector'));
