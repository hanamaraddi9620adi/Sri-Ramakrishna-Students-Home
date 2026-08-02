-- ─────────────────────────────────────────────────────────────────
--  Sri Ramakrishna Students Home — Phase 5c migration
--  The community gallery: old boarders, residents and well-wishers
--  may send photographs of the Home. NOTHING appears on the public
--  gallery until the admin or the Steward has looked at it and
--  accepted it.
--
--  HOW TO APPLY: SQL Editor → New query → click inside the editor so
--  NOTHING is selected → paste this whole file → Run.
--  Requires phase3.sql to have been run already.
-- ─────────────────────────────────────────────────────────────────

-- ── 1. The storage bucket for submitted photographs ──────────────
-- 5 MB per file, images only — the limits are enforced by Supabase
-- itself, so a bad upload is refused before it reaches us.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gallery',
  'gallery',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- A NOTE ON PRIVACY, so the next maintainer is not surprised:
-- this bucket is readable by anyone who knows a file's exact URL,
-- and every uploaded file is given a random unguessable name. A
-- photograph waiting for review is therefore not secret, but it is
-- not listed or linked anywhere until it is approved — and a
-- rejected one is deleted from storage altogether. For a Home's
-- photo album this is the right balance; if you ever need true
-- privacy, make the bucket private and serve signed URLs instead.

drop policy if exists "anyone may send a photograph" on storage.objects;
create policy "anyone may send a photograph"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'gallery');

drop policy if exists "anyone may view gallery files" on storage.objects;
create policy "anyone may view gallery files"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'gallery');

drop policy if exists "reviewers may delete gallery files" on storage.objects;
create policy "reviewers may delete gallery files"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'gallery' and public.can_post_announcements());

-- ── 2. The submissions themselves ────────────────────────────────
create table if not exists public.gallery_submissions (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  caption text not null,
  taken_note text,                       -- "Onam 2019", "my batch, 2004"
  uploader_name text not null,
  uploader_email text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_gallery_submissions_approved
  on public.gallery_submissions (created_at desc)
  where status = 'approved';

alter table public.gallery_submissions enable row level security;

-- Anyone may send a photograph — but only as a clean pending row.
drop policy if exists "anyone may submit a photograph" on public.gallery_submissions;
create policy "anyone may submit a photograph"
  on public.gallery_submissions for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
  );

-- The public sees ONLY what has been accepted.
drop policy if exists "anyone reads approved photographs" on public.gallery_submissions;
create policy "anyone reads approved photographs"
  on public.gallery_submissions for select
  to anon, authenticated
  using (status = 'approved');

-- Admin and Steward see everything waiting, and decide.
drop policy if exists "reviewers read all photographs" on public.gallery_submissions;
create policy "reviewers read all photographs"
  on public.gallery_submissions for select
  to authenticated
  using (public.can_post_announcements());

drop policy if exists "reviewers decide photographs" on public.gallery_submissions;
create policy "reviewers decide photographs"
  on public.gallery_submissions for update
  to authenticated
  using (public.can_post_announcements())
  with check (public.can_post_announcements());

drop policy if exists "reviewers delete photographs" on public.gallery_submissions;
create policy "reviewers delete photographs"
  on public.gallery_submissions for delete
  to authenticated
  using (public.can_post_announcements());
