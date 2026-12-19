import { Suspense } from "react";
import { connection } from "next/server";
import { PageLoading } from "@/components/PageLoading";
import { WalletClient } from "@/components/WalletClient";
import { getMoneyData } from "@/lib/money-data";

async function WalletView() {
  await connection();
  const { balance, setupError } = await getMoneyData();
  return <WalletClient balance={balance} setupError={setupError} />;
}

export default function WalletPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading wallet..." />}>
      <WalletView />
    </Suspense>
  );
}
