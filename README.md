# Sri Ramakrishna Students Home — Website

Official website of Sri Ramakrishna Students Home, Bengaluru (est. 1919).
**Phases 1–2** — full public website: Home, About & History, Life at the Home,
Admissions (with online application form), Donate, Gallery, News, Contact
(with enquiry form).

Stack: Next.js 14 (App Router) · TypeScript · Tailwind CSS · self-hosted fonts ·
Supabase (PostgreSQL) for form submissions.
Hosting target: **Vercel free tier** + **Supabase free tier** (₹0 total).

---

## Run locally

```bash
npm install
npm run dev        # → http://localhost:3000
```

Production check before deploying:

```bash
npm run build && npm start
```

## Deploy free on Vercel

1. Push this folder to a GitHub repository.
2. Go to vercel.com → **Add New → Project** → import the repo.
3. Framework is auto-detected (Next.js). Press **Deploy**. Done.
4. You get a free URL like `srsh-website.vercel.app`. Every `git push` to `main`
   redeploys automatically.
5. When a donor sponsors a real domain (~₹700/yr for `.org`/`.in`), add it in
   Vercel → Project → Settings → Domains. No code change needed.

---

## Connect the database (one-time, ~10 minutes)

The application form (`/admissions`) and enquiry form (`/contact`) save into
Supabase — which is hosted **PostgreSQL**. Until it is connected, the forms
politely tell visitors to contact the office instead.

1. Create a free account at supabase.com → **New project** (choose a region in
   India/Singapore, set a strong database password and keep it safe).
2. In the project: **SQL Editor → New query**, paste the whole of
   `supabase/schema.sql`, press **Run**. This creates the
   `admission_applications` and `enquiries` tables with security rules
   (the public can *submit* but can never read or change anything).
3. **Settings → API**: copy the *Project URL* and the *anon public* key.
4. Locally: copy `.env.example` to `.env.local` and paste both values.
5. On Vercel: Project → **Settings → Environment Variables** → add the same
   two variables → **Redeploy**.
6. Read submissions in Supabase → **Table Editor** →
   `admission_applications` / `enquiries`. (A proper review dashboard for the
   committee comes in Phase 6.)

Never put the `service_role` key anywhere in this project — the anon key is
the only one the website needs.

### Phase 3: the members' area

After the base setup above, run `supabase/phase3.sql` the same way (SQL
Editor → paste → Run, with nothing selected). It creates member profiles,
yearly post assignments, announcements, and the security rules for the
logged-in area at `/app`.

- Sign in at `/login`. There is **no public signup**: the admin creates a
  member's profile in `/app/members`, then invites the same email in
  Supabase → **Authentication → Users → Invite user**. The login links to
  the profile automatically.
- Turn OFF public signups in Supabase → Authentication → Sign In / Up →
  disable "Allow new users to sign up" (invites still work).
- Admin rights follow the **post**: assign the `Website admin` post for the
  new academic year during handover — no code change.
- **First admin (or emergency handover):** create the login in
  Authentication → Users → Add user, then edit the three values at the top
  of `supabase/bootstrap-admin.sql` and run it in the SQL Editor. It is
  safe to run repeatedly — every step skips itself if already done.

---

## Editing content (important — read this)

**All text, names, numbers and TODOs live in one file:**

```
src/content/site.ts
```

Search that file for `[EDIT]` and replace each with the Home's real details:

- office address, phone, email
- the deployed URL (for correct SEO tags)
- history timeline milestones (1919 and "Today" are already written)
- trust/committee details on the About page (one `[EDIT]` block lives in
  `src/app/about/page.tsx`)

### Adding real photographs

Placeholder frames (`PhotoSlot`) mark where photos go. To replace one:

1. Put the image in `public/` (e.g. `public/home-front.jpg`).
2. In the page, swap the `<PhotoSlot …/>` for:

```tsx
import Image from "next/image";

<Image
  src="/home-front.jpg"
  alt="Front of Sri Ramakrishna Students Home"
  width={1200}
  height={900}
  className="rounded-lg border border-line"
/>
```

Use compressed JPGs (< 400 KB each) so the site stays fast.

---

## Design system (for whoever maintains this next)

Tokens are defined in `tailwind.config.ts`:

| Token | Meaning |
|---|---|
| `night` | pre-dawn indigo — the 5:55 first bell. Header, hero, footer. |
| `ochre` | the ochre of the Ramakrishna tradition. Accents, CTAs. |
| `kumkum` | sacred red. Tiny dot marks only — never large areas. |
| `paper` | warm paper ground; `paper-panel` for cards. |
| `ink` | indigo-leaning text ink. |

Type roles: `font-display` (Libre Caslon Text — headings), `font-body`
(Spectral — reading text), `font-ui` (IBM Plex Sans — labels, buttons, times).
Fonts are self-hosted via Fontsource (no Google requests, works offline).

The signature element is the **Order of the Day** strip
(`src/components/blocks.tsx` → `DayOrder`), driven by `dayOrder` in the content
file. If bell timings ever change, change them there.

Accessibility built in: skip link, keyboard focus rings, semantic landmarks,
`prefers-reduced-motion` respected by all animations.

---

## Project roadmap

- [x] **Phase 1** — public site: Home, About & History, Life at the Home
- [x] **Phase 2** — Admissions (info + online application form), Donate (bank
      details + UPI QR), Gallery, News, Contact · Supabase (PostgreSQL) connected
- [x] **Phase 3** — login, roles (posts), member profiles, dashboard, announcements
- [x] **Phase 4** — Turn List module (TLP) — run `supabase/phase4.sql` once
- [x] **Phase 5** — Registers (donated items, food store, veg, office) — run `supabase/phase5.sql` once
- [ ] **Phase 6** — Scholarship section + admission review pipeline for the committee
- [ ] **Phase 7** — polish, backups, handover docs for next year's post-holders

Full plan: see `SRSH_Website_Blueprint.md` (kept with the project owner).
