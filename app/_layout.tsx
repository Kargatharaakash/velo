import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, useFonts } from '@expo-google-fonts/manrope';
import { ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { SQLiteProvider } from '@/src/lib/sqlite';
import { AppProviders, useAppBootstrap } from '@/src/providers/app-provider';
import { DATABASE_NAME, migrateDbIfNeeded } from '@/src/storage/database';
import { buildNavigationTheme } from '@/src/theme/navigation-theme';
import { AuthProvider, useAuth } from '@/src/providers/auth-provider';
import { AuthScreen } from '@/src/features/auth/auth-screen';
import { GeneticSplash } from '@/src/components/ui/genetic-splash';
import { OnboardingScreen } from '@/src/features/onboarding/onboarding-screen';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  return <RootLayoutNav loaded={loaded} />;
}

function RootLayoutNav({ loaded }: { loaded: boolean }) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
        <AuthProvider>
          <AppProviders>
            <RootNavigator loaded={loaded} />
          </AppProviders>
        </AuthProvider>
      </SQLiteProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator({ loaded }: { loaded: boolean }) {
  const { isBootstrapped, navigationTheme } = useAppBootstrap();
  const { isAuthenticated, isOnboarded, isLoading: authLoading } = useAuth();
  const [failsafeActive, setFailsafeActive] = React.useState(false);
  const allReady = (loaded && isBootstrapped && !authLoading) || failsafeActive;

  useEffect(() => {
    console.log('Fonts status (v1.0.2):', { 
      loaded, 
      has_400: !!Manrope_400Regular, 
      has_700: !!Manrope_700Bold 
    });
    
    // Failsafe: force hide splash after 5 seconds
    const timer = setTimeout(() => {
      console.log('Bootstrap Failsafe Triggered');
      setFailsafeActive(true);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (allReady) {
      console.log('Hiding SplashScreen', { loaded, isBootstrapped, failsafeActive });
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [allReady, loaded, isBootstrapped, failsafeActive]);

  if (!allReady) {
    return <GeneticSplash />;
  }

  if (!isOnboarded) {
    return <OnboardingScreen />;
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return (
    <ThemeProvider value={buildNavigationTheme(navigationTheme)}>
      <Stack screenOptions={{ animation: 'fade', headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="transaction/new"
          options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
        />
        <Stack.Screen
          name="transaction/[id]"
          options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
        />
      </Stack>
    </ThemeProvider>
  );
}
