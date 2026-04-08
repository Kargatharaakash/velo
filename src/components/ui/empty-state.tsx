import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/src/components/ui/app-text';
import { SurfaceCard } from '@/src/components/ui/surface-card';
import { useAppBootstrap } from '@/src/providers/app-provider';

interface EmptyStateProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { theme } = useAppBootstrap();

  return (
    <SurfaceCard style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: theme.colors.surfaceSoft }]}>
        <Ionicons color={theme.colors.accent} name={icon} size={28} />
      </View>
      <AppText style={styles.center} variant="section">
        {title}
      </AppText>
      <AppText style={styles.center} tone="muted">
        {description}
      </AppText>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={[
            styles.button,
            {
              backgroundColor: theme.colors.surfaceSoft,
              borderColor: theme.colors.border,
            },
          ]}>
          <AppText variant="label">{actionLabel}</AppText>
        </Pressable>
      ) : null}
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 30,
  },
  center: {
    textAlign: 'center',
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: 22,
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  button: {
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
});
