import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { buildDashboardSnapshot } from '@/src/features/analytics/summary';
import { useSQLiteContext } from '@/src/lib/sqlite';
import { useAppBootstrap } from '@/src/providers/app-provider';
import { listCategories } from '@/src/storage/repositories/category-repository';
import { listRecentTransactions, listTransactionsByMonth } from '@/src/storage/repositories/transaction-repository';
import type { Category, DashboardSnapshot, Transaction } from '@/src/types/models';

interface FinanceDataState {
  categories: Category[];
  recentTransactions: Transaction[];
  monthTransactions: Transaction[];
  dashboardSnapshot: DashboardSnapshot | null;
}

const initialState: FinanceDataState = {
  categories: [],
  recentTransactions: [],
  monthTransactions: [],
  dashboardSnapshot: null,
};

export function useFinanceData() {
  const db = useSQLiteContext();
  const { refreshToken, selectedMonthKey } = useAppBootstrap();
  const [isLoading, setIsLoading] = useState(true);
  const [state, setState] = useState<FinanceDataState>(initialState);

  const load = useCallback(async () => {
    setIsLoading(true);

    const [categories, monthTransactions, recentTransactions] = await Promise.all([
      listCategories(db),
      listTransactionsByMonth(db, selectedMonthKey),
      listRecentTransactions(db),
    ]);

    setState({
      categories,
      recentTransactions,
      monthTransactions,
      dashboardSnapshot: buildDashboardSnapshot(selectedMonthKey, categories, monthTransactions, recentTransactions),
    });
    setIsLoading(false);
  }, [db, selectedMonthKey]);

  useEffect(() => {
    load();
  }, [load, refreshToken]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return {
    ...state,
    isLoading,
    reload: load,
  };
}
