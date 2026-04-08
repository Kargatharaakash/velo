import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';

import { darkTheme, lightTheme, type AppTheme, type ResolvedTheme } from '@/src/theme/palette';

export function buildNavigationTheme(mode: ResolvedTheme): Theme {
  const source = mode === 'dark' ? DarkTheme : DefaultTheme;
  const theme = mode === 'dark' ? darkTheme : lightTheme;

  return {
    ...source,
    colors: {
      ...source.colors,
      background: theme.colors.background,
      card: theme.colors.surfaceElevated,
      border: theme.colors.border,
      primary: theme.colors.tint,
      text: theme.colors.textPrimary,
      notification: theme.colors.expense,
    },
  };
}

export function pickTheme(mode: ResolvedTheme): AppTheme {
  return mode === 'dark' ? darkTheme : lightTheme;
}
