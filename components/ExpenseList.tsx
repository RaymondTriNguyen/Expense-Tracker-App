"use client";

import { useState } from "react";
import { AlertBanner } from "@/components/AlertBanner";
import { formatDisplayDate, formatMoney } from "@/lib/money";
import type { Expense } from "@/lib/types";

type ExpenseListProps = {
  expenses: Expense[];
  onDelete: (id: string) => Promise<{ error: string | null }>;
};

export function ExpenseList({ expenses, onDelete }: ExpenseListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const newestFirst = [...expenses].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );

  if (newestFirst.length === 0) {
    return <p className="text-sm text-zinc-500">No expenses yet.</p>;
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm("Delete this expense?");
    if (!confirmed) {
      return;
    }

    setError("");
    setDeletingId(id);
    const result = await onDelete(id);
    setDeletingId(null);

    if (result.error) {
      setError(result.error);
    }
  }

  return (
    <div className="space-y-3">
      <AlertBanner
        title="Could not delete expense"
        messages={error ? [error] : []}
      />
      <ul className="divide-y divide-zinc-100">
        {newestFirst.map((expense) => {
          const isDeleting = deletingId === expense.id;
          return (
            <li
              key={expense.id}
              className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div>
                <p className="font-medium text-zinc-800">{expense.place}</p>
                <p className="mt-0.5 text-sm text-zinc-500">
                  {expense.category} · {formatDisplayDate(expense.date)}
                </p>
                <p className="mt-1 font-medium text-rose-700">
                  − {formatMoney(expense.amount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(expense.id)}
                disabled={isDeleting}
                aria-label={`Delete ${expense.place}`}
                className="rounded-lg px-2 py-1 text-sm text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
