import type { Deposit, Expense, Transaction } from "./types";

export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function formatMoney(amount: number): string {
  const cents = toCents(amount);
  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  return `${sign}$${(absolute / 100).toFixed(2)}`;
}

export function sumAmounts(items: { amount: number }[]): number {
  const totalCents = items.reduce((sum, item) => sum + toCents(item.amount), 0);
  return totalCents / 100;
}

export function calculateBalanceCents(
  deposits: { amount: number }[],
  expenses: { amount: number }[],
): number {
  const totalAddedCents = deposits.reduce(
    (sum, item) => sum + toCents(item.amount),
    0,
  );
  const totalSpentCents = expenses.reduce(
    (sum, item) => sum + toCents(item.amount),
    0,
  );
  return totalAddedCents - totalSpentCents;
}

export function getExpenseBalanceError(
  amount: number,
  balance: number,
): string | null {
  const balanceCents = toCents(balance);
  if (toCents(amount) <= balanceCents) {
    return null;
  }
  if (balanceCents <= 0) {
    return `Your wallet balance is ${formatMoney(balance)}. Add money before logging an expense.`;
  }
  return `Amount cannot exceed your wallet balance (${formatMoney(balance)}).`;
}

export function todayLocal(): string {
  return toLocalDateString(new Date());
}

function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(value: string): string {
  const datePart = value.includes("T")
    ? toLocalDateString(new Date(value))
    : value.slice(0, 10);
  const [year, month, day] = datePart.split("-");
  if (!year || !month || !day) {
    return value;
  }
  return `${month}/${day}/${year}`;
}

export function getRecentTransactions(
  deposits: Deposit[],
  expenses: Expense[],
  limit = 5,
): Transaction[] {
  const depositRows: Transaction[] = deposits.map((deposit) => ({
    id: deposit.id,
    kind: "deposit",
    amount: deposit.amount,
    label: deposit.note || "Deposit",
    date: toLocalDateString(new Date(deposit.createdAt)),
    createdAt: deposit.createdAt,
  }));

  const expenseRows: Transaction[] = expenses.map((expense) => ({
    id: expense.id,
    kind: "expense",
    amount: expense.amount,
    label: expense.place,
    extra: expense.category,
    date: expense.date,
    createdAt: expense.createdAt,
  }));

  return [...depositRows, ...expenseRows]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export function parseAmount(value: string): number | null {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }
  return toCents(amount) / 100;
}
