import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/src/components/ui/app-text';
import { getCategoryColor } from '@/src/lib/category-style';
import { useAppBootstrap } from '@/src/providers/app-provider';
import type { Category } from '@/src/types/models';

interface CategoryPillProps {
  category: Category;
  selected?: boolean;
  subtitle?: string;
  onPress?: () => void;
}

export function CategoryPill({ category, selected = false, subtitle, onPress }: CategoryPillProps) {
  const { theme } = useAppBootstrap();
  const accent = getCategoryColor(category.colorToken);

  const handlePress = async () => {
    if (onPress) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      style={[
        styles.card,
        {
          backgroundColor: selected ? theme.colors.surfaceElevated : 'transparent',
          borderColor: selected ? accent : theme.colors.borderSoft,
        },
      ]}>
      <View style={[styles.iconWrap, { backgroundColor: selected ? `${accent}22` : theme.colors.backgroundElevated }]}>
        <Ionicons color={selected ? accent : theme.colors.textPrimary} name={category.iconKey as never} size={18} />
      </View>
      <View style={styles.copy}>
        <AppText variant="label" style={{ color: selected ? theme.colors.textPrimary : theme.colors.textMuted }}>
          {category.name}
        </AppText>
        {subtitle ? (
          <AppText tone="muted" variant="caption">
            {subtitle}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  copy: {
    flex: 1,
    gap: 1,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: 10,
    height: 32,
    justifyContent: 'center',
    width: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
  },
});
