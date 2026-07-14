export interface User {
  id: string;
  email: string;
  name: string;
  createdAt?: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  type: "INCOME" | "EXPENSE";
  date: string;
  paymentMethod: "CASH" | "CREDIT_CARD" | "DEBIT_CARD" | "BANK_TRANSFER";
  tags?: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  period: "MONTHLY" | "WEEKLY";
  year: number;
  month: number;
  currentSpent?: number;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  isCompleted: boolean;
}

export interface StatsSummary {
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number;
}

export interface CategoryStat {
  category: string;
  amount: number;
}

export interface TrendStat {
  month: string;
  income: number;
  expense: number;
}
