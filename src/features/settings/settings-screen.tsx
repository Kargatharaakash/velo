import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/src/components/ui/app-text';
import { FintechScreen } from '@/src/components/ui/fintech-screen';
import { PageHeader } from '@/src/components/ui/page-header';
import { SegmentedControl } from '@/src/components/ui/segmented-control';
import { SurfaceCard } from '@/src/components/ui/surface-card';
import { VeloAppBar } from '@/src/components/ui/velo-app-bar';
import { useAppBootstrap } from '@/src/providers/app-provider';
import { useAuth } from '@/src/providers/auth-provider';
import type { ThemePreference } from '@/src/types/models';

export function SettingsScreen() {
  const router = useRouter();
  const {
    clearAllTransactions,
    resetDemo,
    setThemePreference,
    theme,
    themePreference,
  } = useAppBootstrap();
  const { logout } = useAuth();

  return (
    <FintechScreen
      header={<VeloAppBar title="Settings" subtitle="Manage your experience" showBack />}
    >

      <SurfaceCard style={styles.card}>
        <AppText variant="section">Appearance</AppText>
        <AppText tone="muted">
          Choose a visual style that suits your environment.
        </AppText>
        <SegmentedControl<ThemePreference>
          onChange={setThemePreference}
          options={[
            { label: 'System', value: 'system' },
            { label: 'Light', value: 'light' },
            { label: 'Dark', value: 'dark' },
          ]}
          value={themePreference}
        />
      </SurfaceCard>

      <SurfaceCard style={styles.card}>
        <AppText variant="section">Financial Data</AppText>
        <AppText tone="muted">
          Manage your transaction history and category structure.
        </AppText>
        
        <Pressable
          onPress={() => router.push('/categories')}
          style={[styles.actionButton, { backgroundColor: theme.colors.surfaceSoft, borderColor: theme.colors.border }]}>
          <AppText variant="label">Manage Categories</AppText>
        </Pressable>

        <Pressable
          onPress={async () => {
            await resetDemo();
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }}
          style={[styles.actionButton, { backgroundColor: theme.colors.surfaceSoft, borderColor: theme.colors.border }]}>
          <AppText variant="label">Reset to Demo Data</AppText>
        </Pressable>

        <Pressable
          onPress={() =>
            Alert.alert('Clear all transactions', 'This removes all saved income and expenses.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Clear',
                style: 'destructive',
                onPress: async () => {
                  await clearAllTransactions();
                  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                },
              },
            ])
          }
          style={[styles.actionButton, { backgroundColor: `${theme.colors.expense}12`, borderColor: `${theme.colors.expense}44` }]}>
          <AppText tone="expense" variant="label">
            Delete All Transactions
          </AppText>
        </Pressable>
      </SurfaceCard>

      <View style={styles.footer}>
        <Pressable 
          onPress={() => logout()}
          style={({ pressed }) => [
            styles.logoutBtn,
            { backgroundColor: `${theme.colors.expense}15`, opacity: pressed ? 0.8 : 1 }
          ]}
        >
          <AppText style={{ color: theme.colors.expense, fontWeight: '700' }}>Sign Out</AppText>
        </Pressable>
        <AppText tone="muted" variant="caption">Void & Neon v1.0.5</AppText>
      </View>
    </FintechScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
  },
  actionButton: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  infoRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footer: {
    marginTop: 20,
    alignItems: 'center',
    gap: 12,
    paddingBottom: 20,
  },
  logoutBtn: {
    height: 52,
    width: '100%',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
