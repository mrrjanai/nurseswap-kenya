-- ============================================================================
-- NurseSwap Kenya — Migration: Swap Requests (admin-approved contact reveal)
--
-- Run this in Supabase SQL Editor on your EXISTING project. It does not
-- touch your users table data — it only adds new things and tightens one
-- policy. Safe to run once on a project that already has schema.sql applied.
--
-- BEFORE RUNNING: this migration relies on public.is_admin() and
-- public.is_verified_user(), which already exist from schema.sql. If you
-- haven't set your real admin email in is_admin() yet, do that first.
-- ============================================================================

-- 1. PRIVACY FIX -------------------------------------------------------------
-- The original "users_select_own_or_verified_or_admin" policy let any
-- verified user SELECT the full row of any other verified user — including
-- phone and national_id columns — if they explicitly queried for them (the
-- Browse page just never asked for those columns, but nothing stopped a
-- crafted request from asking). We replace browsing with a function that
-- only ever returns safe columns, and narrow the table policy so general
-- verified-to-verified row access no longer includes sensitive columns.

drop policy if exists "users_select_own_or_verified_or_admin" on public.users;

create policy "users_select_own_or_admin"
  on public.users for select
  using (
    id = auth.uid()
    or public.is_admin()
  );

-- Verified users can no longer SELECT other users' full rows directly.
-- Browsing now goes through this function instead, which only ever returns
-- non-sensitive columns, no matter what a client asks for.
create or replace function public.browse_directory()
returns table (
  id uuid,
  full_name text,
  current_hospital text,
  desired_hospitals text[]
)
language sql
security definer
set search_path = public
stable
as $$
  select u.id, u.full_name, u.current_hospital, u.desired_hospitals
  from public.users u
  where u.verified = true
    and u.id <> coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid)
    and public.is_verified_user();
$$;

-- 2. SWAP REQUESTS TABLE ------------------------------------------------------

create table if not exists public.swap_requests (
  id           uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.users (id) on delete cascade,
  target_id    uuid not null references public.users (id) on delete cascade,
  status       text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at   timestamptz not null default now(),
  decided_at   timestamptz,
  constraint swap_requests_no_self check (requester_id <> target_id),
  constraint swap_requests_unique_pair unique (requester_id, target_id)
);

comment on table public.swap_requests is
  'A nurse asks to exchange contact details with a mutual match. An admin must approve before either side can see the other''s phone number.';

alter table public.swap_requests enable row level security;

-- Either party to a request can see it; so can the admin.
create policy "swap_requests_select_involved_or_admin"
  on public.swap_requests for select
  using (
    requester_id = auth.uid()
    or target_id = auth.uid()
    or public.is_admin()
  );

-- A verified user may create a request only as themselves.
create policy "swap_requests_insert_own"
  on public.swap_requests for insert
  with check (
    requester_id = auth.uid()
    and public.is_verified_user()
  );

-- Only the admin can change status (approve/reject) — this is the
-- "I as admin have to accept" requirement, enforced at the database level,
-- not just hidden in the UI.
create policy "swap_requests_update_admin_only"
  on public.swap_requests for update
  using (public.is_admin())
  with check (public.is_admin());

-- 3. CONTACT REVEAL FUNCTION --------------------------------------------------
-- Returns the other person's name and phone ONLY if there is an approved
-- swap_requests row connecting the caller and that person, in either
-- direction. Returns no rows otherwise — never raises, never leaks.

create or replace function public.get_match_contact(p_other_id uuid)
returns table (full_name text, phone text)
language sql
security definer
set search_path = public
stable
as $$
  select u.full_name, u.phone
  from public.users u
  where u.id = p_other_id
    and exists (
      select 1
      from public.swap_requests sr
      where sr.status = 'approved'
        and (
          (sr.requester_id = auth.uid() and sr.target_id = p_other_id)
          or (sr.target_id = auth.uid() and sr.requester_id = p_other_id)
        )
    );
$$;

-- ============================================================================
-- Done. What this gives you:
--   - public.browse_directory()  → call via supabase.rpc(), powers /browse
--   - public.swap_requests        → one row per "request to connect"
--   - public.get_match_contact()  → call via supabase.rpc() once a request
--                                    is approved, to reveal name + phone
-- The matching frontend changes are in src/pages/Browse.jsx and
-- src/pages/Admin.jsx — see the app for the full integration.
-- ============================================================================
