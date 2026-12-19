# Money Tracker

A simple practice app for tracking money you add and spend. It uses **Next.js (App Router)**, **Tailwind CSS**, and **Supabase** (Postgres + Email/Password Auth + Row Level Security).

## Folder structure

```
ExpenseTrackerApp/
  proxy.ts                    # Refreshes Supabase auth cookies and protects routes
  supabase/
    schema.sql                # Tables, indexes, and RLS policies for Supabase SQL Editor
  app/
    layout.tsx                # Shared page shell (font, navbar, width)
    page.tsx                  # Dashboard (/)
    wallet/page.tsx           # Wallet (/wallet)
    expenses/page.tsx         # Expenses (/expenses)
    budgets/page.tsx          # Monthly category budgets (/budgets)
    login/page.tsx            # Sign in / Create account (/login)
    auth/callback/route.ts    # Email confirmation callback handler
    actions.ts                # Server Actions for deposits, expenses, sign out
    globals.css               # Tailwind and background colors
  components/
    Navbar.tsx                # Navigation links and Sign out button
    AuthForm.tsx              # Sign in and Create account form
    WalletClient.tsx          # Interactive Wallet UI and Add Money modal
    ExpensesClient.tsx        # Interactive Expenses UI and New Expense modal
    Card.tsx                  # Rounded white card
    Stat.tsx                  # Label + money number
    Modal.tsx                 # Overlay used by the two forms
    AddMoneyForm.tsx          # Amount + optional note
    ExpenseForm.tsx           # Amount, place, category, date
    ExpenseList.tsx           # All expenses with delete
    BudgetsClient.tsx         # Set monthly budgets and monitor category spending
    BudgetOverview.tsx        # Dashboard budget warnings and progress
    ExpensePieChart.tsx       # Expense distribution by category
    BalanceLineChart.tsx      # Balance history over time
    TransactionList.tsx       # Last 5 transactions on the dashboard
    PageLoading.tsx           # Suspense loading placeholder
    SetupNotice.tsx           # Shown if database tables are not created yet
  lib/
    types.ts                  # Deposit, expense, and category types
    money.ts                  # Format dollars, cents math, recent list
    budgets.ts                # Monthly category budget status calculations
    chart-data.ts             # Expense distribution and balance history data
    money-data.ts             # Server-side Supabase queries and totals
    supabase/
      env.ts                  # Environment variable validation
      client.ts               # Browser Supabase client
      server.ts               # Server Supabase client
```

## Run the app on your computer

1. Install [Node.js LTS](https://nodejs.org/) if you do not have it.
2. Create a Supabase project and run the SQL in `supabase/schema.sql` inside your Supabase **SQL Editor**. If your project is already set up, run the updated script again to add the budgets table and its access policies.
3. Copy `.env.example` to `.env.local` and fill in your Supabase **Project URL** and **Publishable Key**:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

4. In Supabase **Authentication → URL Configuration**, add `http://localhost:3000/**` to your Redirect URLs.
5. Install packages and start the development server:

   ```bash
   npm install
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser and create an account on `/login`.

Monthly budgets can be set for built-in or custom expense categories on `/budgets`. Custom categories become available on the expense form. The dashboard warns when monthly spending reaches 80% of a category budget and when it exceeds the budget.

## Deploy to Vercel

1. Push this repository to GitHub (`.env.local` is gitignored).
2. Import the repository on [vercel.com](https://vercel.com).
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Click **Deploy**, then add your Vercel URL (`https://your-app.vercel.app/**`) to Supabase **Authentication → URL Configuration → Redirect URLs**.
