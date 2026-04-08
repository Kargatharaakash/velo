export type TransactionType = 'income' | 'expense';
export type ThemePreference = 'light' | 'dark' | 'system';

export interface Category {
  id: string;
  name: string;
  kind: TransactionType;
  iconKey: string;
  colorToken: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amountMinor: number;
  categoryId: string;
  occurredAt: string;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  themePreference: ThemePreference;
  lastSeedVersion: number;
}

export interface MonthlySummary {
  monthKey: string;
  incomeMinor: number;
  expenseMinor: number;
  balanceMinor: number;
}

export interface CategoryTotal {
  category: Category;
  totalMinor: number;
  count: number;
  share: number;
}

export interface ChartPoint {
  label: string;
  valueMinor: number;
  progress: number;
}

export interface DashboardSnapshot {
  summary: MonthlySummary;
  chartPoints: ChartPoint[];
  categoryTotals: CategoryTotal[];
  recentTransactions: Transaction[];
}

export interface TransactionDraft {
  type: TransactionType;
  amountMinor: number;
  categoryId: string;
  occurredAt: string;
  note: string | null;
}
