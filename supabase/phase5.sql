-- ─────────────────────────────────────────────────────────────────
--  Sri Ramakrishna Students Home — Phase 5 migration
--  The registers: donated items, food store, vegetables, office.
--
--  HOW TO APPLY: SQL Editor → New query → click inside the editor so
--  NOTHING is selected → paste this whole file → Run.
--  Requires phase3.sql and phase4.sql to have been run already.
-- ─────────────────────────────────────────────────────────────────

-- ── 1. Who is the logged-in person? (used by entry stamping) ─────
create or replace function public.current_profile_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.profiles
   where auth_user_id = auth.uid() and deleted_at is null
   limit 1;
$$;

-- ── 2. The four registers ────────────────────────────────────────
-- Fixed rows, each owned by its post. Rights follow the post, so
-- the yearly handover needs no change here.

create table if not exists public.registers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug in ('donated', 'store', 'veg', 'office')),
  name text not null,
  managed_by_post public.post_type not null
);

insert into public.registers (slug, name, managed_by_post) values
  ('donated', 'Donated items', 'stock_minister'),
  ('store',   'Food store',    'store_keeper'),
  ('veg',     'Vegetables',    'veg_minister'),
  ('office',  'Office items',  'collector')
on conflict (slug) do nothing;

-- May the logged-in person write to this register?
create or replace function public.can_manage_register(r uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin() or exists (
    select 1 from public.registers reg
     where reg.id = r and public.has_post(reg.managed_by_post)
  );
$$;

-- ── 3. Items ─────────────────────────────────────────────────────
create table if not exists public.register_items (
  id uuid primary key default gen_random_uuid(),
  register_id uuid not null references public.registers (id),
  item_name text not null,
  unit text not null default 'unit',        -- kg, litre, packet, piece…
  current_qty numeric not null default 0,
  low_stock_at numeric,                     -- null = no low-stock warning
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.profiles (id),
  updated_by uuid references public.profiles (id),
  unique (register_id, item_name)
);

drop trigger if exists register_items_set_updated_at on public.register_items;
create trigger register_items_set_updated_at
  before update on public.register_items
  for each row execute function public.set_updated_at();

-- ── 4. Entries — the append-only history ─────────────────────────
-- An entry is a fact: on this date, this much came in or went out.
-- Corrections are new adjusting entries, never edits — exactly like
-- a paper register, where you strike through and write again.

create table if not exists public.register_entries (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.register_items (id),
  type text not null check (type in ('in', 'out')),
  qty numeric not null check (qty > 0),
  donor_name text,                          -- required for 'in' on the donated register
  notes text,
  entered_by uuid references public.profiles (id),
  entry_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_register_entries_item
  on public.register_entries (item_id, entry_date desc);

-- Stamp authorship and enforce the donated-register rule in the
-- database itself — the browser form is convenience, not law.
create or replace function public.prepare_register_entry()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text;
begin
  new.entered_by := public.current_profile_id();
  select reg.slug into v_slug
    from public.register_items i
    join public.registers reg on reg.id = i.register_id
   where i.id = new.item_id;
  if v_slug = 'donated' and new.type = 'in'
     and (new.donor_name is null or btrim(new.donor_name) = '') then
    raise exception 'An incoming donated item must name the donor.';
  end if;
  return new;
end;
$$;

drop trigger if exists register_entries_prepare on public.register_entries;
create trigger register_entries_prepare
  before insert on public.register_entries
  for each row execute function public.prepare_register_entry();

-- Keep current_qty true, transactionally, on every entry…
create or replace function public.apply_register_entry()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_qty numeric;
begin
  update public.register_items
     set current_qty = current_qty + (case when new.type = 'in' then new.qty else -new.qty end)
   where id = new.item_id
   returning current_qty into v_qty;
  if v_qty < 0 then
    raise exception 'Stock cannot go below zero — check the quantity.';
  end if;
  return new;
end;
$$;

drop trigger if exists register_entries_apply on public.register_entries;
create trigger register_entries_apply
  after insert on public.register_entries
  for each row execute function public.apply_register_entry();

-- …and reverse it if the admin ever deletes a wrong entry.
create or replace function public.reverse_register_entry()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_qty numeric;
begin
  update public.register_items
     set current_qty = current_qty - (case when old.type = 'in' then old.qty else -old.qty end)
   where id = old.item_id
   returning current_qty into v_qty;
  if v_qty < 0 then
    raise exception 'Deleting this entry would make the stock negative.';
  end if;
  return old;
end;
$$;

drop trigger if exists register_entries_reverse on public.register_entries;
create trigger register_entries_reverse
  after delete on public.register_entries
  for each row execute function public.reverse_register_entry();

-- ── 5. Row Level Security ────────────────────────────────────────

alter table public.registers enable row level security;
alter table public.register_items enable row level security;
alter table public.register_entries enable row level security;

-- registers: members read; nobody writes (fixed rows).
drop policy if exists "members read registers" on public.registers;
create policy "members read registers"
  on public.registers for select
  to authenticated
  using (public.is_member() or public.is_admin());

-- items: members read; only the register's manager (or admin)
-- creates and edits. Delete is admin-only and the entries foreign
-- key blocks it once history exists.
drop policy if exists "members read register items" on public.register_items;
create policy "members read register items"
  on public.register_items for select
  to authenticated
  using (public.is_member() or public.is_admin());

drop policy if exists "manager creates register items" on public.register_items;
create policy "manager creates register items"
  on public.register_items for insert
  to authenticated
  with check (public.can_manage_register(register_id));

drop policy if exists "manager updates register items" on public.register_items;
create policy "manager updates register items"
  on public.register_items for update
  to authenticated
  using (public.can_manage_register(register_id))
  with check (public.can_manage_register(register_id));

drop policy if exists "admin deletes register items" on public.register_items;
create policy "admin deletes register items"
  on public.register_items for delete
  to authenticated
  using (public.is_admin());

-- entries: members read; the register's manager (or admin) inserts;
-- NOBODY updates (append-only, like the paper register); only the
-- admin may delete a genuinely wrong entry (stock auto-reverses).
drop policy if exists "members read register entries" on public.register_entries;
create policy "members read register entries"
  on public.register_entries for select
  to authenticated
  using (public.is_member() or public.is_admin());

drop policy if exists "manager creates register entries" on public.register_entries;
create policy "manager creates register entries"
  on public.register_entries for insert
  to authenticated
  with check (
    exists (
      select 1 from public.register_items i
       where i.id = item_id and public.can_manage_register(i.register_id)
    )
  );

drop policy if exists "admin deletes register entries" on public.register_entries;
create policy "admin deletes register entries"
  on public.register_entries for delete
  to authenticated
  using (public.is_admin());

-- No UPDATE policy on register_entries at all — corrections are new
-- adjusting entries, never rewrites.
