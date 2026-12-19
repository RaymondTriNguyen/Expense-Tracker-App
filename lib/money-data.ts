import { redirect } from "next/navigation";
import { getRecentTransactions, toCents } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import { TABLES } from "@/lib/supabase/tables";
import type {
  CategoryBudget,
  Deposit,
  Expense,
  Transaction,
} from "@/lib/types";

export type MoneyDataResult = {
  userEmail: string;
  deposits: Deposit[];
  expenses: Expense[];
  budgets: CategoryBudget[];
  totalAdded: number;
  totalSpent: number;
  balance: number;
  recentTransactions: Transaction[];
  setupError: string | null;
};

type DepositRow = {
  id: string;
  amount: number | string;
  note: string;
  created_at: string;
};

type ExpenseRow = {
  id: string;
  amount: number | string;
  place: string;
  category: string;
  date: string;
  created_at: string;
};

type BudgetRow = {
  category: string;
  amount: number | string;
};

function formatDatabaseError(message: string, code?: string): string {
  if (
    code === "42P01" ||
    code === "PGRST205" ||
    message.includes("schema cache") ||
    message.includes("does not exist")
  ) {
    return "Database tables are not set up yet. Run supabase/schema.sql in your Supabase SQL Editor, then refresh.";
  }
  return message;
}

export async function getMoneyData(): Promise<MoneyDataResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const [depositsRes, expensesRes, budgetsRes] = await Promise.all([
    supabase
      .from(TABLES.wallets)
      .select("id, amount, note, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from(TABLES.expenses)
      .select("id, amount, place, category, date, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from(TABLES.budgets)
      .select("category, amount")
      .order("category", { ascending: true }),
  ]);

  const queryError =
    depositsRes.error ?? expensesRes.error ?? budgetsRes.error;
  if (queryError) {
    return {
      userEmail: user.email ?? "",
      deposits: [],
      expenses: [],
      budgets: [],
      totalAdded: 0,
      totalSpent: 0,
      balance: 0,
      recentTransactions: [],
      setupError: formatDatabaseError(queryError.message, queryError.code),
    };
  }

  const deposits: Deposit[] = ((depositsRes.data ?? []) as DepositRow[]).map(
    (row) => ({
      id: row.id,
      amount: Number(row.amount),
      note: row.note ?? "",
      createdAt: row.created_at,
    }),
  );

  const expenses: Expense[] = ((expensesRes.data ?? []) as ExpenseRow[]).map(
    (row) => ({
      id: row.id,
      amount: Number(row.amount),
      place: row.place,
      category: row.category,
      date: row.date,
      createdAt: row.created_at,
    }),
  );

  const budgets: CategoryBudget[] = (
    (budgetsRes.data ?? []) as BudgetRow[]
  ).map((row) => ({
    category: row.category,
    amount: Number(row.amount),
  }));

  const totalAddedCents = deposits.reduce(
    (sum, item) => sum + toCents(item.amount),
    0,
  );
  const totalSpentCents = expenses.reduce(
    (sum, item) => sum + toCents(item.amount),
    0,
  );

  return {
    userEmail: user.email ?? "",
    deposits,
    expenses,
    budgets,
    totalAdded: totalAddedCents / 100,
    totalSpent: totalSpentCents / 100,
    balance: (totalAddedCents - totalSpentCents) / 100,
    recentTransactions: getRecentTransactions(deposits, expenses, 5),
    setupError: null,
  };
}
