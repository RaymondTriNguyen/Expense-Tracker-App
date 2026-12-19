import { Suspense } from "react";
import { connection } from "next/server";
import { ExpensesClient } from "@/components/ExpensesClient";
import { PageLoading } from "@/components/PageLoading";
import { getMoneyData } from "@/lib/money-data";

async function ExpensesView() {
  await connection();
  const { expenses, budgets, balance, setupError } = await getMoneyData();
  return (
    <ExpensesClient
      expenses={expenses}
      budgets={budgets}
      balance={balance}
      setupError={setupError}
    />
  );
}

export default function ExpensesPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading expenses..." />}>
      <ExpensesView />
    </Suspense>
  );
}
