import { type PropsWithChildren, createContext, startTransition, useContext, useEffect, useMemo, useState } from 'react';
import * as SystemUI from 'expo-system-ui';
import { useColorScheme } from 'react-native';

import { toMonthKey } from '@/src/lib/date';
import { useSQLiteContext } from '@/src/lib/sqlite';
import { getSettings, updateThemePreference } from '@/src/storage/repositories/settings-repository';
import { clearTransactions, getLatestTransactionMonthKey } from '@/src/storage/repositories/transaction-repository';
import { ensureSeedData, reseedDemoData } from '@/src/storage/seed';
import { pickTheme } from '@/src/theme/navigation-theme';
import type { ResolvedTheme } from '@/src/theme/palette';
import type { ThemePreference } from '@/src/types/models';

interface AppBootstrapValue {
  isBootstrapped: boolean;
  navigationTheme: ResolvedTheme;
  theme: ReturnType<typeof pickTheme>;
  refreshToken: number;
  selectedMonthKey: string;
  themePreference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => Promise<void>;
  setSelectedMonthKey: (monthKey: string) => void;
  bumpRefreshToken: () => void;
  resetDemo: () => Promise<void>;
  clearAllTransactions: () => Promise<void>;
}

const AppBootstrapContext = createContext<AppBootstrapValue | null>(null);

export function AppProviders({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const systemColorScheme = useColorScheme();
  const [isBootstrapped, setIsBootstrapped] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);
  const [selectedMonthKey, setSelectedMonthKeyState] = useState(() => toMonthKey(new Date()));
  const [themePreferenceState, setThemePreferenceState] = useState<ThemePreference>('dark');

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      await ensureSeedData(db);
      const [settings, latestMonthKey] = await Promise.all([
        getSettings(db),
        getLatestTransactionMonthKey(db),
      ]);

      if (!active) {
        return;
      }

      setThemePreferenceState(settings.themePreference);
      setSelectedMonthKeyState(latestMonthKey ?? toMonthKey(new Date()));
      setIsBootstrapped(true);
    };

    bootstrap();

    return () => {
      active = false;
    };
  }, [db]);

  const navigationTheme: ResolvedTheme =
    themePreferenceState === 'system'
      ? systemColorScheme === 'light'
        ? 'light'
        : 'dark'
      : themePreferenceState;

  const theme = useMemo(() => pickTheme(navigationTheme), [navigationTheme]);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(theme.colors.background).catch(() => undefined);
  }, [theme.colors.background]);

  const value = useMemo<AppBootstrapValue>(
    () => ({
      isBootstrapped,
      navigationTheme,
      theme,
      refreshToken,
      selectedMonthKey,
      themePreference: themePreferenceState,
      async setThemePreference(preference) {
        startTransition(() => {
          setThemePreferenceState(preference);
        });
        await updateThemePreference(db, preference);
      },
      setSelectedMonthKey(monthKey) {
        startTransition(() => {
          setSelectedMonthKeyState(monthKey);
        });
      },
      bumpRefreshToken() {
        setRefreshToken((current) => current + 1);
      },
      async resetDemo() {
        await reseedDemoData(db);
        setRefreshToken((current) => current + 1);
      },
      async clearAllTransactions() {
        await clearTransactions(db);
        setRefreshToken((current) => current + 1);
      },
    }),
    [db, isBootstrapped, navigationTheme, refreshToken, selectedMonthKey, theme, themePreferenceState]
  );

  return <AppBootstrapContext.Provider value={value}>{children}</AppBootstrapContext.Provider>;
}

export function useAppBootstrap() {
  const value = useContext(AppBootstrapContext);

  if (!value) {
    throw new Error('useAppBootstrap must be used inside AppProviders');
  }

  return value;
}
