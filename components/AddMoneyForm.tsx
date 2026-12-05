"use client";

import { FormEvent, useState } from "react";
import { parseAmount } from "@/lib/money";

type AddMoneyFormProps = {
  onAdd: (amount: number, note: string) => Promise<{ error: string | null }>;
  onCancel: () => void;
};

export function AddMoneyForm({ onAdd, onCancel }: AddMoneyFormProps) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseAmount(amount);
    if (parsed === null) {
      setError("Enter an amount greater than 0.");
      return;
    }

    setError("");
    setPending(true);
    const result = await onAdd(parsed, note);
    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setAmount("");
    setNote("");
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
          placeholder="20.00"
          disabled={pending}
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-zinc-800 outline-none focus:border-zinc-400 disabled:opacity-60"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-zinc-600">Note (optional)</span>
        <input
          type="text"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Allowance, birthday money..."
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
          {pending ? "Adding..." : "Add"}
        </button>
      </div>
    </form>
  );
}
