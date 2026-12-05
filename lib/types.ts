export const CATEGORIES = [
  "Food",
  "Shopping",
  "Games",
  "Transport",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type Deposit = {
  id: string;
  amount: number;
  note: string;
  createdAt: string;
};

export type Expense = {
  id: string;
  amount: number;
  place: string;
  category: Category;
  date: string;
  createdAt: string;
};

export type StoredData = {
  deposits: Deposit[];
  expenses: Expense[];
};

export type Transaction = {
  id: string;
  kind: "deposit" | "expense";
  amount: number;
  label: string;
  extra?: string;
  date: string;
  createdAt: string;
};
