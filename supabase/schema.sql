-- Money Tracker schema for Supabase (Postgres + Auth + Row Level Security)
-- Paste and run this in the Supabase Dashboard -> SQL Editor.

create table if not exists public.deposits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  place text not null check (char_length(trim(place)) > 0),
  category text not null check (category in ('Food', 'Shopping', 'Games', 'Transport', 'Other')),
  date date not null default current_date,
  created_at timestamptz not null default now()
);

-- Composite indexes support both user-scoped RLS lookups and newest-first sorting.
create index if not exists deposits_user_id_created_at_idx
  on public.deposits (user_id, created_at desc);

create index if not exists expenses_user_id_created_at_idx
  on public.expenses (user_id, created_at desc);

-- Expose tables only to authenticated users and enforce row ownership via RLS.
revoke all on public.deposits from anon;
revoke all on public.expenses from anon;
grant select, insert, update, delete on public.deposits to authenticated;
grant select, insert, update, delete on public.expenses to authenticated;

alter table public.deposits enable row level security;
alter table public.expenses enable row level security;

drop policy if exists "Users can view own deposits" on public.deposits;
create policy "Users can view own deposits"
  on public.deposits
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own deposits" on public.deposits;
create policy "Users can insert own deposits"
  on public.deposits
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own deposits" on public.deposits;
create policy "Users can update own deposits"
  on public.deposits
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own deposits" on public.deposits;
create policy "Users can delete own deposits"
  on public.deposits
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can view own expenses" on public.expenses;
create policy "Users can view own expenses"
  on public.expenses
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own expenses" on public.expenses;
create policy "Users can insert own expenses"
  on public.expenses
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own expenses" on public.expenses;
create policy "Users can update own expenses"
  on public.expenses
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own expenses" on public.expenses;
create policy "Users can delete own expenses"
  on public.expenses
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
