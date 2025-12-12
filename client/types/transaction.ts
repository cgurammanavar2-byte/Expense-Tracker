export type TransactionType = "debit" | "credit";

export type Category =
  | "food"
  | "transportation"
  | "shopping"
  | "bills"
  | "entertainment"
  | "healthcare"
  | "education"
  | "travel"
  | "groceries"
  | "personal"
  | "investments"
  | "other";

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: Category;
  payee: string;
  date: string;
  bankName?: string;
  accountMask?: string;
  notes?: string;
  rawText?: string;
}

export interface ParsedTransaction {
  amount: number | null;
  type: TransactionType | null;
  payee: string | null;
  date: string | null;
  bankName: string | null;
  accountMask: string | null;
  balance?: number | null;
  rawText: string;
  isValid: boolean;
}

export const CATEGORIES: { id: Category; label: string; icon: string }[] = [
  { id: "food", label: "Food & Dining", icon: "coffee" },
  { id: "transportation", label: "Transportation", icon: "truck" },
  { id: "shopping", label: "Shopping", icon: "shopping-bag" },
  { id: "bills", label: "Bills & Utilities", icon: "zap" },
  { id: "entertainment", label: "Entertainment", icon: "film" },
  { id: "healthcare", label: "Healthcare", icon: "heart" },
  { id: "education", label: "Education", icon: "book" },
  { id: "travel", label: "Travel", icon: "map-pin" },
  { id: "groceries", label: "Groceries", icon: "shopping-cart" },
  { id: "personal", label: "Personal Care", icon: "scissors" },
  { id: "investments", label: "Investments", icon: "trending-up" },
  { id: "other", label: "Other", icon: "grid" },
];
