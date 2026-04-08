import React from 'react';
import { StyleSheet, View, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle } from 'react-native-svg';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText } from '@/src/components/ui/app-text';
import { FintechScreen } from '@/src/components/ui/fintech-screen';
import { SurfaceCard } from '@/src/components/ui/surface-card';
import { BarChartCard } from '@/src/components/ui/bar-chart-card';
import { FloatingActionButton } from '@/src/components/ui/floating-action-button';
import { useAppBootstrap } from '@/src/providers/app-provider';
import { VeloAppBar } from '@/src/components/ui/velo-app-bar';
import type { ChartPoint } from '@/src/types/models';

function CreditScoreGauge({ score }: { score: number }) {
  const { theme } = useAppBootstrap();

  // --- SVG Geometry ---
  const svgWidth = 300;
  const svgHeight = 190;
  const cx = 150; // center x
  const cy = 160; // center y (pushed down so arc is in upper area)
  const r = 120;  // radius
  const strokeWidth = 18;

  // --- Score Config ---
  const minScore = 300;
  const maxScore = 850;

  // --- Polar to Cartesian ---
  const polarToCartesian = (angleDeg: number) => {
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(angleRad),
      y: cy + r * Math.sin(angleRad),
    };
  };

  // --- Arc Path Builder ---
  const describeArc = (startAngle: number, endAngle: number) => {
    const start = polarToCartesian(startAngle);
    const end = polarToCartesian(endAngle);
    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
  };

  // --- Color Segments (matching reference image exactly) ---
  // Arc spans from 180° (left) to 360° (right) = a perfect semicircle
  // Segments: Red | Orange | Yellow | Green
  const segments = [
    { startAngle: 180, endAngle: 230, color: '#EF4444', gap: 3 }, // Red (Poor)
    { startAngle: 233, endAngle: 280, color: '#F97316', gap: 3 }, // Orange (Fair)
    { startAngle: 283, endAngle: 325, color: '#EAB308', gap: 3 }, // Yellow (Good)
    { startAngle: 328, endAngle: 360, color: '#22C55E', gap: 0 }, // Green (Excellent)
  ];

  // --- Indicator Dot Position ---
  const scorePercent = Math.max(0, Math.min(1, (score - minScore) / (maxScore - minScore)));
  const indicatorAngle = 180 + scorePercent * 180; // Map score to 180°-360° range
  const dotPos = polarToCartesian(indicatorAngle);

  // --- Score Status ---
  const getStatus = () => {
    if (score >= 740) return { label: 'Excellent', color: '#22C55E' };
    if (score >= 670) return { label: 'Good', color: '#EAB308' };
    if (score >= 580) return { label: 'Fair', color: '#F97316' };
    return { label: 'Poor', color: '#EF4444' };
  };
  const status = getStatus();



  return (
    <View style={styles.gaugeContainer}>
      <Svg width={svgWidth} height={svgHeight + 10} viewBox={`0 0 ${svgWidth} ${svgHeight + 10}`}>
        {/* Draw each color segment as a separate arc */}
        {segments.map((seg, i) => (
          <Path
            key={i}
            d={describeArc(seg.startAngle, seg.endAngle)}
            fill="none"
            stroke={seg.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        ))}

        {/* Indicator Dot — Outer glow */}
        <Circle
          cx={dotPos.x}
          cy={dotPos.y}
          r={14}
          fill={theme.isDark ? 'rgba(59,130,246,0.25)' : 'rgba(59,130,246,0.15)'}
        />
        {/* Indicator Dot — White ring */}
        <Circle
          cx={dotPos.x}
          cy={dotPos.y}
          r={10}
          fill={theme.isDark ? '#1e293b' : '#fff'}
          stroke="#3B82F6"
          strokeWidth={3}
        />
        {/* Indicator Dot — Blue core */}
        <Circle
          cx={dotPos.x}
          cy={dotPos.y}
          r={5}
          fill="#3B82F6"
        />
      </Svg>

      {/* Min / Max Labels */}
      <View style={styles.minMaxRow}>
        <AppText tone="muted" variant="caption" style={styles.minMaxLabel}>{minScore}</AppText>
        <AppText tone="muted" variant="caption" style={styles.minMaxLabel}>{maxScore}</AppText>
      </View>

      {/* Score + Status (Centered inside the arc) */}
      <View style={styles.scoreCentered}>
        <AppText variant="numeric" style={styles.scoreNumber}>{score}</AppText>
        <AppText variant="label" style={[styles.scoreStatus, { color: status.color }]}>
          {status.label}
        </AppText>
      </View>
    </View>
  );
}

function CurrencyCard({ flag, code, name }: { flag: string; code: string; name: string }) {
  const { theme } = useAppBootstrap();
  return (
    <SurfaceCard style={styles.currencyCard}>
      <View style={styles.currencyLeft}>
        <AppText style={{ fontSize: 24 }}>{flag}</AppText>
        <View style={styles.currencyInfo}>
          <AppText variant="label">{code}</AppText>
          <AppText tone="muted" variant="caption">{name}</AppText>
        </View>
      </View>
      <View style={styles.currencyRight}>
        <Ionicons name="star-outline" size={20} color={theme.colors.textMuted} />
        <Pressable 
          style={({ pressed }) => [
            styles.enableBtn, 
            { 
              backgroundColor: theme.colors.textPrimary,
              opacity: pressed ? 0.7 : 1 
            }
          ]}
          onPress={() => {}}
        >
          <View style={styles.enableBtnContent}>
            <Ionicons name="add" size={16} color={theme.colors.background} />
            <AppText style={{ color: theme.colors.background, fontWeight: 'bold', fontSize: 13 }}>Enable</AppText>
          </View>
        </Pressable>
      </View>
    </SurfaceCard>
  );
}

export function BalancesScreen() {
  const router = useRouter();
  const { theme } = useAppBootstrap();

  const mockPoints: ChartPoint[] = [
    { label: 'Jan', valueMinor: 25000, progress: 0.4 },
    { label: 'Feb', valueMinor: 65000, progress: 1.0 },
    { label: 'Mar', valueMinor: 20000, progress: 0.3 },
    { label: 'Apr', valueMinor: 45000, progress: 0.7 },
    { label: 'May', valueMinor: 50000, progress: 0.8 },
    { label: 'Jun', valueMinor: 35000, progress: 0.6 },
  ];

  return (
    <FintechScreen
      header={<VeloAppBar title="Your Balances" subtitle="Track your wealth globally" />}
      action={
        <FloatingActionButton 
          onPress={() => router.push('/transaction/new')} 
          icon="add" 
          label="Add Balances" 
        />
      }
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Animated.View entering={FadeInDown.springify()}>
          <CreditScoreGauge score={660} />
        </Animated.View>
        
        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>Available Currencies</AppText>
          <CurrencyCard flag="🇨🇦" code="CAD" name="Canadian Dollar" />
        </View>
        
        <View style={styles.section}>
          <BarChartCard points={mockPoints} />
        </View>
      </ScrollView>
    </FintechScreen>
  );
}

const styles = StyleSheet.create({
  compactHeader: {
    display: 'none',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  gaugeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  minMaxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 280,
    marginTop: -8,
    paddingHorizontal: 10,
  },
  minMaxLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  scoreCentered: {
    position: 'absolute',
    top: 90,
    alignItems: 'center',
  },
  scoreNumber: {
    fontSize: 72,
    lineHeight: 78,
    fontWeight: '900',
    letterSpacing: -3,
  },
  scoreStatus: {
    fontSize: 16,
    fontWeight: '800',
    textTransform: 'capitalize',
    marginTop: -2,
  },

  section: {
    marginTop: 32,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  currencyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 20,
  },
  currencyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  currencyInfo: {
    gap: 2,
  },
  currencyRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  enableBtn: {
    borderRadius: 12,
  },
  enableBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 6,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});
