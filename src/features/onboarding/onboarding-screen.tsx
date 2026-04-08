import React, { useState, useRef } from 'react';
import { StyleSheet, View, FlatList, Dimensions, Image, Pressable, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  FadeIn, 
  FadeInDown, 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring,
  interpolate,
  useAnimatedScrollHandler,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/src/components/ui/app-text';
import { useAppBootstrap } from '@/src/providers/app-provider';
import { useAuth } from '@/src/providers/auth-provider';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    title: 'Global Reach',
    subtitle: 'Send money to 180+ countries with the speed of light.',
    image: require('@/src/assets/images/onboarding_global_reach.jpg'),
    color: '#3B82F6',
  },
  {
    id: '2',
    title: 'The Real Rate',
    subtitle: 'No hidden fees. Just the mid-market exchange rate, always.',
    image: require('@/src/assets/images/onboarding_financial_speed.jpg'),
    color: '#EAB308',
  },
  {
    id: '3',
    title: 'Total Control',
    subtitle: 'Your global wealth, centralized and protected by Velo.',
    image: require('@/src/assets/images/onboarding_total_control.jpg'),
    color: '#22C55E',
  },
];

export function OnboardingScreen() {
  const router = useRouter();
  const { theme } = useAppBootstrap();
  const { completeOnboarding } = useAuth();
  const scrollX = useSharedValue(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      completeOnboarding();
    }
  };

  const handleSkip = () => {
    completeOnboarding();
  };

  const renderItem = ({ item, index }: { item: typeof SLIDES[0], index: number }) => {
    return (
      <View style={[styles.slide, { width }]}>
        <Animated.View entering={FadeIn.delay(200).duration(800)} style={styles.imageContainer}>
          <Image source={item.image} style={styles.image} resizeMode="cover" />
          <View style={[styles.imageOverlay, { backgroundColor: 'rgba(0,0,0,0.4)' }]} />
        </Animated.View>
        
        <View style={styles.textContainer}>
          <Animated.View entering={FadeInDown.delay(400).springify()}>
            <AppText variant="hero" style={styles.title}>{item.title}</AppText>
            <AppText tone="muted" style={styles.subtitle}>{item.subtitle}</AppText>
          </Animated.View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: '#000' }]}>
      <Animated.FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
      />

      <SafeAreaView edges={['bottom', 'top']} style={styles.overlay}>
        <View style={styles.topRow}>
          <AppText style={styles.brand}>VELO</AppText>
          <Pressable onPress={handleSkip}>
            <AppText tone="muted" variant="label">Skip</AppText>
          </Pressable>
        </View>

        <View style={styles.bottomContainer}>
          <View style={styles.pagination}>
            {SLIDES.map((_, i) => (
              <View 
                key={i} 
                style={[
                  styles.dot, 
                  { backgroundColor: i === currentIndex ? '#fff' : 'rgba(255,255,255,0.2)' },
                  i === currentIndex && { width: 24 }
                ]} 
              />
            ))}
          </View>

          <Pressable 
            onPress={handleNext}
            style={({ pressed }) => [
              styles.nextBtn, 
              { backgroundColor: '#fff', opacity: pressed ? 0.9 : 1 }
            ]}
          >
            <AppText style={styles.nextText}>
              {currentIndex === SLIDES.length - 1 ? 'Get Started' : 'Next'}
            </AppText>
            <Ionicons name="arrow-forward" size={18} color="#000" />
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  slide: {
    flex: 1,
  },
  imageContainer: {
    height: height * 0.6,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  textContainer: {
    padding: 32,
    marginTop: -40,
    backgroundColor: '#000',
    flex: 1,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
  },
  title: {
    fontSize: 40,
    lineHeight: 48,
    marginBottom: 16,
    color: '#fff',
  },
  subtitle: {
    fontSize: 18,
    lineHeight: 28,
    opacity: 0.6,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    padding: 24,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
  },
  brand: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 2,
    color: '#fff',
  },
  bottomContainer: {
    gap: 32,
    paddingBottom: 20,
  },
  pagination: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    height: 4,
    width: 12,
    borderRadius: 2,
  },
  nextBtn: {
    height: 64,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  nextText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '800',
  },
});
