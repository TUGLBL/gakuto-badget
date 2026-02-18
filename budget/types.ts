
export interface BudgetItem {
  majorCategory: string;
  accountTitle: string;
  annualBudget: number;
}

export interface ActualExpense {
  date: string; // '20251021' のような形式
  majorCategory: string;
  accountTitle: string;
  amount: number;
  description: string;
}

export interface ActualDataFile {
  id: string;
  fileName: string;
  records: ActualExpense[];
  uploadedAt: string;
}

export interface AggregatedData {
  majorCategory: string;
  accountTitle: string;
  annualBudget: number;
  actualSpent: number;
  remaining: number;
  executionRate: number;
}

export interface MonthlyTrendData {
  month: string;
  [key: string]: string | number;
}
