# Security review — Sri Ramakrishna Students Home website

*Reviewed 2 August 2026, at the close of Phase 7.*

This document explains how the website protects the Home's information,
what was tested, and what a future maintainer must never change. It is
written to be readable by a Steward, not only by a programmer.

---

## 1. The one idea that keeps this site safe

The website has **no secret key**. The key it carries in every visitor's
browser — the "anon key" — is public by design; anyone can read it out of
the page source, and that is fine.

Safety does not come from hiding that key. It comes from **Row Level
Security (RLS)**: rules stored inside the PostgreSQL database that decide,
for every single row, who may read it and who may change it. The database
refuses first. A bug in a page, a hidden button someone finds, or a
hand-written request from a stranger all hit the same wall.

> **Never** put the `service_role` key in this project. That key bypasses
> every rule in this document. The site is built so it is never needed —
> member invitations are sent from the Supabase dashboard by hand instead.
> Verified: no occurrence of `service_role` exists anywhere in the code.

---

## 2. What a stranger can do

A stranger — anyone on the internet, with no login — may do exactly four
things, and nothing else:

| They may | Where | Guard |
|---|---|---|
| Submit an admission application | `/admissions` | Must be `status='new'`, with no interview date or committee remarks |
| Send an enquiry | `/contact` | — |
| Request a members' login | `/login` | Must be `status='pending'`, undecided |
| Send a photograph to the gallery | `/gallery` | Must be `status='pending'`; 5 MB limit; JPG/PNG/WebP only |

They may **read** only two things: announcements marked *public*, and
gallery photographs marked *approved*. Everything else returns nothing.

### Tested, not assumed

Every table was probed with the public anon key on the live database:

**Reads — all returned empty:**
`admission_applications`, `enquiries`, `profiles`, `post_assignments`,
`announcements`, `turn_types`, `turn_assignments`, `registers`,
`register_items`, `register_entries`, `scholarship_schemes`,
`scholarship_applications`, `access_requests`, `gallery_submissions`.

**Writes — all refused with HTTP 401:**

- create a member profile for myself
- give myself the `admin` post
- publish a public announcement
- create a turn type / write a register entry / invent a scholarship scheme
- submit an access request already marked `approved`
- submit a gallery photograph already marked `approved`
- submit an admission application already marked `selected`

**Changes and deletions — all affected zero rows:**
editing an application's status, deleting every enquiry, deleting every
profile, deleting every turn assignment. (PostgREST answers `204` to these,
which looks like success. Re-running them with `Prefer: return=representation`
returned `[]` every time — proof that no row was visible to touch. If you
ever repeat this test, use that header, or you will frighten yourself.)

---

## 3. Applicant privacy

Admission applications carry family income, guardian details and a personal
explanation of need. This is the most sensitive data the Home holds.

- There is **no** anonymous SELECT policy on `admission_applications`, and
  none may ever be added.
- Reading is limited to the committee, the Steward and the admin
  (`can_review_admissions()`).
- There is **no DELETE policy at all** — a person's request to the Home is
  never thrown away.
- The printable list is a page inside the members' area; it is not a public
  URL, and `/app/*` is marked `noindex` so search engines never touch it.

---

## 4. Who may touch what

Rights follow the **post**, not the person, and are re-assigned each academic
year. All of these are database functions, so the rule is the same whether it
is checked by a page or by a stranger's script.

| Function | True for | Governs |
|---|---|---|
| `is_member()` | resident, alumnus — **not committee** | Reading the directory, notices, turns, registers |
| `is_admin()` | the `admin` post | Members, post assignments, deleting register entries |
| `can_post_announcements()` | admin, Steward | Notices; gallery review |
| `can_manage_turns()` | admin, TLP | Turn types and allotments |
| `can_manage_register(id)` | admin, or the post owning that register | Each register separately |
| `can_manage_scholarships()` | admin, Scholarship Section Manager | Schemes and every student's applications |
| `can_review_admissions()` | admin, committee, Steward | The admissions pipeline |
| `can_review_access()` | admin, Steward, Collector | Approving login requests |

**Each register is separate.** The Veg Minister can write to Vegetables and
nowhere else; the Store Keeper to the Food Store and nowhere else. This is
one policy that reads the register's owning post, so it stays true no matter
who holds the post this year.

**Committee members are deliberately not members.** `is_member()` excludes
anyone whose profile status is `committee`, so a committee login sees the
admissions module and *nothing else* — not the directory, turns, registers or
scholarships. The one-item menu and the dashboard redirect are cosmetic; the
database is what refuses.

---

## 5. Things a member cannot do, even though they are logged in

- **Change someone else's turn.** A member may update only their own row, and
  a trigger (`guard_turn_assignment_update`) rejects any change other than
  `status`. They cannot move a turn to someone else or change its date.
- **Edit or delete a register entry.** There is no UPDATE policy on
  `register_entries` at all — corrections are new adjusting entries, exactly
  like striking through a line in the paper register. Only the admin may
  delete a genuinely wrong entry, and the stock reverses itself.
- **Forge who wrote an entry.** The `entered_by` name is stamped by a database
  trigger from the logged-in session. The browser does not send it.
- **Skip the donor's name.** An incoming item on the Donated register without
  a donor is rejected by the database, not merely by the form.
- **Read another student's scholarship.** A resident sees only their own rows.

---

## 6. The public forms

All three API routes (`/api/apply`, `/api/enquiry`, `/api/request-access`)
follow the same shape:

- **Length limits on every field** (200 characters for names, 2000–3000 for
  long text), so no one can post a novel into the database.
- **A honeypot field** hidden from people but filled in by robots; when it is
  filled the route pretends to succeed and saves nothing.
- **Email format checking** where an email is required.
- **A polite 503** if the database keys are missing, so a fresh deployment
  tells visitors to phone the office instead of showing an error.

The gallery upload additionally checks file type and size in the browser, and
Supabase enforces the same 5 MB / images-only limit on the bucket itself.

---

## 7. Known and accepted trade-offs

**A photograph awaiting review is not secret.** The gallery bucket is
readable by anyone who knows a file's exact address, and each upload is given
a random unguessable name. A pending photograph is never listed or linked
anywhere, and rejecting one deletes it from storage. For a Home's photo album
this is proportionate. If real privacy is ever needed, make the bucket private
and serve signed URLs — see the note in `supabase/phase5c.sql`.

**Anyone may upload a photograph.** This is what the Home asked for, so old
boarders need no account. The protections are: nothing appears without the
Steward's approval, files are capped at 5 MB, and only images are accepted.
If it is ever abused, change the storage and `gallery_submissions` INSERT
policies from `anon, authenticated` to `authenticated` only — uploads then
require a login, and everything else keeps working.

**Login invitations are sent by hand** from the Supabase dashboard. This is
the deliberate price of never holding the `service_role` key. It costs the
admin about a minute per member.

**Phone/SMS login is not possible** on the free tier — it needs a paid SMS
provider. Email is the identity; a phone number on a profile is contact
information only.

---

## 8. If you change anything, re-check these

1. No `service_role` key anywhere in the repository.
2. No anonymous SELECT policy on `admission_applications` or `enquiries`.
3. Every new table has `alter table ... enable row level security`.
   **A table without RLS is readable by the whole internet.**
4. Every new policy names its role (`to anon` / `to authenticated`).
5. Migrations are append-only — never edit a file that has already been run;
   add `phase8.sql` and so on.

A quick way to repeat the anon test: use the public anon key with `curl`
against `/rest/v1/<table>?select=*` for each table and confirm you get `[]`.
