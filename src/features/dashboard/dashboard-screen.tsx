import React, { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View, TextInput, Platform } from 'react-native';
import Animated, { FadeInDown, FadeInUp, FadeOutUp, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

import { AppText } from '@/src/components/ui/app-text';
import { EmptyState } from '@/src/components/ui/empty-state';
import { ExpenseShareCard } from '@/src/components/ui/expense-share-card';
import { FintechScreen } from '@/src/components/ui/fintech-screen';
import { FloatingActionButton } from '@/src/components/ui/floating-action-button';
import { TransactionRow } from '@/src/components/ui/transaction-row';
import { useFinanceData } from '@/src/hooks/use-finance-data';
import { formatMinorUnits } from '@/src/lib/money';
import { useAppBootstrap } from '@/src/providers/app-provider';
import { useAuth } from '@/src/providers/auth-provider';
import { VeloAppBar } from '@/src/components/ui/velo-app-bar';
import { TitaniumCard } from '@/src/components/ui/titanium-card';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function DashboardScreen() {
  const router = useRouter();
  const { theme } = useAppBootstrap();
  const { user } = useAuth();
  const { categories, dashboardSnapshot, isLoading } = useFinanceData();
  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  
  const [isSearchVisible, setIsSearchVisible] = useState(false);

  const renderContent = () => {
    if (isLoading || !dashboardSnapshot) {
      return (
        <View style={styles.loading}>
          <AppText tone="muted">Organizing your finances...</AppText>
        </View>
      );
    }

    const { summary, categoryTotals, recentTransactions } = dashboardSnapshot;

    return (
      <View style={styles.scrollInside}>
        <View style={styles.headerArea}>
          <AppText variant="title">Hey, {user?.name?.split(' ')[0] || 'Velo User'}</AppText>
          <AppText tone="muted" variant="caption">Add your yesterday's expense</AppText>
        </View>

        <TitaniumCard />

        <View style={styles.actions}>
          <ActionButton 
            icon="add-circle-outline" 
            label="Add" 
            onPress={() => router.push('/transaction/new')} 
          />
          <ActionButton 
            icon="paper-plane-outline" 
            label="Send" 
            onPress={() => router.push('/(tabs)/dashboard')} 
          />
          <ActionButton 
            icon="swap-horizontal-outline" 
            label="Swap" 
            onPress={() => {}} 
          />
          <ActionButton 
            icon="ellipsis-horizontal-circle-outline" 
            label="More" 
            onPress={() => {}} 
          />
        </View>

        <ExpenseShareCard 
          items={categoryTotals} 
          totalExpenseMinor={summary.expenseMinor}
        />
        
        <View style={styles.sectionHeader}>
          <AppText variant="label">Recent Transactions</AppText>
          <Pressable onPress={() => router.push('/history')}>
            <AppText tone="muted" variant="caption">See All</AppText>
          </Pressable>
        </View>

        <View style={styles.list}>
          {recentTransactions.length === 0 ? (
            <EmptyState
              description="No transactions yet. Start tracking to see them here."
              icon="receipt-outline"
              title="No Activity"
            />
          ) : (
            recentTransactions.slice(0, 5).map((transaction) => (
              <TransactionRow
                category={categoryMap.get(transaction.categoryId)}
                key={transaction.id}
                onDelete={() => {}}
                onEdit={() => router.push(`/transaction/${transaction.id}`)}
                transaction={transaction}
              />
            ))
          )}
        </View>
      </View>
    );
  };

  const insets = useSafeAreaInsets();
  const header = isSearchVisible ? (
    <View style={[styles.topNav, { paddingTop: insets.top + 8 }]}>
      <Animated.View entering={FadeInUp} exiting={FadeOutUp} style={[styles.searchBar, { backgroundColor: theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}>
        <Ionicons name="search" size={20} color={theme.colors.textMuted} />
        <TextInput 
          autoFocus 
          placeholder="Search transactions..." 
          placeholderTextColor={theme.colors.textMuted}
          style={[styles.searchInput, { color: theme.colors.textPrimary }]}
        />
        <Pressable onPress={() => setIsSearchVisible(false)}>
          <AppText tone="muted">Cancel</AppText>
        </Pressable>
      </Animated.View>
    </View>
  ) : (
    <VeloAppBar 
      showBranding 
      rightActions={[
        { icon: 'qr-code-outline', onPress: () => router.push('/qr-hub') },
        { icon: 'search-outline', onPress: () => setIsSearchVisible(true) },
        { icon: 'notifications-outline', onPress: () => router.push('/notifications'), badge: 3 }
      ]}
    />
  );

  return (
    <FintechScreen header={header}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {renderContent()}
      </ScrollView>
    </FintechScreen>
  );
}

function ActionButton({ icon, label, onPress }: { icon: any; label: string; onPress: () => void }) {
  const { theme } = useAppBootstrap();
  return (
    <Pressable 
      onPress={onPress}
      style={({ pressed }) => [styles.actionItem, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={[styles.actionIcon, { backgroundColor: theme.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}>
        <Ionicons name={icon} size={24} color={theme.colors.textPrimary} />
      </View>
      <AppText variant="caption" style={styles.actionLabel}>{label}</AppText>
    </Pressable>
  );
}


const styles = StyleSheet.create({
  topNav: {
    marginBottom: 20,
    paddingHorizontal: 4,
    height: 52, // Increased height slightly
    justifyContent: 'center',
    overflow: 'visible',
    zIndex: 100,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'visible',
    zIndex: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontWeight: '900',
    fontSize: 18,
  },
  brandName: {
    fontSize: 20,
    fontWeight: '700',
  },
  navIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    overflow: 'visible',
  },
  notificationBtn: {
    position: 'relative',
    padding: 8, // Added safety padding
    overflow: 'visible',
    zIndex: 20,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#E11D48',
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    zIndex: 50,
  },
  badgeText: {
    color: 'white',
    fontSize: 8,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 14, // Optical centering
  },
  scrollContent: {
    paddingBottom: 100,
  },
  scrollInside: {
    gap: 20,
  },
  headerArea: {
    gap: 4,
  },
  heroWrapper: {
    position: 'relative',
  },
  heroCard: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroInnerContent: {
    padding: 24,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  heroValue: {
    fontSize: 42,
    lineHeight: 52,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  heroStats: {
    flexDirection: 'row',
    marginTop: 24,
    alignItems: 'center',
    gap: 20,
  },
  stat: {
    gap: 4,
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionItem: {
    alignItems: 'center',
    gap: 8,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  list: {
    gap: 12,
  },
  loading: {
    paddingVertical: 60,
    alignItems: 'center',
  },
});
