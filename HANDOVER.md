# Handing over the website

*For next year's Steward, Collector and whoever looks after this website.
Written for someone who has never programmed. Read it once end to end; it
takes fifteen minutes.*

---

## What this thing is

The Home has a website at
**https://sri-ramakrishna-students-home.vercel.app**

It has two halves:

- **The public half** — the Home's story, daily life, admissions with an
  online application form, donations, a photograph gallery, news and contact.
  Anyone in the world can see this.
- **The members' half** — everything after signing in at `/login`: the turn
  list, the four registers, the scholarship section, the members' directory,
  notices, and the committee's admissions pipeline.

It was built by a resident of the Home, and it costs **nothing** to run. It
must stay that way. Everything it uses is a free plan.

---

## The three services it runs on

You do not need to understand them, only to know they exist and never to
cancel them.

| Service | What it does | Who has the account |
|---|---|---|
| **GitHub** | Keeps the website's code and every past version | The maintainer |
| **Vercel** | Runs the website itself | The maintainer |
| **Supabase** | Holds all the information — members, turns, registers, applications | The maintainer |

**At handover, the outgoing maintainer must give the new one the passwords to
all three.** Write them down and keep them with the Home's other papers. If
these are lost, the website continues running, but nobody can ever change or
repair it.

---

## Signing in, and giving others access

Go to the website, scroll to the bottom, click **Members' login** (or use the
**Members** link in the top menu).

**There is no public signup, on purpose.** The website cannot tell a genuine
old boarder from a stranger; a person can. So:

1. Somebody who wants access fills the **Request access** form at the bottom
   of the login page.
2. The **Steward, the Collector or the admin** sees it in the members' area
   under **Members**, and presses **Approve**. That creates their profile.
3. The **admin** sends the actual invitation: open Supabase → **Authentication
   → Users → Invite user** → type their email address → send. They receive an
   email, choose a password, and they are in.

Step 3 is the only step that needs the Supabase dashboard. It exists because
the website deliberately does not hold the master key to its own database —
that is what keeps everyone's information safe.

> Invitations go by **email only**. Sending them by SMS would need a paid
> service, and the Home's website costs nothing. A phone number stored on a
> profile is for the Home to ring them, nothing more.

---

## The yearly handover — the important part

Posts rotate every year. **Rights follow the post, not the person.** Nobody
needs to touch the code.

In the members' area, go to **Members**, open a person, and use the **Posts
held** section:

1. For each person leaving a post, press **Deactivate** on last year's row.
2. For each person taking a post, **Assign post** — choose the post and the new
   academic year, written like `2027-28`.
3. Do the same for the **Website admin** post. Whoever holds it can manage
   everyone else.
4. Change residents who have finished their course to **Alumnus** (edit the
   member, change Status). Do not delete them — the Home's history is worth
   keeping.

**Do this before the outgoing Steward leaves.** If everybody with the admin
post is gone, see *When something goes wrong* below.

### The posts and what each one unlocks

| Post | What they can do in the website |
|---|---|
| Website admin | Everything |
| Steward | Post notices, approve access requests and gallery photographs, admissions |
| Turn List Putter (TLP) | Define turns, allot the day, swap and remove |
| Stock Minister | The Donated items register |
| Store Keeper | The Food store register |
| Veg Minister | The Vegetables register |
| Collector | The Office register, approve access requests, **the monthly backup** |
| Scholarship Section Manager | Schemes and every student's applications |
| Committee member | The admissions pipeline **only** — nothing else |

Every resident, with no post at all, can see the turn list, the registers,
the notices, the directory and their own scholarships.

---

## The everyday jobs

**Allot the day's turns** (TLP) — Turns → **Allot a day** → *Generate a fair
draft* → change any line by hand → **Publish**. The draft favours whoever has
done that work least recently and carries the lightest load, with a little
randomness so equals take fair chances. The **History & fairness** page shows
turns per person this month, which settles most arguments.

**Keep a register** (the four ministers) — Registers → your register → add
items once, then record **+ In** and **− Out** as things arrive and leave. The
stock counts itself. A donated item coming in *must* name the donor.
**Entries can never be edited** — that is deliberate, exactly like the paper
register. Correct a mistake by making a new opposite entry.

**Post a notice** (Steward or admin) — Announcements → write it → choose
**Internal** (members only) or **Public** (also appears on the website's News
page, within about five minutes).

**Review photographs** (Steward or admin) — Gallery. Old boarders send
photographs from the public gallery page; nothing appears until you accept it.
Rejecting deletes the file completely.

**Admissions** (committee, Steward, admin) — Admissions. Applications from the
public form arrive in the **New** column. Move each one along, set the
interview date, write the committee's remarks. **Printable list** gives a
clean sheet with space for notes — use your browser's Print → *Save as PDF*.
When someone is selected and joining, the admin presses **Create member
profile**, then invites their email.

**Back up the database** (Collector) — once a month, ten minutes. See
[docs/BACKUPS.md](docs/BACKUPS.md). This is the most important recurring job
in this document.

---

## Changing what the website says

Almost all the words, names and numbers live in **one file**:
`src/content/site.ts`. Someone comfortable with GitHub can edit it in the
browser — open the file on GitHub, press the pencil, change the text, and
commit. The website rebuilds itself in about a minute.

Search that file for `[EDIT]` to find anything still waiting for real details.

**To add photographs**, put the originals in the `HomePics/` folder, run
`node scripts/optimise-photos.mjs`, and list the new files in `site.ts`. The
script shrinks a 2 MB camera photograph to about 150 KB so the site stays
fast on a phone.

---

## When something goes wrong

**The website looks broken after a change.** Open Vercel → Deployments, find
the last one that worked, and press **Instant Rollback**. The site returns to
that version immediately. Then work out what went wrong, without hurry.

**The forms say the site is not connected.** The database keys are missing or
wrong in Vercel → Settings → Environment Variables. They must be exactly
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, copied from
Supabase → Settings → API.

**Nothing in the members' area loads.** Supabase pauses a free project after
seven days with nobody using it — likely after a long vacation. Open the
Supabase dashboard and press **Restore**. Nothing is lost.

**Nobody can log in as admin any more** (everyone with the post has left).
Open Supabase → SQL Editor, open `supabase/bootstrap-admin.sql` from the code,
change the three lines at the top to the new person's email, name and academic
year, and run it. It is safe to run as many times as you like. That person can
then fix everything else from inside the website.

**Somebody deleted something important.** See [docs/BACKUPS.md](docs/BACKUPS.md).
Supabase keeps its own backup of the last seven days.

---

## What must never be changed

These are not preferences. Breaking one of them exposes the personal details
of students and applicants — family income, guardian names, phone numbers.

1. **Never put the `service_role` key into the website's code or into
   Vercel.** It is the master key that ignores every protection. The website
   is built so it is never needed. If any advice tells you to add it, that
   advice is wrong for this project.
2. **Never turn off Row Level Security** on a table, and never add a rule that
   lets the public *read* applications, enquiries or member profiles. See
   [docs/SECURITY.md](docs/SECURITY.md) for what each rule does.
3. **Never turn on public signups** in Supabase → Authentication. Access is by
   invitation, reviewed by a person.
4. **Never edit a migration file that has already been run** (`schema.sql`,
   `phase3.sql` … `phase6.sql`). Add a new one, `phase7.sql`, and so on.
5. **Never add a paid service.** The Home's website costs ₹0 and should stay
   that way. If something seems to need money, there is almost always a free
   way — ask before paying.
6. **Push every change to GitHub.** It is the only backup of the code. A
   folder on somebody's laptop is not a backup.

---

## Where to look things up

| Question | File |
|---|---|
| How do I run or deploy the site? | `README.md` |
| Who can see and do what, and why? | `docs/SECURITY.md` |
| How do I back up and restore? | `docs/BACKUPS.md` |
| What was the whole plan? | `SRSH_Website_Blueprint.md` |
| Notes for an AI assistant helping with the code | `CLAUDE.md` |

---

*The Home has been run by its own students since 1919, each batch handing it
to the next a little better than they found it. This website is one more thing
in that chain. Look after it, and hand it on.*
