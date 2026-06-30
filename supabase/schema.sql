-- ============================================================================
-- NurseSwap Kenya — Supabase schema
-- Run this in Supabase Dashboard > SQL Editor (or via `supabase db push`).
--
-- BEFORE RUNNING: replace every occurrence of 'admin@example.com' below with
-- the real email of the account that should have admin access. This must
-- match VITE_ADMIN_EMAIL in your frontend .env file.
-- ============================================================================

-- 1. PROFILE TABLE -----------------------------------------------------------
-- Extends auth.users with the application-specific fields.

create table if not exists public.users (
  id               uuid primary key references auth.users (id) on delete cascade,
  full_name        text not null,
  phone            text unique,
  national_id      text unique,
  current_hospital text,
  desired_hospitals text[] not null default '{}',
  verified         boolean not null default false,
  receipt_url      text, -- storage object path inside the private 'receipts' bucket
  created_at       timestamptz not null default now()
);

-- Guard rail: nobody can select more than 5 desired hospitals.
alter table public.users
  add constraint desired_hospitals_max_five
  check (array_length(desired_hospitals, 1) is null or array_length(desired_hospitals, 1) <= 5);

comment on table public.users is 'Application profile data, one row per auth.users row.';

-- 2. ROW LEVEL SECURITY -------------------------------------------------------

alter table public.users enable row level security;

-- Helper: is the requesting user verified? Used inside other policies.
create or replace function public.is_verified_user()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(
    (select verified from public.users where id = auth.uid()),
    false
  );
$$;

-- Helper: is the requesting user the admin? Centralised so you only edit
-- the email address in one place.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'admin@example.com';
$$;

-- SELECT: a user can see
--   (a) their own row, always
--   (b) any verified row, but only if they themselves are verified
--   (c) every row, if they are the admin (needed for the verification queue)
create policy "users_select_own_or_verified_or_admin"
  on public.users for select
  using (
    id = auth.uid()
    or (verified = true and public.is_verified_user())
    or public.is_admin()
  );

-- INSERT: a user may only create their own profile row (used right after
-- sign-up).
create policy "users_insert_own"
  on public.users for insert
  with check (id = auth.uid());

-- UPDATE: a user may update their own row, or the admin may update any row
-- (to approve verification). Column-level protection against a normal user
-- setting verified = true themselves is enforced by the trigger below, not
-- by this policy, since RLS cannot restrict individual columns.
create policy "users_update_own_or_admin"
  on public.users for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- No delete policy is defined, so rows cannot be deleted from the client.
-- Delete the auth.users row instead (cascades automatically) from the
-- Supabase Dashboard if you ever need to remove an account.

-- 3. TRIGGER: only the admin can flip `verified` -----------------------------
-- This closes the gap RLS leaves open: a regular user's UPDATE policy would
-- otherwise let them set verified = true on their own row.

create or replace function public.protect_verified_column()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.verified is distinct from old.verified and not public.is_admin() then
    new.verified := old.verified;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_verified on public.users;
create trigger trg_protect_verified
  before update on public.users
  for each row
  execute function public.protect_verified_column();

-- 4. KEEP auth.users AND public.users IN SYNC ON SIGN-UP ----------------------
-- Optional convenience: if you ever sign users up server-side (or want a
-- safety net), this trigger creates a minimal public.users row automatically.
-- The frontend in this project already creates the row explicitly after
-- signUp(), so this is a fallback only — it will not overwrite an existing row.

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, full_name, verified)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', 'New nurse'), false)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists trg_handle_new_auth_user on auth.users;
create trigger trg_handle_new_auth_user
  after insert on auth.users
  for each row
  execute function public.handle_new_auth_user();

-- 5. STORAGE BUCKET FOR PAYMENT RECEIPTS --------------------------------------
-- Private bucket: only the owner and the admin can read objects. The
-- frontend uses createSignedUrl() to generate short-lived view links.

insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', false)
on conflict (id) do nothing;

-- Users may upload only into a folder named after their own user id, e.g.
-- "<uid>/receipt-12345.png" — enforced by checking the first path segment.
create policy "receipts_insert_own_folder"
  on storage.objects for insert
  with check (
    bucket_id = 'receipts'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "receipts_select_own_or_admin"
  on storage.objects for select
  using (
    bucket_id = 'receipts'
    and (
      auth.uid()::text = (storage.foldername(name))[1]
      or public.is_admin()
    )
  );

create policy "receipts_update_own"
  on storage.objects for update
  using (
    bucket_id = 'receipts'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ============================================================================
-- Done. Next steps:
--   1. Replace 'admin@example.com' in is_admin() above with your real admin
--      email, then re-run that CREATE OR REPLACE FUNCTION statement.
--   2. In Supabase Dashboard > Authentication > Providers, confirm Email is
--      enabled. Turn off "Confirm email" while testing if you want instant
--      logins, or leave it on for production.
--   3. Register your own account first, then manually set verified = true
--      for it once in the Table Editor so you can log in to /admin and
--      approve everyone else from then on.
-- ============================================================================
