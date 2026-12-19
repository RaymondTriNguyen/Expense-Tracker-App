import Link from "next/link";
import { Card } from "@/components/Card";
import { BudgetProgress } from "@/components/BudgetProgress";
import { getBudgetStatuses } from "@/lib/budgets";
import type { CategoryBudget, Expense } from "@/lib/types";

type BudgetOverviewProps = {
  budgets: CategoryBudget[];
  expenses: Expense[];
  referenceDate: string;
};

export function BudgetOverview({
  budgets,
  expenses,
  referenceDate,
}: BudgetOverviewProps) {
  const statuses = getBudgetStatuses(budgets, expenses, referenceDate);

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-zinc-500">Monthly budgets</h2>
        <Link
          href="/budgets"
          className="text-sm font-medium text-zinc-700 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-950"
        >
          Manage budgets
        </Link>
      </div>
      {statuses.length > 0 ? (
        <div className="space-y-5">
          {statuses.map((status) => (
            <BudgetProgress key={status.category} status={status} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-zinc-500">
          No monthly budgets yet. Set category limits to track your spending.
        </p>
      )}
    </Card>
  );
}
