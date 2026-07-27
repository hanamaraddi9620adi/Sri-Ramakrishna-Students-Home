# Sri Ramakrishna Students Home — Website & Management System
## Project Blueprint (v1.0 — for approval before development)

---

## 1. What we are building

A single web application with two faces:

**A. Public website** — the face of the Home for visitors, donors, applicants, and well-wishers. Tells the story of a free home for meritorious, economically disadvantaged students, running since 1919.

**B. Internal management system (login required)** — built around how the Home *actually* runs: the yearly posts, the TLP turn system, the registers kept by ministers, the scholarship section, and the committee's admission process.

One codebase, one deployment, zero cost.

---

## 2. Ground rules (from our interview)

| Decision | Choice |
|---|---|
| Residents | Under 50 students |
| Budget | ₹0 — free tiers only |
| Hosting | Vercel (free) + Supabase (free) |
| Domain | Free subdomain first (e.g. `srkstudentshome.vercel.app`); real domain (~₹700/yr) can be sponsored later — code needs no change |
| Donations | Bank details + UPI QR displayed (no payment gateway) |
| Admissions | Online application → committee shortlist → interview → selection |
| Committee access | Both supported: committee logins **and** printable/PDF export for offline review |
| Maintainer | You (comfortable with Git & deployment); posts rotate yearly, so admin rights must be transferable |
| Approval & materials | Management approved; photos and history available |

---

## 3. Tech stack (deliberately simple)

The enterprise document you shared (microservices, RabbitMQ, Elasticsearch, Docker clusters…) is built for lakhs of users. For under 50 residents, that stack would cost money, break often, and be impossible for next year's Steward to maintain. Instead:

- **Next.js 14 (App Router) + TypeScript** — one framework for public site and internal app
- **Tailwind CSS + shadcn/ui** — clean, modern, professional design; dark/light mode
- **Supabase (free tier)** — PostgreSQL database, authentication, file storage (photos, documents), and Row Level Security for role-based permissions
- **Vercel (free tier)** — hosting, HTTPS, auto-deploy from GitHub
- **GitHub** — code, version history, and handover to future maintainers

Free-tier headroom: Supabase gives 500 MB database + 1 GB storage + 50,000 monthly active users. A 50-student home will use a tiny fraction of this.

What we intentionally skip in Phase 1: payment gateways, SMS/WhatsApp APIs (paid), video calls, AI chatbot, Elasticsearch, Docker. All can be added later without redesign.

---

## 4. Public website — site map

1. **Home** — hero with the Home's photo, "Serving students since 1919", key facts (107 years, completely free, student self-governed), call-to-action buttons (Apply / Donate)
2. **About & History** — timeline from 1919 (pre-independence origins → today), mission, values, the Ramakrishna ideal behind the Home, trust/management committee
3. **Life at the Home** — the part no other institution website has:
   - Daily routine (5:55 first bell → 6:00 morning prayer & Bhagavad Gita → classes → 6:55/7:00 evening prayer till 7:30 → dinner)
   - Self-governance: the posts (Steward, Veg Minister, Stock Minister, Scholarship Section Manager, Store Keeper, Collector, TLP) and how 4th-years hold them
   - The turn system — everyone shares the work
4. **Admissions** — eligibility (merit + economic need), documents required, the process (Apply → Committee shortlist → Interview → Selection), and the **online application form**
5. **Donate** — bank account details, UPI QR code, what donations support, in-kind donation wishlist (rice, provisions, books…), note on receipts/80G (text provided by management)
6. **Gallery** — albums (building, events, festivals, daily life)
7. **News & Announcements** — public notices, events, achievements of residents
8. **Contact** — address, phone, email, map, enquiry form

Plus: SEO meta tags, sitemap, Open Graph images, accessibility (keyboard navigation, contrast), fast loading, mobile-first.

---

## 5. Internal system — modules

### 5.1 Members & Posts
- Student profiles: name, photo, course type (**Engineering / MBA / MCA / BCA / Other — with "other" free text**), course name, year of study, year of joining, room, phone, guardian contact, status (resident / alumnus)
- **Post assignments per academic year** — posts rotate yearly; history is preserved (e.g. "Steward 2025–26: ___"). Admin rights follow the post, not the person.

### 5.2 Turn List (TLP module)
- TLP defines the list of daily works/turns (you'll give me the actual list)
- Daily allotment: **random assignment with fairness** (tracks who did what recently, avoids repeats) + manual override by TLP
- Every student sees *today's turns* on their dashboard
- History log; marking a turn as done; (Phase 2: swap requests between students)

### 5.3 Registers (Stock, Store, Veg, Office)
One flexible inventory module with four registers, each editable by its post-holder:
- **Donated items** (Stock Minister) — donor name, item, quantity, date, notes
- **Food store** (Store Keeper) — items in/out, current stock, low-stock warning
- **Vegetables** (Veg Minister) — daily purchases/usage
- **Office items** (Collector) — office assets and consumables
All entries record who entered them and when. Monthly summaries, CSV export.

### 5.4 Scholarship Section (Scholarship Manager)
- Scholarship schemes (name, provider, amount, deadline, documents needed)
- Which student applied for which scheme, status (applied / documents pending / sanctioned / received), amounts
- Deadline reminders on the dashboard

### 5.5 Admissions (Committee workflow)
- Applications from the public form land here
- Pipeline: **New → Shortlisted → Interview scheduled → Selected → Joined** (or Rejected/Waitlisted at any stage)
- Committee members can log in (restricted: admissions module only) **or** the Steward exports applications as a printable PDF for offline committee review — both supported
- Interview date & remarks recorded; selected applicants convert into student profiles in one click

### 5.6 Announcements & Notices
- Internal notices (visible after login) and public news (visible on website) from one place
- Posted by Steward/admin

### 5.7 Dashboard (after login)
- Today's turns (yours highlighted), latest notices, upcoming scholarship deadlines, low-stock alerts (for post-holders), pending admission applications (for committee/Steward)

---

## 6. Roles & permissions

| Role | Who | Can do |
|---|---|---|
| **Admin** | Steward + website maintainer | Everything: manage members, assign posts, all modules, website content |
| **TLP** | Turn List Putter | Turn list module (full), view rest |
| **Stock Minister** | — | Donated-items register |
| **Store Keeper** | — | Food store register |
| **Veg Minister** | — | Vegetable register |
| **Collector** | — | Office register |
| **Scholarship Manager** | — | Scholarship module |
| **Committee** | Non-student committee members (optional accounts) | Admissions module only |
| **Student** | All residents | View dashboards, own profile, turns, notices |
| **Public** | No login | Public website + application form + enquiry |

Enforced in the database itself (Supabase Row Level Security), not just hidden buttons — so it is genuinely secure.

---

## 7. Database schema (outline)

```
profiles           id, auth_user_id, full_name, photo, course_type, course_name,
                   year_of_study, joined_year, room, phone, guardian_contact,
                   status, created_at

post_assignments   id, profile_id, post (enum), academic_year, active

turn_types         id, name, description, people_needed, active
turn_assignments   id, date, turn_type_id, profile_id, status (pending/done),
                   assigned_by, created_at

registers          id, name (donated/store/veg/office), managed_by_post
register_items     id, register_id, item_name, unit, current_qty, low_stock_at
register_entries   id, item_id, type (in/out), qty, donor_name, notes,
                   entered_by, entry_date

scholarship_schemes        id, name, provider, amount, deadline, documents, notes
scholarship_applications   id, scheme_id, profile_id, status, amount_received,
                           remarks, updated_by

admission_applications     id, applicant details (name, dob, contact, address,
                           course applying, marks, family income, essay/reason),
                           documents (storage links), status, interview_date,
                           committee_remarks, created_at

announcements      id, title, body, audience (public/internal), author_id,
                   published_at

gallery_albums     id, title, description
gallery_photos     id, album_id, storage_path, caption

enquiries          id, name, email, phone, message, created_at
```

All tables carry audit fields (created/updated by & at). Soft delete where it matters (members, applications).

---

## 8. Build order (module by module, each one working before the next)

| Phase | Deliverable |
|---|---|
| **1** | Project setup, design system, public website: Home, About/History, Life at the Home |
| **2** | Remaining public pages: Admissions info + application form (saving to DB), Donate, Gallery, News, Contact |
| **3** | Authentication, roles, member profiles, post assignments, dashboard shell, announcements |
| **4** | Turn List module (TLP) |
| **5** | Registers module (all four) |
| **6** | Scholarship module + Admissions review pipeline (committee logins + PDF export) |
| **7** | Polish: SEO, accessibility, performance, backups, handover docs for next year's post-holders |

We build and you deploy after every phase — the website is live and useful from Phase 1 onward, which also gives you something real to show your management and seniors early.

---

## 9. What I need from you (gather these while we build Phase 1)

1. Exact official name & any logo/emblem of the Home and the trust
2. History text & key milestone years since 1919 (even rough notes — I'll write the polished version)
3. 15–30 good photos (building, prayer hall, dining, events)
4. Full daily routine details (you said you'd give complete instructions — I'll ask when we build that page)
5. The actual list of turns/works the TLP allots
6. Admission form fields the committee currently uses (if a paper form exists, its contents)
7. Bank details + UPI QR image (from management) for the Donate page
8. Address, phone, email for Contact
9. Confirmed list of course options for profiles/applications

---

## 10. Explicitly out of scope for now (possible later)

Payment gateway, SMS/WhatsApp notifications, mobile app, AI chatbot, alumni portal, mess billing, biometric attendance, multi-institution support. The architecture won't block any of these.

---

*Once you approve (or correct) this blueprint, we begin Phase 1.*
