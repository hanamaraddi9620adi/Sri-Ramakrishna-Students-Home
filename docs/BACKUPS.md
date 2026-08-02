# Backups — how to keep the Home's records safe

*For the Collector and the website admin. No programming needed.*

Everything the website remembers lives in two places:

1. **The database** (Supabase) — members, posts, turns, registers,
   scholarships, admission applications, announcements.
2. **The code** (GitHub) — the website itself, and the photographs in
   `public/photos/`.

The code is already safe: every change is pushed to GitHub, which keeps every
version forever. **This document is about the database**, which is the part
that only exists in one place unless somebody copies it.

> The free Supabase plan keeps its own automatic backup for the last **7
> days**. That covers an accident noticed quickly. It does **not** cover a
> mistake noticed a month later, or the project being deleted. That is what
> the monthly routine below is for.

---

## The monthly routine (10 minutes, first Sunday of the month)

The Collector does this and keeps the files. Put a repeating reminder on your
phone — this is the single most valuable ten minutes in the whole system.

1. Open the Supabase dashboard and sign in.
2. Go to **Table Editor**.
3. For each table in the list below: open it, click **Export** (top right),
   choose **Download as CSV**, and save the file.
4. Put all the files in one folder named with the date, e.g.
   `SRSH-backup-2026-09-06`.
5. Copy that folder somewhere that is **not** this computer — the Home's
   Google Drive, or the Steward's laptop as well. A backup on the same
   machine is not a backup.

### The tables to export

| Table | What it holds |
|---|---|
| `profiles` | Every member and old boarder |
| `post_assignments` | Who held which post, which year |
| `admission_applications` | Everyone who ever applied |
| `enquiries` | Messages from the contact form |
| `announcements` | Notices, internal and public |
| `turn_types`, `turn_assignments` | The turn list and its history |
| `registers`, `register_items`, `register_entries` | All four registers |
| `scholarship_schemes`, `scholarship_applications` | The scholarship section |
| `access_requests` | Who asked for a login |
| `gallery_submissions` | Photographs sent by well-wishers |

`profiles`, `post_assignments`, `admission_applications` and
`register_entries` matter most. If you are ever in a hurry, export those four.

---

## A fuller backup (once a year, at handover)

A CSV export is a copy of the *information*. A **database dump** is a copy of
the information *and* its structure and security rules — everything needed to
rebuild the project from nothing. Do this once a year when the posts change
hands, and keep it with the handover papers.

1. Install PostgreSQL's tools on a computer (the free `postgresql-client`
   package includes `pg_dump`).
2. In Supabase: **Project Settings → Database → Connection string → URI**.
   Copy it. It contains the database password — treat it like a key to the
   office.
3. Run, in a terminal, on one line:

```bash
pg_dump "PASTE_THE_CONNECTION_STRING_HERE" --no-owner --no-privileges --file=srsh-backup-2026-08.sql
```

4. Keep the resulting `.sql` file somewhere safe and private. **It contains
   everybody's personal details** — applicants' family income, phone numbers,
   guardian names. Do not put it in a shared folder, and never commit it to
   GitHub.

---

## How to restore

### Someone deleted a few rows by accident, today or yesterday

Use Supabase's own backup: **Database → Backups** in the dashboard, and
restore the most recent point. Tell everyone to stop using the site for a few
minutes first, because anything entered after that point will be lost.

### Something was deleted long ago and you have the CSV

1. In the Supabase **Table Editor**, open the table.
2. **Insert → Import data from CSV**, and choose your saved file.
3. Import only the rows that are missing. If you import rows that already
   exist, the database will refuse them because their identifiers clash —
   which is a safety feature, not an error.

### Everything is gone — rebuilding from nothing

This is the worst case: the Supabase project was deleted. It is recoverable
if you have the yearly dump.

1. Create a new Supabase project (free).
2. Restore the dump:

```bash
psql "NEW_PROJECT_CONNECTION_STRING" --file=srsh-backup-2026-08.sql
```

   *If you have no dump but have the CSVs:* run the migration files from the
   `supabase/` folder in order — `schema.sql`, `phase3.sql`, `phase4.sql`,
   `phase5.sql`, `phase5b.sql`, `phase5c.sql`, `phase6.sql` — then import each
   CSV in the same order the tables are listed above (profiles first, because
   other tables point at it).
3. Copy the new **Project URL** and **anon key** from Settings → API into
   Vercel → Project → Settings → Environment Variables, and redeploy.
4. Members' logins do **not** come back with the data — they live in
   Supabase's authentication system. Invite everyone again from
   Authentication → Users → Invite user. The profiles are already waiting and
   link themselves by email.
5. Run `supabase/bootstrap-admin.sql` to restore your own admin rights first,
   so you can do the rest from inside the website.

---

## What is *not* backed up by the routine above

- **Members' passwords and logins.** These live in Supabase Authentication.
  They cannot be exported on the free plan, and they do not need to be —
  re-inviting members recreates them.
- **Photographs sent through the website** (Supabase Storage). The Home's own
  photographs are safe in GitHub; contributed ones are not. Once or twice a
  year, open **Storage → gallery** in the dashboard and download the files.
- **The original camera photographs** in `HomePics/`. That folder is
  deliberately kept out of GitHub because it is large. **Keep your own copy**
  — on Google Drive, or a pen drive with the handover papers.

---

## Free-tier limits to watch

| Limit | Free plan | The Home's likely use |
|---|---|---|
| Database size | 500 MB | A few MB — decades of headroom |
| File storage | 1 GB | The gallery; watch it if uploads grow |
| Pausing | Projects pause after **7 days with no activity** | Real use prevents this |

**The pausing rule is the one that will actually bite you.** During a long
vacation, if nobody opens the site for a week, Supabase pauses the project and
the website's forms stop working. Nothing is lost — you restore it with one
click in the dashboard — but somebody should know that is the cause. Opening
the site once a week is enough to prevent it.
