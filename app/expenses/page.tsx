import { Suspense } from "react";
import { ExpensesClient } from "@/components/ExpensesClient";
import { PageLoading } from "@/components/PageLoading";
import { getMoneyData } from "@/lib/money-data";

async function ExpensesView() {
  const { expenses, setupError } = await getMoneyData();
  return <ExpensesClient expenses={expenses} setupError={setupError} />;
}

export default function ExpensesPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading expenses..." />}>
      <ExpensesView />
    </Suspense>
  );
}
