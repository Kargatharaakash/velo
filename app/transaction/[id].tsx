import { useLocalSearchParams } from 'expo-router';

import { TransactionFormScreen } from '@/src/features/transactions/transaction-form-screen';

export default function EditTransactionRoute() {
  const params = useLocalSearchParams<{ id: string }>();

  return <TransactionFormScreen mode="edit" transactionId={params.id} />;
}
