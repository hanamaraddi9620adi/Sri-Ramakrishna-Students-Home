-- ─────────────────────────────────────────────────────────────────
--  Sri Ramakrishna Students Home — Phase 2 database schema
--
--  HOW TO APPLY THIS:
--  1. Create a free project at https://supabase.com
--  2. Open the project → SQL Editor → New query
--  3. Paste this whole file and press Run
--  4. Copy Project URL + anon key from Settings → API into .env.local
--     (and into Vercel → Project → Settings → Environment Variables)
-- ─────────────────────────────────────────────────────────────────

-- Admission applications (from the public form on /admissions)
create table if not exists public.admission_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),

  -- Applicant
  full_name text not null,
  date_of_birth date,
  phone text not null,
  email text,
  address text not null,

  -- Study
  course_type text not null,          -- Engineering / MBA / MCA / BCA / Other
  course_name text not null,          -- e.g. "B.E. Computer Science"
  college_name text not null,
  year_of_study text not null,        -- e.g. "1st year (joining)"
  previous_marks text not null,       -- last exam % / CGPA as written by applicant

  -- Need
  family_income text not null,        -- annual family income as written
  guardian_name text not null,
  guardian_occupation text,
  reason text not null,               -- why the applicant seeks the Home

  -- Committee workflow (Phase 6 uses these; harmless now)
  status text not null default 'new'
    check (status in ('new','shortlisted','interview_scheduled','selected','waitlisted','rejected','joined')),
  interview_date date,
  committee_remarks text
);

-- Enquiries (from the /contact form)
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text,
  phone text,
  message text not null
);

-- ── Security: Row Level Security ─────────────────────────────────
-- The public website may INSERT (submit forms) but can never read,
-- change or delete anything. Reading happens only from the Supabase
-- dashboard for now, and from the logged-in admin app in Phase 3+.

alter table public.admission_applications enable row level security;
alter table public.enquiries enable row level security;

drop policy if exists "public can apply" on public.admission_applications;
create policy "public can apply"
  on public.admission_applications
  for insert
  to anon
  with check (
    status = 'new'
    and interview_date is null
    and committee_remarks is null
  );

drop policy if exists "public can enquire" on public.enquiries;
create policy "public can enquire"
  on public.enquiries
  for insert
  to anon
  with check (true);

-- No select/update/delete policies for anon → those actions are denied.
