import React, { useEffect } from 'react';
import { StyleSheet, View, Pressable, PressableProps, ViewStyle } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withRepeat, 
  withTiming, 
  Easing,
  interpolate
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

interface ShimmerButtonProps extends PressableProps {
  children: React.ReactNode;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  shimmerColor?: string;
  duration?: number;
}

export function ShimmerButton({ 
  children, 
  style, 
  contentStyle,
  shimmerColor = 'rgba(255, 255, 255, 0.3)', 
  duration = 3000,
  ...props 
}: ShimmerButtonProps) {
  const shimmerPos = useSharedValue(-1);

  useEffect(() => {
    shimmerPos.value = withRepeat(
      withTiming(1.5, {
        duration: duration,
        easing: Easing.bezier(0.4, 0, 0.2, 1),
      }),
      -1,
      false
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => {
    const translateX = interpolate(shimmerPos.value, [-1, 1.5], [-200, 400]);
    return {
      transform: [
        { translateX },
        { rotate: '25deg' },
      ],
    };
  });

  return (
    <Pressable {...props} style={({ pressed }) => [styles.button, style, { opacity: pressed ? 0.9 : 1 }]}>
      <View style={[styles.content, contentStyle]}>
        {children}
      </View>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Animated.View style={[styles.shimmerBox, shimmerStyle]}>
          <LinearGradient
            colors={['transparent', shimmerColor, 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    overflow: 'hidden',
    position: 'relative',
  },
  content: {
    zIndex: 1,
  },
  shimmerBox: {
    width: 60,
    height: '200%',
    position: 'absolute',
    top: '-50%',
    left: 0,
    opacity: 0.6,
  },
});
