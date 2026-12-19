import { Card } from "@/components/Card";
import { formatDisplayDate, formatMoney } from "@/lib/money";
import { getBalanceHistory } from "@/lib/chart-data";
import type { Deposit, Expense } from "@/lib/types";

const CHART = {
  left: 76,
  right: 780,
  top: 18,
  bottom: 214,
};

export function BalanceLineChart({
  deposits,
  expenses,
}: {
  deposits: Deposit[];
  expenses: Expense[];
}) {
  const points = getBalanceHistory(deposits, expenses);

  if (points.length === 0) {
    return (
      <Card>
        <h2 className="text-sm font-medium text-zinc-500">
          Balance over time
        </h2>
        <p className="py-8 text-center text-sm text-zinc-500">
          Your balance history will appear here after you add transactions.
        </p>
      </Card>
    );
  }

  const balances = points.map((point) => point.balance);
  const rawMinimum = Math.min(...balances);
  const rawMaximum = Math.max(...balances);
  const padding =
    rawMinimum === rawMaximum ? Math.max(Math.abs(rawMinimum) * 0.1, 1) : 0;
  const minimum = rawMinimum - padding;
  const maximum = rawMaximum + padding;
  const range = maximum - minimum;
  const firstTime = Date.parse(`${points[0].date}T00:00:00.000Z`);
  const lastTime = Date.parse(
    `${points[points.length - 1].date}T00:00:00.000Z`,
  );
  const timeRange = lastTime - firstTime || 1;
  const x = (date: string) =>
    CHART.left +
    ((Date.parse(`${date}T00:00:00.000Z`) - firstTime) / timeRange) *
      (CHART.right - CHART.left);
  const y = (balance: number) =>
    CHART.bottom -
    ((balance - minimum) / range) * (CHART.bottom - CHART.top);
  const line = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${x(point.date).toFixed(2)} ${y(point.balance).toFixed(2)}`,
    )
    .join(" ");

  return (
    <Card>
      <h2 className="text-sm font-medium text-zinc-500">Balance over time</h2>
      <p className="mb-4 mt-1 text-xs text-zinc-400">
        Based on transaction dates
      </p>

      <svg
        viewBox="0 0 800 260"
        role="img"
        aria-label={`Balance history from ${formatDisplayDate(points[0].date)} to ${formatDisplayDate(points[points.length - 1].date)}`}
        className="h-auto w-full overflow-visible"
      >
        {[0, 1, 2, 3, 4].map((tick) => {
          const value = maximum - (range * tick) / 4;
          const position = CHART.top + ((CHART.bottom - CHART.top) * tick) / 4;
          return (
            <g key={tick}>
              <line
                x1={CHART.left}
                x2={CHART.right}
                y1={position}
                y2={position}
                stroke="#e4e4e7"
                strokeDasharray="3 5"
              />
              <text
                x={CHART.left - 10}
                y={position + 4}
                textAnchor="end"
                fill="#71717a"
                fontSize="12"
              >
                {formatMoney(value)}
              </text>
            </g>
          );
        })}
        <path
          d={line}
          fill="none"
          stroke="#2563eb"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        {points.map((point) => (
          <circle
            key={point.date}
            cx={x(point.date)}
            cy={y(point.balance)}
            r="4"
            fill="#2563eb"
            stroke="white"
            strokeWidth="2"
            aria-label={`${formatDisplayDate(point.date)}: ${formatMoney(point.balance)}`}
          />
        ))}
        <text
          x={CHART.left}
          y="244"
          textAnchor="start"
          fill="#71717a"
          fontSize="12"
        >
          {formatDisplayDate(points[0].date)}
        </text>
        <text
          x={CHART.right}
          y="244"
          textAnchor="end"
          fill="#71717a"
          fontSize="12"
        >
          {formatDisplayDate(points[points.length - 1].date)}
        </text>
      </svg>
    </Card>
  );
}
