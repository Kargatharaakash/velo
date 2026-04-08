import { buildDashboardSnapshot } from '@/src/features/analytics/summary';
import { createDemoTransactions, toCategoryRows } from '@/src/constants/categories';

describe('buildDashboardSnapshot', () => {
  it('computes summary totals and sorted category totals', () => {
    const categories = toCategoryRows(new Date('2026-04-01T00:00:00.000Z'));
    const transactions = createDemoTransactions(new Date('2026-04-10T00:00:00.000Z'));
    const snapshot = buildDashboardSnapshot('2026-04', categories, transactions, transactions.slice(0, 4));

    expect(snapshot.summary.incomeMinor).toBeGreaterThan(0);
    expect(snapshot.summary.expenseMinor).toBeGreaterThan(0);
    expect(snapshot.summary.balanceMinor).toBe(
      snapshot.summary.incomeMinor - snapshot.summary.expenseMinor
    );
    expect(snapshot.categoryTotals[0].totalMinor).toBeGreaterThanOrEqual(
      snapshot.categoryTotals[1].totalMinor
    );
    expect(snapshot.chartPoints).toHaveLength(5);
  });
});
