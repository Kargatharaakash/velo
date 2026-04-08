import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { useAppBootstrap } from '@/src/providers/app-provider';

interface FintechScreenProps {
  header?: ReactNode;
  action?: ReactNode;
  scrollable?: boolean;
  style?: ViewStyle;
}

export function FintechScreen({
  children,
  header,
  action,
  scrollable = true,
  style,
}: PropsWithChildren<FintechScreenProps>) {
  const insets = useSafeAreaInsets();
  const { theme } = useAppBootstrap();
  const bottomInset = Math.max(insets.bottom, 20);
  
  // If we have a custom header, it handles the top safe area.
  // Otherwise, we add it to the content padding.
  const topPadding = header ? 0 : insets.top + 14;

  const content = scrollable ? (
    <ScrollView
      alwaysBounceVertical={false}
      bounces={false}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: topPadding,
          paddingBottom: bottomInset + 30,
        },
        style,
      ]}
      contentInsetAdjustmentBehavior="never"
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.content,
        {
          paddingTop: topPadding,
          paddingBottom: bottomInset + 30,
        },
        style,
      ]}>
      {children}
    </View>
  );

  return (
    <LinearGradient colors={theme.gradients.appBackground} style={styles.container}>
      {header}
      {content}
      {action}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    gap: 16,
    paddingHorizontal: 18,
  },
});
