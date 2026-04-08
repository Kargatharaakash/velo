import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useDeferredValue, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/src/components/ui/app-text';
import { EmptyState } from '@/src/components/ui/empty-state';
import { FintechScreen } from '@/src/components/ui/fintech-screen';
import { FloatingActionButton } from '@/src/components/ui/floating-action-button';
import { MonthSwitcher } from '@/src/components/ui/month-switcher';
import { PageHeader } from '@/src/components/ui/page-header';
import { SegmentedControl } from '@/src/components/ui/segmented-control';
import { SurfaceCard } from '@/src/components/ui/surface-card';
import { TransactionRow } from '@/src/components/ui/transaction-row';
import { VeloAppBar } from '@/src/components/ui/velo-app-bar';
import { useFinanceData } from '@/src/hooks/use-finance-data';
import { formatMinorUnits } from '@/src/lib/money';
import { useSQLiteContext } from '@/src/lib/sqlite';
import { useAppBootstrap } from '@/src/providers/app-provider';
import { deleteTransaction } from '@/src/storage/repositories/transaction-repository';
import type { TransactionType } from '@/src/types/models';

type FilterValue = 'all' | TransactionType;

export function TransactionsScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { bumpRefreshToken, theme } = useAppBootstrap();
  const { categories, monthTransactions, isLoading } = useFinanceData();
  const [filter, setFilter] = useState<FilterValue>('all');
  const deferredFilter = useDeferredValue(filter);
  const categoryMap = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);
  
  const visibleTransactions = useMemo(
    () =>
      monthTransactions.filter((transaction) =>
        deferredFilter === 'all' ? true : transaction.type === deferredFilter
      ),
    [deferredFilter, monthTransactions]
  );

  const totals = useMemo(
    () => ({
      incomeMinor: visibleTransactions
        .filter((transaction) => transaction.type === 'income')
        .reduce((sum, transaction) => sum + transaction.amountMinor, 0),
      expenseMinor: visibleTransactions
        .filter((transaction) => transaction.type === 'expense')
        .reduce((sum, transaction) => sum + transaction.amountMinor, 0),
    }),
    [visibleTransactions]
  );

  const handleDelete = (transactionId: string) => {
    Alert.alert('Delete transaction', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteTransaction(db, transactionId);
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          bumpRefreshToken();
        },
      },
    ]);
  };

  return (
    <FintechScreen
      header={<VeloAppBar title="Activity" subtitle="Transactions for this month" />}
    >

      <View style={styles.summaryContainer}>
        <View style={styles.summaryStat}>
          <AppText tone="muted" variant="caption">Net Cash Flow</AppText>
          <AppText variant="numeric" style={{ fontSize: 28 }}>
            {formatMinorUnits(totals.incomeMinor - totals.expenseMinor)}
          </AppText>
        </View>

        <View style={styles.filterStrip}>
          <SegmentedControl<FilterValue>
            onChange={setFilter}
            options={[
              { label: 'All', value: 'all' },
              { label: 'In', value: 'income' },
              { label: 'Out', value: 'expense' },
            ]}
            value={filter}
          />
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loading}>
          <AppText tone="muted">Organizing your records...</AppText>
        </View>
      ) : visibleTransactions.length === 0 ? (
        <EmptyState
          description="Empty space here. Try different filters or add a transaction."
          icon="swap-horizontal-outline"
          title="No records found"
        />
      ) : (
        <View style={styles.list}>
          {visibleTransactions.map((transaction) => (
            <TransactionRow
              category={categoryMap.get(transaction.categoryId)}
              key={transaction.id}
              onDelete={() => handleDelete(transaction.id)}
              onEdit={() => router.push(`/transaction/${transaction.id}`)}
              transaction={transaction}
            />
          ))}
        </View>
      )}
    </FintechScreen>
  );
}

const styles = StyleSheet.create({
  summaryContainer: {
    marginVertical: 10,
    gap: 20,
  },
  summaryStat: {
    gap: 4,
  },
  filterStrip: {
    marginTop: 4,
  },
  loading: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  list: {
    gap: 0,
  },
});
