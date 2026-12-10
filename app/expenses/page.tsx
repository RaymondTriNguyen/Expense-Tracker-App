import { Suspense } from "react";
import { ExpensesClient } from "@/components/ExpensesClient";
import { PageLoading } from "@/components/PageLoading";
import { getMoneyData } from "@/lib/money-data";

async function ExpensesView() {
  const { expenses, balance, setupError } = await getMoneyData();
  return (
    <ExpensesClient
      expenses={expenses}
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
