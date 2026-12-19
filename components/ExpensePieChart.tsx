import { Card } from "@/components/Card";
import { formatMoney } from "@/lib/money";
import {
  getExpenseDistribution,
  type ExpenseDistributionItem,
} from "@/lib/chart-data";
import type { Expense } from "@/lib/types";

const COLORS = [
  "#f97316",
  "#3b82f6",
  "#8b5cf6",
  "#10b981",
  "#ec4899",
  "#eab308",
  "#06b6d4",
  "#f43f5e",
];

function colorFor(index: number): string {
  if (index < COLORS.length) {
    return COLORS[index];
  }
  return `hsl(${(index * 137.508) % 360} 62% 48%)`;
}

function sectorPath(start: number, end: number): string {
  const center = 110;
  const radius = 100;
  const startX = center + radius * Math.cos(start);
  const startY = center + radius * Math.sin(start);
  const endX = center + radius * Math.cos(end);
  const endY = center + radius * Math.sin(end);
  const largeArc = end - start > Math.PI ? 1 : 0;

  return `M ${center} ${center} L ${startX} ${startY} A ${radius} ${radius} 0 ${largeArc} 1 ${endX} ${endY} Z`;
}

export function ExpensePieChart({ expenses }: { expenses: Expense[] }) {
  const distribution = getExpenseDistribution(expenses);
  const totalCents = distribution.reduce((sum, item) => sum + item.cents, 0);

  const slices = distribution.reduce<
    (ExpenseDistributionItem & {
      color: string;
      percent: number;
      path: string;
      endAngle: number;
    })[]
  >((result, item, index) => {
    const start = result[index - 1]?.endAngle ?? -Math.PI / 2;
    const end = start + (item.cents / totalCents) * Math.PI * 2;
    return [
      ...result,
      {
        ...item,
        color: colorFor(index),
        percent: (item.cents / totalCents) * 100,
        path: sectorPath(start, end),
        endAngle: end,
      },
    ];
  }, []);

  return (
    <Card>
      <h2 className="text-sm font-medium text-zinc-500">
        Expense distribution
      </h2>
      <p className="mb-4 mt-1 text-xs text-zinc-400">All recorded expenses</p>

      {totalCents > 0 ? (
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <svg
            viewBox="0 0 220 220"
            role="img"
            aria-label={`Expense distribution totaling ${formatMoney(totalCents / 100)}`}
            className="h-52 w-52 shrink-0"
          >
            {slices.length === 1 ? (
              <circle
                cx="110"
                cy="110"
                r="100"
                fill={slices[0].color}
              />
            ) : (
              slices.map((slice) => (
                <path
                  key={slice.category}
                  d={slice.path}
                  fill={slice.color}
                  stroke="white"
                  strokeWidth="1.5"
                  aria-label={`${slice.category}: ${formatMoney(slice.amount)} (${slice.percent.toFixed(1)}%)`}
                />
              ))
            )}
          </svg>

          <ul className="max-h-52 w-full space-y-2 overflow-y-auto">
            {slices.map((slice) => (
              <li
                key={slice.category}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="flex min-w-0 items-center gap-2 text-zinc-600">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="truncate">{slice.category}</span>
                  <span className="shrink-0 text-xs text-zinc-400">
                    {slice.percent.toFixed(1)}%
                  </span>
                </span>
                <span className="shrink-0 font-medium text-zinc-700">
                  {formatMoney(slice.amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-zinc-500">
          Your expense distribution will appear here after you add expenses.
        </p>
      )}
    </Card>
  );
}
