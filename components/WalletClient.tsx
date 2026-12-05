"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addDepositAction } from "@/app/actions";
import { AddMoneyForm } from "@/components/AddMoneyForm";
import { Card } from "@/components/Card";
import { Modal } from "@/components/Modal";
import { SetupNotice } from "@/components/SetupNotice";
import { Stat } from "@/components/Stat";
import { formatMoney } from "@/lib/money";

type WalletClientProps = {
  balance: number;
  setupError: string | null;
};

export function WalletClient({ balance, setupError }: WalletClientProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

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
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={Boolean(setupError)}
          className="mt-6 w-full rounded-xl bg-zinc-800 px-4 py-3 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 sm:w-auto"
        >
          Add Money
        </button>
      </Card>

      <Modal title="Add money" open={open} onClose={() => setOpen(false)}>
        <AddMoneyForm
          onCancel={() => setOpen(false)}
          onAdd={async (amount, note) => {
            const result = await addDepositAction({ amount, note });
            if (!result.error) {
              setOpen(false);
              router.refresh();
            }
            return result;
          }}
        />
      </Modal>
    </div>
  );
}
