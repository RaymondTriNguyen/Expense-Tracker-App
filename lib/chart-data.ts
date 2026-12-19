import { toCents } from "@/lib/money";
import type { Deposit, Expense } from "@/lib/types";

export type ExpenseDistributionItem = {
  category: string;
  amount: number;
  cents: number;
};

export type BalanceHistoryPoint = {
  date: string;
  balance: number;
};

export function getExpenseDistribution(
  expenses: Expense[],
): ExpenseDistributionItem[] {
  const amounts = new Map<string, number>();

  for (const expense of expenses) {
    const category = expense.category.trim() || "Uncategorized";
    amounts.set(
      category,
      (amounts.get(category) ?? 0) + toCents(expense.amount),
    );
  }

  return [...amounts.entries()]
    .map(([category, cents]) => ({
      category,
      amount: cents / 100,
      cents,
    }))
    .sort((a, b) => b.cents - a.cents || a.category.localeCompare(b.category));
}

export function getBalanceHistory(
  deposits: Deposit[],
  expenses: Expense[],
): BalanceHistoryPoint[] {
  const changes = new Map<string, number>();

  for (const deposit of deposits) {
    const date = localDate(deposit.createdAt);
    changes.set(date, (changes.get(date) ?? 0) + toCents(deposit.amount));
  }

  for (const expense of expenses) {
    const date = expense.date.slice(0, 10);
    changes.set(date, (changes.get(date) ?? 0) - toCents(expense.amount));
  }

  const dates = [...changes.keys()].sort();
  if (dates.length === 0) {
    return [];
  }

  let balanceCents = 0;
  const history: BalanceHistoryPoint[] = [
    { date: shiftDate(dates[0], -1), balance: 0 },
  ];

  for (const date of dates) {
    balanceCents += changes.get(date) ?? 0;
    history.push({ date, balance: balanceCents / 100 });
  }

  return history;
}

function localDate(value: string): string {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftDate(value: string, days: number): string {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
