export type Category = 
  | 'Food & Dining'
  | 'Transport'
  | 'Shopping'
  | 'Entertainment'
  | 'Health'
  | 'Bills & Utilities'
  | 'Income'
  | 'Other';

export type TransactionType = 'expense' | 'income';

export interface Transaction {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string; // ISO format
  type: TransactionType;
}

export interface Budget {
  id: string;
  category: Category;
  limit: number;
  spent: number;
  month: string; // YYYY-MM
}

export interface Allocation {
  id: string;
  amount: number;
  date: string; // ISO format
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  allocations: Allocation[];
  deadline?: string;
}

export interface FinancialInsight {
  title: string;
  content: string;
  type: 'saving' | 'alert' | 'recommendation';
}
