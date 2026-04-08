import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/src/components/ui/app-text';
import { SurfaceCard } from '@/src/components/ui/surface-card';
import { getCategoryColor } from '@/src/lib/category-style';
import { formatDateLabel } from '@/src/lib/date';
import { formatMinorUnits } from '@/src/lib/money';
import { useAppBootstrap } from '@/src/providers/app-provider';
import type { Category, Transaction } from '@/src/types/models';

interface TransactionRowProps {
  category?: Category;
  transaction: Transaction;
  onEdit: () => void;
  onDelete: () => void;
}

export function TransactionRow({ category, transaction, onEdit }: TransactionRowProps) {
  const { theme } = useAppBootstrap();
  const accent = getCategoryColor(category?.colorToken ?? 'sky');

  const handlePress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onEdit();
  };

  return (
    <Pressable 
      onPress={handlePress} 
      style={({ pressed }) => [
        styles.container,
        { opacity: pressed ? 0.7 : 1 }
      ]}
    >
      <View style={styles.content}>
        <View style={styles.leading}>
          <View style={[
            styles.iconWrap, 
            { 
              backgroundColor: theme.colors.backgroundElevated,
              borderColor: theme.colors.border,
            }
          ]}>
            <Ionicons color={theme.colors.textPrimary} name={(category?.iconKey as never) ?? 'receipt-sharp'} size={18} />
          </View>

          <View style={styles.copy}>
            <AppText variant="label">{transaction.note || category?.name || 'Transaction'}</AppText>
            <AppText tone="muted" variant="caption">
              {category?.name ?? 'Uncategorized'} • {formatDateLabel(transaction.occurredAt)}
            </AppText>
          </View>
        </View>

        <View style={styles.trailing}>
          <AppText tone={transaction.type === 'income' ? 'success' : 'primary'} style={styles.amount}>
            {transaction.type === 'income' ? '+' : ''}
            {formatMinorUnits(transaction.amountMinor)}
          </AppText>
        </View>
      </View>
      <View style={[styles.separator, { backgroundColor: theme.colors.borderSoft }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  leading: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  trailing: {
    alignItems: 'flex-end',
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Manrope_600SemiBold',
  },
  separator: {
    height: 1,
    marginTop: 12,
    marginHorizontal: 4,
  },
});
