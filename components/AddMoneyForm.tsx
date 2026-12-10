"use client";

import { FormEvent, useState } from "react";
import { AlertBanner, fieldInputClass } from "@/components/AlertBanner";
import { parseAmount } from "@/lib/money";

type AddMoneyFormProps = {
  onAdd: (amount: number, note: string) => Promise<{ error: string | null }>;
  onCancel: () => void;
};

export function AddMoneyForm({ onAdd, onCancel }: AddMoneyFormProps) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [amountError, setAmountError] = useState("");
  const [serverError, setServerError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");

    const parsed = parseAmount(amount);
    if (parsed === null) {
      setAmountError("Enter an amount greater than $0.00.");
      return;
    }

    setAmountError("");
    setPending(true);
    const result = await onAdd(parsed, note);
    setPending(false);

    if (result.error) {
      setServerError(result.error);
      return;
    }

    setAmount("");
    setNote("");
  }

  const bannerMessages = [
    ...(amountError ? [amountError] : []),
    ...(serverError ? [serverError] : []),
  ];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <AlertBanner
        title={serverError ? "Could not add money" : undefined}
        messages={bannerMessages}
      />

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-zinc-600">Amount</span>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value);
            if (amountError) setAmountError("");
            if (serverError) setServerError("");
          }}
          placeholder="20.00"
          disabled={pending}
          aria-invalid={Boolean(amountError)}
          className={fieldInputClass(Boolean(amountError))}
        />
        {amountError ? (
          <span className="mt-1 block text-xs font-medium text-rose-700">
            {amountError}
          </span>
        ) : null}
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-zinc-600">Note (optional)</span>
        <input
          type="text"
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
            if (serverError) setServerError("");
          }}
          placeholder="Allowance, birthday money..."
          disabled={pending}
          className={fieldInputClass(false)}
        />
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
          {pending ? "Adding..." : "Add"}
        </button>
      </div>
    </form>
  );
}
