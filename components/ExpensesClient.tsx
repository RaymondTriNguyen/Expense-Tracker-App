"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addExpenseAction, deleteExpenseAction } from "@/app/actions";
import { Card } from "@/components/Card";
import { ExpenseForm } from "@/components/ExpenseForm";
import { ExpenseList } from "@/components/ExpenseList";
import { Modal } from "@/components/Modal";
import { SetupNotice } from "@/components/SetupNotice";
import {
  CATEGORIES,
  type CategoryBudget,
  type Expense,
} from "@/lib/types";

type ExpensesClientProps = {
  expenses: Expense[];
  budgets: CategoryBudget[];
  balance: number;
  setupError: string | null;
};

export function ExpensesClient({
  expenses,
  budgets,
  balance,
  setupError,
}: ExpensesClientProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const customCategories = budgets
    .map((budget) => budget.category)
    .filter((category) => !CATEGORIES.some((item) => item === category));

  return (
    <div className="space-y-5">
      {setupError ? <SetupNotice message={setupError} /> : null}

      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-zinc-800">Expenses</h1>
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={Boolean(setupError)}
          className="rounded-xl bg-zinc-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
        >
          New Expense
        </button>
      </div>

      <Card>
        <ExpenseList
          expenses={expenses}
          onDelete={async (id) => {
            const result = await deleteExpenseAction(id);
            if (!result.error) {
              router.refresh();
            }
            return result;
          }}
        />
      </Card>

      <Modal title="New expense" open={open} onClose={() => setOpen(false)}>
        <ExpenseForm
          balance={balance}
          customCategories={customCategories}
          onCancel={() => setOpen(false)}
          onAdd={async (input) => {
            const result = await addExpenseAction(input);
            if (!result.error) {
              setOpen(false);
              router.refresh();
            }
            return result;
          }}
        />
      </Modal>
    </div>
  );
}
