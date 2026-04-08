import { StyleSheet, View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';

import { AppText } from '@/src/components/ui/app-text';
import { getCategoryColor } from '@/src/lib/category-style';
import { formatMinorUnits } from '@/src/lib/money';
import { useAppBootstrap } from '@/src/providers/app-provider';
import type { CategoryTotal } from '@/src/types/models';

interface ExpenseShareCardProps {
  items: CategoryTotal[];
  totalExpenseMinor: number;
}

export function ExpenseShareCard({ items, totalExpenseMinor }: ExpenseShareCardProps) {
  const { theme } = useAppBootstrap();
  const chartItems = items.slice(0, 5);

  const pieData = chartItems.map(item => ({
    value: item.share,
    color: getCategoryColor(item.category.colorToken),
    gradientColor: getCategoryColor(item.category.colorToken) + '99',
    text: `${Math.round(item.share * 100)}%`,
  }));

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <AppText tone="muted" variant="caption">DISTRIBUTION</AppText>
          <AppText variant="label">Top Categories</AppText>
        </View>
        <AppText variant="numeric" style={{ fontSize: 18 }}>
          {formatMinorUnits(totalExpenseMinor)}
        </AppText>
      </View>

      {chartItems.length === 0 ? (
        <View style={styles.emptyWrap}>
          <AppText tone="muted" style={styles.emptyText}>No data available for this month.</AppText>
        </View>
      ) : (
        <View style={styles.content}>
          <View style={styles.chartWrap}>
            <PieChart
              data={pieData}
              donut
              sectionAutoFocus
              radius={70}
              innerRadius={55}
              innerCircleColor={theme.colors.background}
              centerLabelComponent={() => (
                <View style={{ justifyContent: 'center', alignItems: 'center' }}>
                  <AppText tone="muted" style={{ fontSize: 10, fontWeight: '700' }}>TOTAL</AppText>
                  <AppText variant="numeric" style={{ fontSize: 16 }}>{formatMinorUnits(totalExpenseMinor)}</AppText>
                </View>
              )}
            />
          </View>

          <View style={styles.legend}>
            {chartItems.map((item) => (
              <View key={item.category.id} style={styles.legendRow}>
                <View style={styles.legendLeft}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: getCategoryColor(item.category.colorToken) },
                    ]}
                  />
                  <AppText variant="label" style={styles.legendName}>{item.category.name}</AppText>
                </View>
                <View style={styles.legendRight}>
                  <AppText variant="numeric" style={styles.legendAmount}>{formatMinorUnits(item.totalMinor)}</AppText>
                  <AppText tone="muted" variant="caption" style={styles.legendPercent}>
                    {Math.round(item.share * 100)}%
                  </AppText>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: 12,
    gap: 24,
  },
  header: {
    alignItems: 'baseline',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  emptyWrap: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 20,
  },
  emptyText: {
    opacity: 0.5,
  },
  content: {
    gap: 24,
  },
  chartWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  legend: {
    gap: 14,
    paddingHorizontal: 4,
  },
  legendRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legendLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  legendName: {
    fontSize: 14,
  },
  legendRight: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 8,
  },
  legendAmount: {
    fontSize: 14,
  },
  legendPercent: {
    fontSize: 10,
    width: 32,
    textAlign: 'right',
  },
  dot: {
    borderRadius: 4,
    height: 8,
    width: 8,
  },
});
