import { Suspense } from "react";
import { connection } from "next/server";
import { BudgetsClient } from "@/components/BudgetsClient";
import { PageLoading } from "@/components/PageLoading";
import { getMoneyData } from "@/lib/money-data";
import { todayLocal } from "@/lib/money";

async function BudgetsView() {
  await connection();
  const referenceDate = todayLocal();
  const { budgets, expenses, setupError } = await getMoneyData();
  return (
    <BudgetsClient
      budgets={budgets}
      expenses={expenses}
      setupError={setupError}
      referenceDate={referenceDate}
    />
  );
}

export default function BudgetsPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading budgets..." />}>
      <BudgetsView />
    </Suspense>
  );
}
