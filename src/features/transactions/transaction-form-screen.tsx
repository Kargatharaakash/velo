import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/src/components/ui/app-text';
import { TransactionForm, defaultTransactionFormValues } from '@/src/features/transactions/transaction-form';
import { toTransactionDraft, type TransactionFormValues } from '@/src/features/transactions/validation';
import { FintechScreen } from '@/src/components/ui/fintech-screen';
import { VeloAppBar } from '@/src/components/ui/velo-app-bar';
import { useSQLiteContext } from '@/src/lib/sqlite';
import { useAppBootstrap } from '@/src/providers/app-provider';
import { listCategories } from '@/src/storage/repositories/category-repository';
import { getTransactionById, saveTransaction } from '@/src/storage/repositories/transaction-repository';
import type { Category } from '@/src/types/models';

interface TransactionFormScreenProps {
  mode: 'create' | 'edit';
  transactionId?: string;
}

export function TransactionFormScreen({ mode, transactionId }: TransactionFormScreenProps) {
  const db = useSQLiteContext();
  const router = useRouter();
  const { bumpRefreshToken, theme } = useAppBootstrap();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [initialValues, setInitialValues] = useState(defaultTransactionFormValues);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const loadedCategories = await listCategories(db);
      const loadedTransaction = transactionId ? await getTransactionById(db, transactionId) : null;

      if (!active) {
        return;
      }

      setCategories(loadedCategories);

      if (loadedTransaction) {
        setInitialValues({
          amount: (loadedTransaction.amountMinor / 100).toFixed(2),
          categoryId: loadedTransaction.categoryId,
          note: loadedTransaction.note ?? '',
          occurredAt: loadedTransaction.occurredAt,
          type: loadedTransaction.type,
        });
        return;
      }

      setInitialValues({
        ...defaultTransactionFormValues,
        categoryId: loadedCategories.find((category) => category.kind === defaultTransactionFormValues.type)?.id ?? '',
      });
    };

    load();

    return () => {
      active = false;
    };
  }, [db, transactionId]);

  const copy = useMemo(
    () =>
      mode === 'create'
        ? {
            title: 'New transaction',
            subtitle: 'Add income or expense details for this month.',
            submitLabel: 'Save transaction',
          }
        : {
            title: 'Edit transaction',
            subtitle: 'Update the amount, category, date, or note.',
            submitLabel: 'Update transaction',
          },
    [mode]
  );

  const handleSubmit = async (values: TransactionFormValues) => {
    setIsSaving(true);
    await saveTransaction(db, toTransactionDraft(values), transactionId);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    bumpRefreshToken();
    setIsSaving(false);
    router.back();
  };

  return (
    <FintechScreen
      header={
        <VeloAppBar 
          title={mode === 'create' ? 'New entry' : 'Edit entry'} 
          showBack 
        />
      }
    >
      <View style={styles.content}>
        <TransactionForm
          categories={categories}
          initialValues={initialValues}
          isSaving={isSaving}
          onSubmit={handleSubmit}
          submitLabel={copy.submitLabel}
          subtitle={copy.subtitle}
          title={copy.title}
        />
      </View>
    </FintechScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerButton: {
    alignItems: 'center',
    borderRadius: 16,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  headerSpacer: {
    width: 42,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
});
