"use client";

import { FormEvent, useState } from "react";
import { CATEGORIES, type Category } from "@/lib/types";
import { parseAmount, todayLocal } from "@/lib/money";

type ExpenseFormProps = {
  onAdd: (input: {
    amount: number;
    place: string;
    category: Category;
    date: string;
  }) => Promise<{ error: string | null }>;
  onCancel: () => void;
};

export function ExpenseForm({ onAdd, onCancel }: ExpenseFormProps) {
  const [amount, setAmount] = useState("");
  const [place, setPlace] = useState("");
  const [category, setCategory] = useState<Category>("Food");
  const [date, setDate] = useState(todayLocal);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseAmount(amount);
    if (parsed === null) {
      setError("Enter an amount greater than 0.");
      return;
    }
    if (!place.trim()) {
      setError("Enter where you spent it.");
      return;
    }
    if (!date) {
      setError("Choose a date.");
      return;
    }

    setError("");
    setPending(true);
    const result = await onAdd({
      amount: parsed,
      place,
      category,
      date,
    });
    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setAmount("");
    setPlace("");
    setCategory("Food");
    setDate(todayLocal());
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-zinc-600">Amount</span>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="12.50"
          disabled={pending}
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-zinc-800 outline-none focus:border-zinc-400 disabled:opacity-60"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-zinc-600">Where you spent it</span>
        <input
          type="text"
          value={place}
          onChange={(event) => setPlace(event.target.value)}
          placeholder="Cafe, Target..."
          disabled={pending}
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-zinc-800 outline-none focus:border-zinc-400 disabled:opacity-60"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-zinc-600">Category</span>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as Category)}
          disabled={pending}
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-zinc-800 outline-none focus:border-zinc-400 disabled:opacity-60"
        >
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-zinc-600">Date</span>
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          disabled={pending}
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-zinc-800 outline-none focus:border-zinc-400 disabled:opacity-60"
        />
      </label>
      {error ? (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      ) : null}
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
