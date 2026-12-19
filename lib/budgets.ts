import { toCents } from "@/lib/money";
import type { CategoryBudget, Expense } from "@/lib/types";

export type BudgetStatus = {
  category: CategoryBudget["category"];
  budget: number;
  spent: number;
  progressPercent: number;
  approaching: boolean;
  reached: boolean;
  exceeded: boolean;
};

export function getBudgetStatuses(
  budgets: CategoryBudget[],
  expenses: Expense[],
  referenceDate: string,
): BudgetStatus[] {
  const month = referenceDate.slice(0, 7);

  return budgets.map((budget) => {
    const budgetCents = toCents(budget.amount);
    const spentCents = expenses.reduce((sum, expense) => {
      if (expense.category !== budget.category || !expense.date.startsWith(month)) {
        return sum;
      }
      return sum + toCents(expense.amount);
    }, 0);
    const exceeded = spentCents > budgetCents;
    const reached = spentCents === budgetCents;
    const approaching =
      !reached && !exceeded && spentCents * 100 >= budgetCents * 80;

    return {
      category: budget.category,
      budget: budget.amount,
      spent: spentCents / 100,
      progressPercent: Math.min(
        100,
        Math.floor((spentCents * 100) / budgetCents),
      ),
      approaching,
      reached,
      exceeded,
    };
  });
}
