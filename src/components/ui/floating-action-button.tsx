import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/src/components/ui/app-text';
import { useAppBootstrap } from '@/src/providers/app-provider';

import { Ionicons } from '@expo/vector-icons';

interface FloatingActionButtonProps {
  icon: ReactNode | string;
  label: string;
  onPress: () => void;
}

export function FloatingActionButton({ icon, label, onPress }: FloatingActionButtonProps) {
  const { theme } = useAppBootstrap();
  const insets = useSafeAreaInsets();

  const handlePress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  const renderIcon = () => {
    if (typeof icon === 'string') {
      return <Ionicons name={icon as any} size={32} color={theme.isDark ? '#000' : '#fff'} />;
    }
    return icon;
  };

  return (
    <View pointerEvents="box-none" style={[styles.anchor, { bottom: insets.bottom + 96 }]}>
      <Pressable onPress={handlePress} style={({ pressed }) => [
        styles.pressable,
        {
          backgroundColor: theme.isDark ? '#fff' : '#000', // High contrast
          opacity: pressed ? 0.9 : 1,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        }
      ]}>
        <View style={styles.buttonContent}>
          {renderIcon()}
          {label ? (
            <AppText style={[styles.label, { color: theme.isDark ? '#000' : '#fff' }]}>
              {label}
            </AppText>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    right: 20,
    pointerEvents: 'box-none',
  },
  pressable: {
    borderRadius: 32,
    elevation: 12,
    shadowColor: '#00B2CC',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
  },
  buttonContent: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    display: 'none', // Remove label for cleaner circular FAB UX
  },
});
