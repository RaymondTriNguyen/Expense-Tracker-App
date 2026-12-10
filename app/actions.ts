"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  calculateBalanceCents,
  getExpenseBalanceError,
  parseAmount,
} from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import { TABLES } from "@/lib/supabase/tables";
import { CATEGORIES, type Category } from "@/lib/types";

export type ActionResult = {
  error: string | null;
};

export async function addDepositAction(input: {
  amount: number;
  note: string;
}): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in first." };
  }

  const validAmount = parseAmount(String(input.amount));
  if (validAmount === null) {
    return { error: "Enter an amount greater than 0." };
  }

  const { error } = await supabase.from(TABLES.wallets).insert({
    user_id: user.id,
    amount: validAmount,
    note: input.note.trim(),
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { error: null };
}

export async function addExpenseAction(input: {
  amount: number;
  place: string;
  category: Category;
  date: string;
}): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in first." };
  }

  const validAmount = parseAmount(String(input.amount));
  if (validAmount === null) {
    return { error: "Enter an amount greater than 0." };
  }

  const place = input.place.trim();
  if (!place) {
    return { error: "Enter where you spent it." };
  }

  if (!CATEGORIES.includes(input.category)) {
    return { error: "Choose a valid category." };
  }

  if (!input.date) {
    return { error: "Choose a date." };
  }

  const [walletsRes, expensesRes] = await Promise.all([
    supabase.from(TABLES.wallets).select("amount"),
    supabase.from(TABLES.expenses).select("amount"),
  ]);

  if (walletsRes.error || expensesRes.error) {
    return {
      error:
        walletsRes.error?.message ??
        expensesRes.error?.message ??
        "Could not verify wallet balance.",
    };
  }

  const balanceCents = calculateBalanceCents(
    (walletsRes.data ?? []).map((row) => ({ amount: Number(row.amount) })),
    (expensesRes.data ?? []).map((row) => ({ amount: Number(row.amount) })),
  );
  const balanceError = getExpenseBalanceError(validAmount, balanceCents / 100);
  if (balanceError) {
    return { error: balanceError };
  }

  const { error } = await supabase.from(TABLES.expenses).insert({
    user_id: user.id,
    amount: validAmount,
    place,
    category: input.category,
    date: input.date,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { error: null };
}

export async function deleteExpenseAction(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in first." };
  }

  if (!id) {
    return { error: "Missing expense id." };
  }

  const { error } = await supabase
    .from(TABLES.expenses)
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { error: null };
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
