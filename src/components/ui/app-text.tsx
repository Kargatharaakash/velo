import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';

import { useAppBootstrap } from '@/src/providers/app-provider';

type Variant = 'hero' | 'title' | 'section' | 'body' | 'label' | 'caption' | 'numeric';
type Tone = 'primary' | 'secondary' | 'muted' | 'success' | 'expense' | 'accent';

interface AppTextProps extends TextProps {
  variant?: Variant;
  tone?: Tone;
}

const variantStyles = StyleSheet.create({
  hero: { fontSize: 32, lineHeight: 38, fontFamily: 'Manrope_700Bold', letterSpacing: -1 },
  title: { fontSize: 22, lineHeight: 28, fontFamily: 'Manrope_700Bold', letterSpacing: -0.6 },
  section: { fontSize: 18, lineHeight: 24, fontFamily: 'Manrope_700Bold', letterSpacing: -0.3 },
  body: { fontSize: 15, lineHeight: 21, fontFamily: 'Manrope_500Medium' },
  label: { fontSize: 13, lineHeight: 18, fontFamily: 'Manrope_600SemiBold', letterSpacing: 0.1 },
  caption: { fontSize: 12, lineHeight: 16, fontFamily: 'Manrope_500Medium' },
  numeric: { fontSize: 26, lineHeight: 32, fontFamily: 'Manrope_700Bold', letterSpacing: -0.7 },
});

export function AppText({
  children,
  style,
  variant = 'body',
  tone = 'primary',
  ...props
}: PropsWithChildren<AppTextProps>) {
  const { theme } = useAppBootstrap();

  const colorMap = {
    primary: theme.colors.textPrimary,
    secondary: theme.colors.textSecondary,
    muted: theme.colors.textMuted,
    success: theme.colors.success,
    expense: theme.colors.expense,
    accent: theme.colors.accent,
  };

  return (
    <Text {...props} style={[variantStyles[variant], { color: colorMap[tone] }, style]}>
      {children}
    </Text>
  );
}
