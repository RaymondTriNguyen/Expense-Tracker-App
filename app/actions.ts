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
import {
  BUDGET_CATEGORIES,
  CATEGORIES,
} from "@/lib/types";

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
  category: string;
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

  if (typeof input.category !== "string") {
    return { error: "Choose a valid category." };
  }
  const category = input.category.trim();
  if (!category || category.length > 40) {
    return { error: "Choose a valid category." };
  }

  if (!CATEGORIES.some((item) => item === category)) {
    const { data: customCategory, error } = await supabase
      .from(TABLES.budgets)
      .select("category")
      .eq("user_id", user.id)
      .eq("category", category)
      .maybeSingle();

    if (error) {
      return { error: error.message };
    }
    if (!customCategory) {
      return { error: "Choose one of your saved expense categories." };
    }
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
    category,
    date: input.date,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { error: null };
}

export async function setCategoryBudgetAction(input: {
  category: string;
  amount: number;
}): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in first." };
  }

  if (typeof input.category !== "string") {
    return { error: "Enter a valid budget name." };
  }
  const category = input.category.trim();
  if (!category || category.length > 40) {
    return { error: "Enter a valid budget name." };
  }

  if (!BUDGET_CATEGORIES.some((item) => item === category)) {
    const { data: existingBudget, error } = await supabase
      .from(TABLES.budgets)
      .select("category")
      .eq("user_id", user.id)
      .eq("category", category)
      .maybeSingle();

    if (error) {
      return { error: error.message };
    }
    if (!existingBudget) {
      return { error: "That custom budget no longer exists." };
    }
  }

  const validAmount = parseAmount(String(input.amount));
  if (validAmount === null) {
    return { error: "Enter a budget greater than $0.00." };
  }

  const { error } = await supabase.from(TABLES.budgets).upsert(
    {
      user_id: user.id,
      category,
      amount: validAmount,
    },
    { onConflict: "user_id,category" },
  );

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { error: null };
}

export async function addCustomCategoryBudgetAction(input: {
  name: string;
  amount: number;
}): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in first." };
  }

  if (typeof input.name !== "string") {
    return { error: "Enter a valid budget name." };
  }
  const category = input.name.trim();
  if (!category || category.length > 40) {
    return { error: "Enter a name between 1 and 40 characters." };
  }
  if (CATEGORIES.some((item) => item.toLowerCase() === category.toLowerCase())) {
    return { error: "That name is already a built-in expense category." };
  }

  const validAmount = parseAmount(String(input.amount));
  if (validAmount === null) {
    return { error: "Enter a budget greater than $0.00." };
  }

  const { error } = await supabase.from(TABLES.budgets).insert({
    user_id: user.id,
    category,
    amount: validAmount,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "A budget with that name already exists." };
    }
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { error: null };
}

export async function removeCategoryBudgetAction(
  category: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in first." };
  }

  if (typeof category !== "string") {
    return { error: "Choose a valid category." };
  }
  const normalizedCategory = category.trim();
  if (!normalizedCategory || normalizedCategory.length > 40) {
    return { error: "Choose a valid category." };
  }

  const { error } = await supabase
    .from(TABLES.budgets)
    .delete()
    .eq("category", normalizedCategory)
    .eq("user_id", user.id);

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
