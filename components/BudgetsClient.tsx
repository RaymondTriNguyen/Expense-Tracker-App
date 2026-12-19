"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  addCustomCategoryBudgetAction,
  removeCategoryBudgetAction,
  setCategoryBudgetAction,
} from "@/app/actions";
import { BudgetProgress } from "@/components/BudgetProgress";
import { Card } from "@/components/Card";
import { SetupNotice } from "@/components/SetupNotice";
import { getBudgetStatuses } from "@/lib/budgets";
import { formatMoney, parseAmount } from "@/lib/money";
import {
  BUDGET_CATEGORIES,
  type CategoryBudget,
  type Expense,
} from "@/lib/types";

type BudgetsClientProps = {
  budgets: CategoryBudget[];
  expenses: Expense[];
  setupError: string | null;
  referenceDate: string;
};

function CategoryBudgetForm({
  category,
  budget,
  status,
  disabled,
}: {
  category: string;
  budget: CategoryBudget | undefined;
  status: ReturnType<typeof getBudgetStatuses>[number] | undefined;
  disabled: boolean;
}) {
  const router = useRouter();
  const [amount, setAmount] = useState(budget ? budget.amount.toFixed(2) : "");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    const parsedAmount = parseAmount(amount);
    if (parsedAmount === null) {
      setError("Enter a budget greater than $0.00.");
      return;
    }

    setPending(true);
    const result = await setCategoryBudgetAction({
      category,
      amount: parsedAmount,
    });
    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setMessage("Budget saved.");
    router.refresh();
  }

  async function handleRemove() {
    setError("");
    setMessage("");
    setPending(true);
    const result = await removeCategoryBudgetAction(category);
    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setAmount("");
    setMessage("Budget removed.");
    router.refresh();
  }

  return (
    <div className="space-y-4 border-b border-zinc-100 py-5 last:border-0 last:pb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-medium text-zinc-800">{category}</h2>
        {budget ? (
          <span className="text-xs text-zinc-500">
            Monthly limit: {formatMoney(budget.amount)}
          </span>
        ) : (
          <span className="text-xs text-zinc-500">No budget set</span>
        )}
      </div>

      {status ? <BudgetProgress status={status} /> : null}

      <form onSubmit={handleSave} className="flex flex-wrap items-end gap-2">
        <label className="min-w-40 flex-1">
          <span className="mb-1 block text-xs font-medium text-zinc-500">
            Monthly budget
          </span>
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-sm text-zinc-400">
              $
            </span>
            <input
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                setError("");
                setMessage("");
              }}
              placeholder="50.00"
              disabled={pending || disabled}
              aria-label={`${category} monthly budget`}
              aria-invalid={Boolean(error)}
              className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-7 pr-3 text-sm text-zinc-800 outline-none focus:border-zinc-400 disabled:opacity-60"
            />
          </div>
        </label>
        <button
          type="submit"
          disabled={pending || disabled}
          className="rounded-xl bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60"
        >
          {pending ? "Saving..." : budget ? "Update" : "Set budget"}
        </button>
        {budget ? (
          <button
            type="button"
            onClick={handleRemove}
            disabled={pending || disabled}
            className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50 disabled:opacity-60"
          >
            Remove
          </button>
        ) : null}
      </form>

      {error ? (
        <p role="alert" className="text-sm font-medium text-rose-700">
          {error}
        </p>
      ) : null}
      {message ? (
        <p role="status" className="text-sm text-emerald-700">
          {message}
        </p>
      ) : null}
    </div>
  );
}

function AddCustomBudgetForm({ disabled }: { disabled: boolean }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const parsedAmount = parseAmount(amount);
    if (parsedAmount === null) {
      setError("Enter a budget greater than $0.00.");
      return;
    }

    setPending(true);
    const result = await addCustomCategoryBudgetAction({
      name,
      amount: parsedAmount,
    });
    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setName("");
    setAmount("");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <h2 className="font-medium text-zinc-800">Add a custom budget</h2>
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-40 flex-1">
          <span className="mb-1 block text-xs font-medium text-zinc-500">
            Budget name
          </span>
          <input
            type="text"
            maxLength={40}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            placeholder="Pet care"
            disabled={pending || disabled}
            className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 outline-none focus:border-zinc-400 disabled:opacity-60"
          />
        </label>
        <label className="min-w-36 flex-1">
          <span className="mb-1 block text-xs font-medium text-zinc-500">
            Monthly limit
          </span>
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-sm text-zinc-400">
              $
            </span>
            <input
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                setError("");
              }}
              placeholder="50.00"
              disabled={pending || disabled}
              aria-label="Custom monthly budget limit"
              className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-7 pr-3 text-sm text-zinc-800 outline-none focus:border-zinc-400 disabled:opacity-60"
            />
          </div>
        </label>
        <button
          type="submit"
          disabled={pending || disabled || !name.trim()}
          className="rounded-xl bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60"
        >
          {pending ? "Adding..." : "Add budget"}
        </button>
      </div>
      {error ? (
        <p role="alert" className="text-sm font-medium text-rose-700">
          {error}
        </p>
      ) : null}
    </form>
  );
}

export function BudgetsClient({
  budgets,
  expenses,
  setupError,
  referenceDate,
}: BudgetsClientProps) {
  const statuses = getBudgetStatuses(budgets, expenses, referenceDate);
  const statusByCategory = new Map(
    statuses.map((status) => [status.category, status]),
  );
  const budgetByCategory = new Map(
    budgets.map((budget) => [budget.category, budget]),
  );
  const customBudgets = budgets.filter(
    (budget) => !BUDGET_CATEGORIES.some((item) => item === budget.category),
  );

  return (
    <div className="space-y-5">
      {setupError ? <SetupNotice message={setupError} /> : null}

      <div>
        <h1 className="text-xl font-semibold text-zinc-800">Monthly budgets</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Set a spending limit for each category. You&apos;ll be warned at 80%
          and when you go over. Add custom categories for expenses like pet care
          or hobbies.
        </p>
      </div>

      <Card>
        {BUDGET_CATEGORIES.map((category) => (
          <CategoryBudgetForm
            key={category}
            category={category}
            budget={budgetByCategory.get(category)}
            status={statusByCategory.get(category)}
            disabled={Boolean(setupError)}
          />
        ))}
        {customBudgets.map((budget) => (
          <CategoryBudgetForm
            key={budget.category}
            category={budget.category}
            budget={budget}
            status={statusByCategory.get(budget.category)}
            disabled={Boolean(setupError)}
          />
        ))}
      </Card>

      <Card>
        <AddCustomBudgetForm disabled={Boolean(setupError)} />
      </Card>
    </div>
  );
}
