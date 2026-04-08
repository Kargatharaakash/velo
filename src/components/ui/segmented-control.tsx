import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '@/src/components/ui/app-text';
import { useAppBootstrap } from '@/src/providers/app-provider';

export interface SegmentOption<T extends string> {
  label: string;
  value: T;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  const { theme } = useAppBootstrap();
  const [width, setWidth] = useState(0);
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  const segmentWidth = width > 0 ? (width - 8) / options.length : 0;
  const translateX = useSharedValue(4);

  const handlePress = async (val: T) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChange(val);
  };

  useEffect(() => {
    if (!segmentWidth) {
      return;
    }

    translateX.value = withTiming(4 + activeIndex * segmentWidth, { duration: 220 });
  }, [activeIndex, segmentWidth, translateX]);

  const animatedThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    width: segmentWidth,
  }));

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surfaceSoft,
          borderColor: theme.colors.borderSoft,
        },
      ]}>
      {segmentWidth ? (
        <Animated.View
          style={[
            styles.thumb,
            animatedThumbStyle,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        />
      ) : null}
      {options.map((option) => {
        const isActive = option.value === value;

        return (
          <Pressable
            key={option.value}
            onPress={() => handlePress(option.value)}
            style={[
              styles.option,
            ]}>
            <AppText tone={isActive ? 'primary' : 'muted'} variant="label">
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 4,
    position: 'relative',
  },
  thumb: {
    borderRadius: 12,
    borderWidth: 1,
    bottom: 4,
    left: 0,
    position: 'absolute',
    top: 4,
  },
  option: {
    alignItems: 'center',
    borderRadius: 12,
    flex: 1,
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 10,
    zIndex: 1,
  },
});
