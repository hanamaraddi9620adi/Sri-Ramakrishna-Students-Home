-- ─────────────────────────────────────────────────────────────────
--  Bootstrap (or hand over) the website admin — SAFE TO RE-RUN.
--
--  Use this when there is no admin who can log in and use
--  /app/members — the very first setup, or a yearly handover where
--  the old admin has already left.
--
--  BEFORE running: create the login in the dashboard if it does not
--  exist yet — Authentication → Users → Add user → email + password,
--  tick "Auto Confirm User".
--
--  HOW LINKING WORKS (so this file stays understandable):
--  no trigger ever CREATES a profile. Two triggers only LINK by
--  email: a new login attaches to the waiting profile with the same
--  email, and a new profile attaches to an existing login. That is
--  why running a plain INSERT twice fails with a duplicate-key error
--  — the guards below make every step skip itself when its work is
--  already done.
--
--  EDIT the three values in the "settings" block, then run the
--  whole file (click inside the editor first so nothing is
--  selected). Run it as often as you like.
-- ─────────────────────────────────────────────────────────────────

do $$
declare
  -- ── settings — EDIT these three lines ──────────────────────────
  v_email text := 'you@example.com';       -- the admin's login email
  v_name  text := 'Full Name';             -- their full name
  v_year  text := '2026-27';               -- academic year for the admin post
  -- ───────────────────────────────────────────────────────────────
  v_profile uuid;
begin
  -- 1. Create the profile only if this email has none yet.
  --    (WHERE NOT EXISTS, not ON CONFLICT: the linking trigger fills
  --    auth_user_id before insert, so a re-run would collide on that
  --    unique index — which ON CONFLICT (email) cannot catch.)
  insert into public.profiles (email, full_name, status)
  select lower(v_email), v_name, 'resident'
  where not exists (
    select 1 from public.profiles where lower(email) = lower(v_email)
  );

  -- 2. Keep the name fresh and undo any accidental soft delete.
  update public.profiles
     set full_name = v_name,
         deleted_at = null
   where lower(email) = lower(v_email);

  select id into v_profile
    from public.profiles
   where lower(email) = lower(v_email);

  -- 3. Give the admin post for the chosen year, once.
  insert into public.post_assignments (profile_id, post, academic_year, active)
  select v_profile, 'admin', v_year, true
  where not exists (
    select 1 from public.post_assignments
     where profile_id = v_profile
       and post = 'admin'
       and academic_year = v_year
  );

  -- 4. Make sure that admin row is active (in case it was
  --    deactivated during an earlier handover).
  update public.post_assignments
     set active = true
   where profile_id = v_profile
     and post = 'admin'
     and academic_year = v_year;
end $$;

-- Check the result: the admin, their link, and their post.
select p.full_name, p.email,
       p.auth_user_id is not null as login_linked,
       pa.post, pa.academic_year, pa.active
  from public.profiles p
  left join public.post_assignments pa
    on pa.profile_id = p.id and pa.post = 'admin'
 order by p.created_at;
