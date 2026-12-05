import { formatDisplayDate, formatMoney } from "@/lib/money";
import type { Transaction } from "@/lib/types";

type TransactionListProps = {
  transactions: Transaction[];
};

export function TransactionList({ transactions }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <p className="text-sm text-zinc-500">
        No transactions yet. Add money or log an expense.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-zinc-100">
      {transactions.map((item) => {
        const isIn = item.kind === "deposit";
        return (
          <li key={`${item.kind}-${item.id}`} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div>
              <p className="font-medium text-zinc-800">{item.label}</p>
              <p className="mt-0.5 text-sm text-zinc-500">
                {item.extra ? `${item.extra} · ` : ""}
                {formatDisplayDate(item.date)}
              </p>
            </div>
            <p className={`shrink-0 font-medium ${isIn ? "text-emerald-700" : "text-rose-700"}`}>
              {isIn ? "+" : "−"} {formatMoney(item.amount)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
