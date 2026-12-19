import { formatMoney } from "@/lib/money";
import type { BudgetStatus } from "@/lib/budgets";

export function BudgetProgress({ status }: { status: BudgetStatus }) {
  const barColor = status.exceeded
    ? "bg-rose-500"
    : status.approaching || status.reached
      ? "bg-amber-500"
      : "bg-emerald-500";
  const message = status.exceeded
    ? `Over budget by ${formatMoney(status.spent - status.budget)} this month.`
    : status.reached
    ? "Budget reached for this month."
    : status.approaching
      ? `Warning: ${status.progressPercent}% of this month's budget used.`
      : `${formatMoney(status.budget - status.spent)} remaining this month.`;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-zinc-700">{status.category}</span>
        <span className="text-zinc-600">
          {formatMoney(status.spent)} of {formatMoney(status.budget)}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`${status.category} monthly budget`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={status.progressPercent}
        className="h-2 overflow-hidden rounded-full bg-zinc-100"
      >
        <div
          className={`h-full rounded-full transition-[width] ${barColor}`}
          style={{ width: `${status.progressPercent}%` }}
        />
      </div>
      <p
        role={
          status.approaching || status.reached || status.exceeded
            ? "status"
            : undefined
        }
        className={`text-xs ${
          status.exceeded
            ? "font-medium text-rose-700"
            : status.approaching || status.reached
              ? "font-medium text-amber-700"
              : "text-zinc-500"
        }`}
      >
        {message}
      </p>
    </div>
  );
}
