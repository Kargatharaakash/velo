import React from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AppText } from './app-text';
import { useAppBootstrap } from '@/src/providers/app-provider';

export interface AppBarAction {
  icon: string;
  onPress: () => void;
  badge?: number;
}

interface VeloAppBarProps {
  showBranding?: boolean;
  title?: string;
  showBack?: boolean;
  rightActions?: AppBarAction[];
  subtitle?: string;
}

export function VeloAppBar({ 
  showBranding, 
  title, 
  showBack, 
  rightActions,
  subtitle
}: VeloAppBarProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useAppBootstrap();
  const router = useRouter();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.content}>
        <View style={styles.left}>
          {showBack ? (
            <Pressable 
              onPress={() => router.back()} 
              style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.7 : 1 }]}
            >
              <Ionicons name="chevron-back" size={24} color={theme.colors.textPrimary} />
            </Pressable>
          ) : showBranding ? (
            <View style={styles.brand}>
              <View style={[styles.logoBox, { backgroundColor: theme.colors.textPrimary }]}>
                <AppText style={[styles.logoText, { color: theme.colors.background }]}>V</AppText>
              </View>
              <AppText variant="label" style={styles.brandName}>Velo</AppText>
            </View>
          ) : (
            <View style={styles.titleArea}>
              <AppText variant="title">{title}</AppText>
              {subtitle && (
                <AppText tone="muted" variant="caption">{subtitle}</AppText>
              )}
            </View>
          )}
        </View>

        <View style={styles.right}>
          {rightActions?.map((action, i) => (
            <Pressable 
              key={i} 
              onPress={action.onPress} 
              style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.7 : 1 }]}
            >
              <Ionicons name={action.icon as any} size={24} color={theme.colors.textPrimary} />
              {action.badge ? (
                <View style={styles.badge}>
                  <AppText style={styles.badgeText}>{action.badge}</AppText>
                </View>
              ) : null}
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    paddingBottom: 12,
    zIndex: 100,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 48,
    overflow: 'visible',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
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
  titleArea: {
    gap: 2,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    overflow: 'visible',
  },
  iconBtn: {
    position: 'relative',
    padding: 4,
    overflow: 'visible',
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
    borderColor: '#000',
    zIndex: 200,
  },
  badgeText: {
    color: 'white',
    fontSize: 8,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 14,
    includeFontPadding: false,
  },
});
