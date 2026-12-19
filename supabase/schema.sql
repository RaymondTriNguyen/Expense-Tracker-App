-- Money Tracker schema for Supabase (Postgres + Auth + Row Level Security)
-- Paste and run this in the Supabase Dashboard -> SQL Editor.

create table if not exists public."expense-tracker-wallets" (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public."expense-tracker-expenses" (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  place text not null check (char_length(trim(place)) > 0),
  category text not null,
  date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public."expense-tracker-budgets" (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category text not null,
  amount numeric(12, 2) not null check (amount > 0),
  primary key (user_id, category)
);

-- Allow user-defined expense and budget categories while preserving non-empty names.
alter table public."expense-tracker-expenses"
  drop constraint if exists "expense-tracker-expenses_category_check";
alter table public."expense-tracker-expenses"
  drop constraint if exists expense_tracker_expenses_category_nonempty;
alter table public."expense-tracker-expenses"
  add constraint expense_tracker_expenses_category_nonempty
  check (char_length(trim(category)) between 1 and 40);

alter table public."expense-tracker-budgets"
  drop constraint if exists "expense-tracker-budgets_category_check";
alter table public."expense-tracker-budgets"
  drop constraint if exists expense_tracker_budgets_category_nonempty;
alter table public."expense-tracker-budgets"
  add constraint expense_tracker_budgets_category_nonempty
  check (char_length(trim(category)) between 1 and 40);

create unique index if not exists expense_tracker_budgets_user_category_ci_idx
  on public."expense-tracker-budgets" (user_id, lower(category));

-- Composite indexes support both user-scoped RLS lookups and newest-first sorting.
create index if not exists expense_tracker_wallets_user_id_created_at_idx
  on public."expense-tracker-wallets" (user_id, created_at desc);

create index if not exists expense_tracker_expenses_user_id_created_at_idx
  on public."expense-tracker-expenses" (user_id, created_at desc);

-- Expose tables only to authenticated users and enforce row ownership via RLS.
revoke all on public."expense-tracker-wallets" from anon;
revoke all on public."expense-tracker-expenses" from anon;
revoke all on public."expense-tracker-budgets" from anon;
grant select, insert, update, delete on public."expense-tracker-wallets" to authenticated;
grant select, insert, update, delete on public."expense-tracker-expenses" to authenticated;
grant select, insert, update, delete on public."expense-tracker-budgets" to authenticated;

alter table public."expense-tracker-wallets" enable row level security;
alter table public."expense-tracker-expenses" enable row level security;
alter table public."expense-tracker-budgets" enable row level security;

drop policy if exists "Users can view own wallet entries" on public."expense-tracker-wallets";
create policy "Users can view own wallet entries"
  on public."expense-tracker-wallets"
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own wallet entries" on public."expense-tracker-wallets";
create policy "Users can insert own wallet entries"
  on public."expense-tracker-wallets"
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own wallet entries" on public."expense-tracker-wallets";
create policy "Users can update own wallet entries"
  on public."expense-tracker-wallets"
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own wallet entries" on public."expense-tracker-wallets";
create policy "Users can delete own wallet entries"
  on public."expense-tracker-wallets"
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can view own expenses" on public."expense-tracker-expenses";
create policy "Users can view own expenses"
  on public."expense-tracker-expenses"
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own expenses" on public."expense-tracker-expenses";
create policy "Users can insert own expenses"
  on public."expense-tracker-expenses"
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own expenses" on public."expense-tracker-expenses";
create policy "Users can update own expenses"
  on public."expense-tracker-expenses"
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own expenses" on public."expense-tracker-expenses";
create policy "Users can delete own expenses"
  on public."expense-tracker-expenses"
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can view own budgets" on public."expense-tracker-budgets";
create policy "Users can view own budgets"
  on public."expense-tracker-budgets"
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own budgets" on public."expense-tracker-budgets";
create policy "Users can insert own budgets"
  on public."expense-tracker-budgets"
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own budgets" on public."expense-tracker-budgets";
create policy "Users can update own budgets"
  on public."expense-tracker-budgets"
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own budgets" on public."expense-tracker-budgets";
create policy "Users can delete own budgets"
  on public."expense-tracker-budgets"
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
