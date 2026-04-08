import { StyleSheet, View } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';

import { AppText } from '@/src/components/ui/app-text';
import { formatMinorUnits } from '@/src/lib/money';
import { useAppBootstrap } from '@/src/providers/app-provider';
import type { ChartPoint } from '@/src/types/models';

interface BarChartCardProps {
  points: ChartPoint[];
}

export function BarChartCard({ points }: BarChartCardProps) {
  const { theme } = useAppBootstrap();
  const total = points.reduce((sum, point) => sum + point.valueMinor, 0);

  const data = points.map(p => ({
    value: p.valueMinor / 100, // Show in main units
    label: p.label,
    frontColor: theme.colors.tint,
    gradientColor: '#00B2CC',
  }));

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <AppText tone="muted" variant="caption" style={{ letterSpacing: 1.5 }}>ACTIVITY</AppText>
          <AppText variant="label" style={{ fontSize: 20 }}>Usage Trend</AppText>
        </View>
        <View style={styles.totalWrap}>
          <AppText variant="numeric" style={{ fontSize: 22, color: theme.colors.textPrimary }}>
            {formatMinorUnits(total)}
          </AppText>
          <AppText tone="muted" variant="caption">this month</AppText>
        </View>
      </View>
      
      <View style={styles.chartWrapper}>
        <BarChart
          data={data}
          barWidth={24}
          noOfSections={3}
          barBorderRadius={6}
          frontColor={theme.colors.tint}
          isAnimated
          animationDuration={1000}
          yAxisThickness={0}
          xAxisThickness={0}
          hideRules
          yAxisLabelPrefix=""
          yAxisTextStyle={{ color: theme.colors.textMuted, fontSize: 10 }}
          xAxisLabelTextStyle={{ color: theme.colors.textMuted, fontSize: 10 }}
          showGradient
          gradientColor="#00B2CC"
          backgroundColor="transparent"
          hideOrigin={true}
          disablePress={false}
          spacing={20}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: 12,
    gap: 24,
  },
  header: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 10,
  },
  totalWrap: {
    alignItems: 'flex-end',
  },
  chartWrapper: {
    marginLeft: -10,
    alignItems: 'center',
  },
});
