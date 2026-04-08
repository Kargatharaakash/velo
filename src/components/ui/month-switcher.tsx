import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/src/components/ui/app-text';
import { formatMonthLabel, shiftMonthKey } from '@/src/lib/date';
import { useAppBootstrap } from '@/src/providers/app-provider';

export function MonthSwitcher() {
  const { selectedMonthKey, setSelectedMonthKey, theme } = useAppBootstrap();

  const handleShift = async (delta: number) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedMonthKey(shiftMonthKey(selectedMonthKey, delta));
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surfaceSoft,
          borderColor: theme.colors.borderSoft,
        },
      ]}>
      <Pressable onPress={() => handleShift(-1)} style={styles.icon}>
        <Ionicons color={theme.colors.textPrimary} name="chevron-back" size={18} />
      </Pressable>
      <AppText variant="label">{formatMonthLabel(selectedMonthKey)}</AppText>
      <Pressable onPress={() => handleShift(1)} style={styles.icon}>
        <Ionicons color={theme.colors.textPrimary} name="chevron-forward" size={18} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  icon: {
    padding: 4,
  },
});
