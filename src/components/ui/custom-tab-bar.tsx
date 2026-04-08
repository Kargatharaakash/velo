import React, { useEffect } from 'react';
import { StyleSheet, View, Pressable, Platform, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withTiming,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';

import { useAppBootstrap } from '@/src/providers/app-provider';



const { width } = Dimensions.get('window');
const TAB_COUNT = 4;
const TAB_WIDTH = width / TAB_COUNT;

function TabItem({ route, navigation, isFocused, theme }: any) {
  const progress = useSharedValue(isFocused ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(isFocused ? 1 : 0, {
      duration: 250,
      easing: Easing.out(Easing.quad),
    });
  }, [isFocused]);

  const animatedIconStyle = useAnimatedStyle(() => ({
    opacity: 0.6 + (progress.value * 0.4),
    transform: [{ translateY: withTiming(isFocused ? -2 : 0, { duration: 250 }) }],
  }));

  const animatedLabelStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: withTiming(isFocused ? 0 : 4, { duration: 200 }) }],
  }));

  const onPress = () => {
    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    if (!isFocused && !event.defaultPrevented) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      navigation.navigate(route.name);
    }
  };

  const getIcon = () => {
    switch (route.name) {
      case 'dashboard': return isFocused ? 'grid' : 'grid-outline';
      case 'balances': return isFocused ? 'stats-chart' : 'stats-chart-outline';
      case 'send': return isFocused ? 'swap-horizontal' : 'swap-horizontal-outline';
      case 'profile': return isFocused ? 'person' : 'person-outline';
      default: return 'square';
    }
  };

  const iconName = getIcon();
  const activeColor = theme.isDark ? '#fff' : '#000';
  const inactiveColor = theme.colors.textMuted;

  return (
    <Pressable onPress={onPress} style={styles.tab}>
      <Animated.View style={[styles.tabContent, animatedIconStyle]}>
        <Ionicons 
          name={iconName as any} 
          size={22} 
          color={isFocused ? activeColor : inactiveColor} 
        />
        <Animated.Text style={[
          styles.label, 
          animatedLabelStyle,
          { color: activeColor }
        ]}>
          {route.name.toUpperCase()}
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

export function CustomTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();
  const { theme } = useAppBootstrap();
  const translateX = useSharedValue(state.index * TAB_WIDTH);

  useEffect(() => {
    translateX.value = withTiming(state.index * TAB_WIDTH, {
      duration: 300,
      easing: Easing.out(Easing.exp),
    });
  }, [state.index]);

  const beamStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value + (TAB_WIDTH - 16) / 2 }],
  }));

  return (
    <View 
      pointerEvents="box-none"
      style={[
        styles.container, 
        { 
          paddingBottom: insets.bottom,
          backgroundColor: theme.isDark ? '#000' : '#fff',
        }
      ]}
    >
      {/* The Monolith Background */}
      <BlurView
        intensity={Platform.OS === 'ios' ? 30 : 50}
        tint={theme.isDark ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />
      
      {/* Active Micro-Beam Indicator (Top-aligned) */}
      <View style={styles.beamTrack}>
        <Animated.View style={[
          styles.beam, 
          beamStyle,
          { backgroundColor: theme.colors.tint }
        ]} />
      </View>

      <View style={styles.navInner}>
        {state.routes.map((route: any, index: number) => (
          <TabItem
            key={route.key}
            route={route}
            navigation={navigation}
            isFocused={state.index === index}
            theme={theme}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: Platform.OS === 'ios' ? 92 : 72,
    borderTopWidth: 0.5,
    borderColor: 'rgba(128,128,128,0.1)',
    overflow: 'hidden',
  },
  beamTrack: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  beam: {
    width: 16,
    height: 3,
    borderRadius: 1.5,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  navInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginTop: 2,
  },
});
