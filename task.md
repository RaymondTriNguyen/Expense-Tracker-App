# Money Tracker — Project Tasks

## Done

### Core App & UI
- [x] Next.js 16 (App Router) + Tailwind CSS v4 project setup (`app/layout.tsx`, `app/globals.css`)
- [x] Navigation bar with active route state and Sign out (`components/Navbar.tsx`)
- [x] Dashboard page (`/`) showing wallet balance, total added, total spent, and 5 most recent transactions (`app/page.tsx`, `components/Stat.tsx`, `components/TransactionList.tsx`)
- [x] Wallet page (`/wallet`) with balance card and Add Money modal (`app/wallet/page.tsx`, `components/WalletClient.tsx`, `components/AddMoneyForm.tsx`)
- [x] Expenses page (`/expenses`) with New Expense modal, newest-first list, and delete confirmation (`app/expenses/page.tsx`, `components/ExpensesClient.tsx`, `components/ExpenseForm.tsx`, `components/ExpenseList.tsx`)
- [x] Integer-cent money formatting, totals, parsing, and date helpers (`lib/money.ts`, `lib/types.ts`)
- [x] Modal `Escape` key closing, `<Suspense>` loading placeholders, and database setup notice banner (`components/Modal.tsx`, `components/PageLoading.tsx`, `components/SetupNotice.tsx`)

### Supabase Database & Auth Integration
- [x] Installed `@supabase/supabase-js` and `@supabase/ssr` (`package.json`, `package-lock.json`)
- [x] Added Supabase env helper, browser client, and server client (`lib/supabase/env.ts`, `lib/supabase/client.ts`, `lib/supabase/server.ts`)
- [x] Added Next.js 16 `proxy.ts` to refresh auth sessions (`getClaims()`) and protect routes
- [x] Built `/login` Sign in / Create account UI and email confirmation callback (`app/login/page.tsx`, `components/AuthForm.tsx`, `app/auth/callback/route.ts`)
- [x] Moved reads to Server Components (`lib/money-data.ts`) and writes to Server Actions (`app/actions.ts`), fixing the `$0.00` reload flash
- [x] Authored Postgres schema, composite indexes, and Row Level Security policies for `expense-tracker-wallets` and `expense-tracker-expenses` (`supabase/schema.sql`, `lib/supabase/tables.ts`)
- [x] Added `.env.local` (gitignored) and `.env.example`

### Verification, Docs & Git
- [x] Updated `README.md` with folder structure, Supabase setup, local run, and Vercel deploy instructions
- [x] Verified `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass with 0 errors
- [x] Pushed `main` to `https://github.com/RaymondTriNguyen/Expense-Tracker-App`
- [x] Running local dev server at `http://localhost:3000`

---

## Pending

### Supabase Dashboard & Live Verification (Required Next)
- [ ] Run `supabase/schema.sql` in Supabase **SQL Editor** to create `expense-tracker-wallets`, `expense-tracker-expenses`, indexes, and RLS policies
- [ ] Add `http://localhost:3000/**` to Supabase **Authentication -> URL Configuration -> Redirect URLs** (and optionally disable **Confirm email** under **Providers -> Email** for faster local testing)
- [ ] Test live Supabase flows on `http://localhost:3000`: sign up / sign in on `/login`, add deposits, add & delete expenses, refresh to confirm DB persistence, and sign out / sign back in

### Deployment
- [ ] Connect `RaymondTriNguyen/Expense-Tracker-App` to Vercel
- [ ] Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to Vercel **Environment Variables**
- [ ] Deploy to Vercel and add `https://<your-app>.vercel.app/**` to Supabase Redirect URLs

### Optional Polish & Future Improvements
- [ ] Commit `task.md` to GitHub
- [ ] Add deposit history list with edit/delete support on `/wallet`
- [ ] Replace `window.confirm` in `components/ExpenseList.tsx` with a custom `Modal` dialog and add focus trapping in `components/Modal.tsx`
- [ ] Add automated unit/E2E tests (e.g., for `lib/money.ts` and auth/CRUD flows)
- [ ] Remove unused starter SVGs in `public/` (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`)
