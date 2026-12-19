"use client";

import { FormEvent, useState } from "react";
import { AlertBanner, fieldInputClass } from "@/components/AlertBanner";
import { CATEGORIES } from "@/lib/types";
import {
  formatMoney,
  getExpenseBalanceError,
  parseAmount,
  todayLocal,
} from "@/lib/money";

type ExpenseFormProps = {
  balance: number;
  customCategories: string[];
  onAdd: (input: {
    amount: number;
    place: string;
    category: string;
    date: string;
  }) => Promise<{ error: string | null }>;
  onCancel: () => void;
};

type FieldErrors = {
  amount?: string;
  place?: string;
  date?: string;
};

export function ExpenseForm({
  balance,
  customCategories,
  onAdd,
  onCancel,
}: ExpenseFormProps) {
  const [amount, setAmount] = useState("");
  const [place, setPlace] = useState("");
  const [category, setCategory] = useState<string>("Food");
  const [date, setDate] = useState(todayLocal);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");

    const nextErrors: FieldErrors = {};
    const parsed = parseAmount(amount);

    if (parsed === null) {
      nextErrors.amount = "Enter an amount greater than $0.00.";
    } else {
      const balanceError = getExpenseBalanceError(parsed, balance);
      if (balanceError) {
        nextErrors.amount = balanceError;
      }
    }

    if (!place.trim()) {
      nextErrors.place = "Enter where you spent it.";
    }

    if (!date) {
      nextErrors.date = "Choose a date.";
    }

    if (
      nextErrors.amount ||
      nextErrors.place ||
      nextErrors.date ||
      parsed === null
    ) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setPending(true);
    const result = await onAdd({
      amount: parsed,
      place,
      category,
      date,
    });
    setPending(false);

    if (result.error) {
      setServerError(result.error);
      return;
    }

    setAmount("");
    setPlace("");
    setCategory("Food");
    setDate(todayLocal());
  }

  const bannerMessages = [
    ...(fieldErrors.amount ? [fieldErrors.amount] : []),
    ...(fieldErrors.place ? [fieldErrors.place] : []),
    ...(fieldErrors.date ? [fieldErrors.date] : []),
    ...(serverError ? [serverError] : []),
  ];

  const hasEmptyBalance = balance <= 0;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {bannerMessages.length > 0 ? (
        <AlertBanner
          title={
            serverError &&
            !fieldErrors.amount &&
            !fieldErrors.place &&
            !fieldErrors.date
              ? "Could not save expense"
              : undefined
          }
          messages={bannerMessages}
        />
      ) : hasEmptyBalance ? (
        <AlertBanner
          tone="warning"
          title="No available wallet balance"
          messages={[
            `Your wallet balance is ${formatMoney(balance)}. Add money in Wallet before logging an expense.`,
          ]}
        />
      ) : null}

      <label className="block">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-zinc-600">Amount</span>
          <span
            className={`text-xs font-medium ${
              hasEmptyBalance ? "text-rose-700" : "text-zinc-500"
            }`}
          >
            Available: {formatMoney(balance)}
          </span>
        </div>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          max={balance > 0 ? balance.toFixed(2) : "0"}
          step="0.01"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value);
            if (fieldErrors.amount) {
              setFieldErrors((prev) => ({ ...prev, amount: undefined }));
            }
            if (serverError) setServerError("");
          }}
          placeholder="12.50"
          disabled={pending}
          aria-invalid={Boolean(fieldErrors.amount)}
          className={fieldInputClass(Boolean(fieldErrors.amount))}
        />
        {fieldErrors.amount ? (
          <span className="mt-1 block text-xs font-medium text-rose-700">
            {fieldErrors.amount}
          </span>
        ) : null}
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-zinc-600">
          Where you spent it
        </span>
        <input
          type="text"
          value={place}
          onChange={(event) => {
            setPlace(event.target.value);
            if (fieldErrors.place) {
              setFieldErrors((prev) => ({ ...prev, place: undefined }));
            }
            if (serverError) setServerError("");
          }}
          placeholder="Cafe, Target..."
          disabled={pending}
          aria-invalid={Boolean(fieldErrors.place)}
          className={fieldInputClass(Boolean(fieldErrors.place))}
        />
        {fieldErrors.place ? (
          <span className="mt-1 block text-xs font-medium text-rose-700">
            {fieldErrors.place}
          </span>
        ) : null}
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-zinc-600">
          Category
        </span>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          disabled={pending}
          className={fieldInputClass(false)}
        >
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
          {customCategories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-zinc-600">
          Date
        </span>
        <input
          type="date"
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            if (fieldErrors.date) {
              setFieldErrors((prev) => ({ ...prev, date: undefined }));
            }
            if (serverError) setServerError("");
          }}
          disabled={pending}
          aria-invalid={Boolean(fieldErrors.date)}
          className={fieldInputClass(Boolean(fieldErrors.date))}
        />
        {fieldErrors.date ? (
          <span className="mt-1 block text-xs font-medium text-rose-700">
            {fieldErrors.date}
          </span>
        ) : null}
      </label>

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="flex-1 rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={pending}
          className="flex-1 rounded-xl bg-zinc-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60"
        >
          {pending ? "Saving..." : "Save expense"}
        </button>
      </div>
    </form>
  );
}
