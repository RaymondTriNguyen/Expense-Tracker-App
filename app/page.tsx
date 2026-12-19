import { Suspense } from "react";
import { connection } from "next/server";
import { BalanceLineChart } from "@/components/BalanceLineChart";
import { Card } from "@/components/Card";
import { BudgetOverview } from "@/components/BudgetOverview";
import { ExpensePieChart } from "@/components/ExpensePieChart";
import { PageLoading } from "@/components/PageLoading";
import { SetupNotice } from "@/components/SetupNotice";
import { Stat } from "@/components/Stat";
import { TransactionList } from "@/components/TransactionList";
import { getMoneyData } from "@/lib/money-data";
import { formatMoney, todayLocal } from "@/lib/money";

async function DashboardView() {
  await connection();
  const {
    balance,
    totalAdded,
    totalSpent,
    recentTransactions,
    deposits,
    budgets,
    expenses,
    setupError,
  } =
    await getMoneyData();
  const referenceDate = todayLocal();

  return (
    <div className="space-y-5">
      {setupError ? <SetupNotice message={setupError} /> : null}

      <Card>
        <Stat
          label="Wallet balance"
          value={formatMoney(balance)}
          tone={balance < 0 ? "out" : "default"}
          size="lg"
        />
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <Stat label="Total added" value={formatMoney(totalAdded)} tone="in" />
        </Card>
        <Card>
          <Stat label="Total spent" value={formatMoney(totalSpent)} tone="out" />
        </Card>
      </div>

      <ExpensePieChart expenses={expenses} />
      <BalanceLineChart deposits={deposits} expenses={expenses} />

      <BudgetOverview
        budgets={budgets}
        expenses={expenses}
        referenceDate={referenceDate}
      />

      <Card>
        <h2 className="mb-4 text-sm font-medium text-zinc-500">Recent transactions</h2>
        <TransactionList transactions={recentTransactions} />
      </Card>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading dashboard..." />}>
      <DashboardView />
    </Suspense>
  );
}
