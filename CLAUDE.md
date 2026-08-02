# CLAUDE.md — Sri Ramakrishna Students Home website

This file briefs Claude Code on everything decided so far. Read it fully before
making changes. The full plan lives in `SRSH_Website_Blueprint.md` (repo root).

## What this project is

The official website + management system of **Sri Ramakrishna Students Home,
Bengaluru** — a non-profit founded in **1919** that gives **completely free**
boarding and lodging to meritorious students from economically weak families.
Residents call it "the Home". It is run by the students themselves through
yearly rotating posts. The maintainer is a resident student. Treat this project
with the seriousness of a real institution's public face.

## Hard constraints — never violate

1. **₹0 budget.** Free tiers only: Vercel (hosting) + Supabase (database).
   Never add paid services, paid APIs, or dependencies that require payment.
2. **Supabase is PostgreSQL.** All data is relational. Never suggest MongoDB.
3. **Security:** the browser/anon key may only act through RLS policies.
   Never weaken RLS. Never use or store the `service_role` key in this repo.
   Applicant data (income, family details) is sensitive — no public reads.
4. **Maintainability over cleverness.** Next year a different student maintains
   this. Prefer boring, well-commented code. No new dependencies without a
   strong reason.
5. **All human-editable content lives in `src/content/site.ts`** with `[EDIT]`
   markers for unfilled real-world facts. Never hardcode facts inside pages.
6. Run `npm run build` and make sure it passes before considering any task done.

## Current state — **all seven phases complete**

The blueprint is finished. Anything beyond this is a new plan, not a phase.
Read `HANDOVER.md` (for post-holders), `docs/SECURITY.md` (every RLS rule and
what was tested) and `docs/BACKUPS.md` (the Collector's monthly routine)
before changing anything.


- Live at: https://sri-ramakrishna-students-home.vercel.app (Vercel,
  auto-deploys from `main` of the GitHub repo)
- Public pages: `/` `/about` `/life` `/admissions` `/donate` `/gallery` `/news`
  `/contact` + sitemap/robots. `/news` reads public announcements from the DB
  (ISR 5 min) with a graceful fallback to the content file.
- API routes: `POST /api/apply`, `POST /api/enquiry` — validated, honeypot
  anti-spam, insert into Supabase; polite 503 if env vars are missing.
- **Members' area (Phase 3):** `/login` (email+password, no public signup),
  middleware-protected `/app` (dashboard), `/app/members` (directory; admin
  add/edit, yearly post assignment, soft delete), `/app/announcements`
  (admin/Steward compose; internal or public audience).
- Auth plumbing: `@supabase/ssr` cookie sessions; `src/middleware.ts`;
  `src/lib/supabase-server.ts` / `supabase-browser.ts` / `auth.ts` / `types.ts`.
  Logins link to profiles **by email** via DB triggers — invites happen from
  the Supabase dashboard, so the service_role key is never needed.
- **Turn List (Phase 4):** `/app/turns` (today + week, own turn highlighted,
  mark-own-done), `/app/turns/history` (fairness table + 30 days),
  `/app/turns/types` and `/app/turns/allot` (TLP/admin only: weighted-random
  fair draft, manual adjust, publish, swap, remove). Dashboard shows today's
  turns live. Query helpers in `src/lib/turns.ts`.
- **Registers (Phase 5):** `/app/registers` (+ per-slug pages and per-item
  history) — four fixed registers each owned by a post (donated→Stock
  Minister, store→Store Keeper, veg→Veg Minister, office→Collector).
  Append-only entries; stock kept by DB triggers; donor required for
  incoming donated items (SQL-enforced); monthly summary; client-side CSV
  export; dashboard low-stock card for keepers/admin only.
- DB: `supabase/schema.sql` (Phase 2: `admission_applications`, `enquiries`;
  RLS anon INSERT only) + `supabase/phase3.sql` (Phase 3: `profiles`,
  `post_assignments` with `post_type` enum, `announcements`; security-definer
  helpers `is_member()`/`has_post()`/`is_admin()`; strict RLS) +
  `supabase/phase4.sql` (Phase 4: `turn_types`, `turn_assignments`;
  `can_manage_turns()`; members may update only their own row and a trigger
  restricts that to `status`) + `supabase/phase5.sql` (Phase 5: `registers`,
  `register_items`, `register_entries`; `current_profile_id()`,
  `can_manage_register()`; entry authorship stamped by trigger; no UPDATE
  policy on entries) + `supabase/phase5b.sql` (`access_requests`,
  `can_review_access()`) + `supabase/phase5c.sql` (gallery bucket +
  `gallery_submissions`) + `supabase/phase6.sql` (`scholarship_schemes`,
  `scholarship_applications`, `can_manage_scholarships()`,
  `can_review_admissions()`; SELECT/UPDATE on `admission_applications` for
  committee/Steward/admin — anon INSERT unchanged, still **no anon SELECT**).
  `supabase/bootstrap-admin.sql` = idempotent first-admin / emergency-handover
  script. Migrations are append-only: never edit an applied file, add
  `phase7.sql` etc.
- Admin rights follow the `admin` **post** (assigned per academic year, e.g.
  "2026-27" — helper `academicYear()` in `src/lib/types.ts`).
- **Scholarships & admissions (Phase 6):** `/app/scholarships` (deadlines for
  every member; schemes + per-student tracker for the Scholarship Section
  Manager/admin; a resident sees only their own rows). `/app/admissions`
  five-stage board + detail page + `/app/admissions/print` (print-stylesheet
  page for browser Print → Save as PDF; **no PDF library**), and admin-only
  convert-applicant-to-member. **Committee members see admissions and nothing
  else** — enforced by RLS (`is_member()` excludes status `committee`), with
  the nav and a dashboard redirect merely keeping the UI honest. To set one
  up: profile `status = 'committee'` **and** the `committee` post assigned.
- **Photographs & gallery:** the Home's real photographs live in
  `public/photos/` (web-sized JPEGs). Originals go in `HomePics/`, which is
  **gitignored** — run `node scripts/optimise-photos.mjs` after adding any,
  then list them in `galleryAlbums` / `photos` in `src/content/site.ts` with
  honest alt text. `HeroBackdrop` (blocks.tsx) puts a photograph behind a
  night hero; `ParallaxPhoto` and `PhotoGrid` (photo-motion.tsx) give the
  home-page drift and the lightbox — all respect `prefers-reduced-motion`.
- **Community gallery:** anyone may send a photograph from `/gallery`; it
  lands as `pending` and only the admin/Steward can publish it from
  `/app/gallery` (rejecting deletes the file from storage). Supabase Storage
  bucket `gallery`, 5 MB, images only, random filenames. See the privacy note
  in `supabase/phase5c.sql` before changing anything there.
- **Access requests:** `/login` carries a public request form; Steward,
  Collector or admin approve in `/app/members`, which creates the profile.
  The invite email itself is still sent by hand from the Supabase dashboard
  (Authentication → Users → Invite user) — that is the deliberate cost of
  never using the service_role key. **SMS/phone invites are impossible on the
  free tier** (they need a paid provider); email is the identity.
- Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  (see `.env.example`; local values live in `.env.local`, gitignored).
- Local checkout lives at `E:\Sri-Ramakrishna-Students-Home`. GitHub is the
  only backup — push after every session.

## Stack

Next.js 14 (App Router) · TypeScript strict · Tailwind CSS 3.4 ·
self-hosted Fontsource fonts · @supabase/supabase-js · @supabase/ssr.
Commands: `npm run dev` · `npm run build` · `npm start`.

## Design system — follow exactly, do not redesign

Tokens in `tailwind.config.ts`:
- `night` — pre-dawn indigo (the 5:55 first bell): header, heroes, footer
- `ochre` — Ramakrishna-tradition ochre: accents, CTAs (`ochre-text` on paper for contrast)
- `kumkum` — sacred red: tiny dot marks and error text only, never large areas
- `paper` / `paper-panel` / `paper-shade` — grounds; `ink` / `ink-soft` — text
- Fonts: `font-display` (Libre Caslon Text, headings) · `font-body` (Spectral) ·
  `font-ui` (IBM Plex Sans — labels/buttons/times/forms)
- Utilities: `.label`, `.kumkum-dot`, `.container-page`, `.field-label`,
  `.field-input`, `.field-hint` (globals.css)
- Signature element: **Order of the Day** bell schedule (`DayOrder` in
  `src/components/blocks.tsx`), data from `dayOrder` in content file
- Every page hero: night section, `Eyebrow` + Caslon h1. Keep this pattern.
- Accessibility is non-negotiable: keyboard focus, `prefers-reduced-motion`
  (use `Reveal`/`Counter` from `src/components/motion.tsx`), semantic landmarks.

## Domain knowledge (from the resident who owns this project)

- Daily rhythm: first bell **5:55**, prayer **6:00** (Bhagavad Gita); evening
  first bell **6:55**, prayer **7:00–~7:30**, then dinner; daily shared works
  ("turns") after.
- **Posts** (held by final-year students, rotate every academic year):
  Steward (senior-most) · Turn List Putter "TLP" (allots daily turns) ·
  Veg Minister · Stock Minister (donated items) · Store Keeper (food store) ·
  Scholarship Section Manager · Collector (office).
- Residents: under 50; courses: Engineering, MBA, MCA, BCA, others.
- Admissions: online form → committee shortlist → interview at the Home →
  selection. Committee members may get restricted logins; also need printable
  PDF export of applications for offline review.

## Roadmap — complete

Phases 1–7 are all built and deployed. Phase 7 (audit and hardening)
verified: one `h1` per page, no image without alt text, no unlabelled form
field, every colour pair meets WCAG AA, every public page static or ISR, no
`service_role` anywhere, `/app` and `/login` excluded from search engines,
and every anonymous read/write/delete attempt refused on the live database.

**Still waiting on the Home, not on code:** the bank details and 80G line for
`/donate`, the trust's official name and committee list for `/about`, and the
history milestones. All are `[EDIT]` markers in `src/content/site.ts`.

Sensible future ideas, deliberately **not** built: an alumni portal, a
sponsored custom domain, and email notifications. Each is a fresh plan.

## Working style

- Small, verifiable steps; commit per feature with clear messages.
- Explain what you changed in plain language — the owner is a student learning
  from this project, not just shipping it.
- When real-world facts are needed (names, bank details, turn lists), do not
  invent them: add `[EDIT]` placeholders in `src/content/site.ts` and tell the
  owner what to collect.
