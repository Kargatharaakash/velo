import { compareDesc } from 'date-fns';

import type { Category, CategoryTotal, ChartPoint, DashboardSnapshot, MonthlySummary, Transaction } from '@/src/types/models';

function buildSummary(monthKey: string, transactions: Transaction[]): MonthlySummary {
  const incomeMinor = transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((sum, transaction) => sum + transaction.amountMinor, 0);
  const expenseMinor = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((sum, transaction) => sum + transaction.amountMinor, 0);

  return {
    monthKey,
    incomeMinor,
    expenseMinor,
    balanceMinor: incomeMinor - expenseMinor,
  };
}

function buildCategoryTotals(categories: Category[], transactions: Transaction[]): CategoryTotal[] {
  const expenseTransactions = transactions.filter((transaction) => transaction.type === 'expense');
  const totalExpenseMinor = expenseTransactions.reduce((sum, transaction) => sum + transaction.amountMinor, 0);
  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  const buckets = new Map<string, CategoryTotal>();

  for (const transaction of expenseTransactions) {
    const category = categoryMap.get(transaction.categoryId);

    if (!category) {
      continue;
    }

    const current = buckets.get(category.id);

    buckets.set(category.id, {
      category,
      totalMinor: (current?.totalMinor ?? 0) + transaction.amountMinor,
      count: (current?.count ?? 0) + 1,
      share: 0,
    });
  }

  return [...buckets.values()]
    .sort((left, right) => right.totalMinor - left.totalMinor)
    .map((entry) => ({
      ...entry,
      share: totalExpenseMinor === 0 ? 0 : entry.totalMinor / totalExpenseMinor,
    }));
}

function buildChartPoints(transactions: Transaction[]): ChartPoint[] {
  const weeks = [
    { label: 'W1', total: 0 },
    { label: 'W2', total: 0 },
    { label: 'W3', total: 0 },
    { label: 'W4', total: 0 },
    { label: 'W5', total: 0 },
  ];

  for (const transaction of transactions) {
    if (transaction.type !== 'expense') {
      continue;
    }

    const day = new Date(transaction.occurredAt).getDate();
    const bucketIndex = Math.min(weeks.length - 1, Math.floor((day - 1) / 7));
    weeks[bucketIndex].total += transaction.amountMinor;
  }

  const maxAmount = Math.max(...weeks.map((week) => week.total), 1);

  return weeks.map((week) => ({
    label: week.label,
    valueMinor: week.total,
    progress: week.total / maxAmount,
  }));
}

export function buildDashboardSnapshot(
  monthKey: string,
  categories: Category[],
  transactions: Transaction[],
  recentTransactions: Transaction[]
): DashboardSnapshot {
  return {
    summary: buildSummary(monthKey, transactions),
    chartPoints: buildChartPoints(transactions),
    categoryTotals: buildCategoryTotals(categories, transactions).slice(0, 4),
    recentTransactions: [...recentTransactions].sort((left, right) =>
      compareDesc(new Date(left.occurredAt), new Date(right.occurredAt))
    ),
  };
}
