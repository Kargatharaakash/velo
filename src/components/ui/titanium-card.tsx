import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Platform, Dimensions, Text } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring,
  interpolate,
  Extrapolation,
  withDelay,
  withTiming,
  useDerivedValue,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';

import { AppText } from './app-text';
import { useAuth } from '@/src/providers/auth-provider';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = Math.min(SCREEN_WIDTH * 0.9, 420);
const CARD_HEIGHT = CARD_WIDTH * (260/420);

// Number of layers to simulate thickness
const LAYER_COUNT = 9;
const TOTAL_THICKNESS = 10;

export function TitaniumCard() {
  const { user } = useAuth();
  
  const rotateX = useSharedValue(0);
  const rotateY = useSharedValue(0);
  
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  // Card Number Animation State
  const [cardNumberText, setCardNumberText] = useState('');

  useEffect(() => {
    const full = '4532 8812 0034 5592';
    let i = 0;
    const timer = setTimeout(() => {
      const interval = setInterval(() => {
        if (i < full.length) {
          setCardNumberText(full.substring(0, i + 1));
          i++;
        } else {
          clearInterval(interval);
        }
      }, 65);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const gesture = Gesture.Pan()
    .onBegin(() => {
      startX.value = rotateY.value;
      startY.value = rotateX.value;
    })
    .onUpdate((event) => {
      const sensitivity = 0.6;
      rotateY.value = startX.value + (event.translationX * sensitivity);
      rotateX.value = startY.value - (event.translationY * sensitivity);
    })
    .onEnd(() => {
      // Persist the position with a smooth spring settle
      rotateX.value = withSpring(rotateX.value, { damping: 25, stiffness: 100 });
      rotateY.value = withSpring(rotateY.value, { damping: 25, stiffness: 100 });
    });

  const baseAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { perspective: 2500 },
        { rotateX: `${rotateX.value}deg` },
        { rotateY: `${rotateY.value}deg` },
      ],
    };
  });

  return (
    <View style={styles.container}>
      <GestureDetector gesture={gesture}>
        <View style={styles.cardContainer}>
          
          {/* 3D THICKNESS LAYERS 
              We simulate translateZ by applying a slight translateX/Y offset 
              based on the rotation and layer index. 
          */}
          {Array.from({ length: LAYER_COUNT }).map((_, i) => (
            <EdgeLayer 
              key={i} 
              index={i - Math.floor(LAYER_COUNT / 2)} 
              rotateX={rotateX} 
              rotateY={rotateY} 
            />
          ))}

          {/* FRONT FACE (TOP) */}
          <FaceLayer 
            side="front" 
            rotateX={rotateX} 
            rotateY={rotateY} 
            name={user?.name || 'ALEXANDER R. VANCE'} 
            cardNumber={cardNumberText}
          />

          {/* BACK FACE (BOTTOM / REVERSED) */}
          <FaceLayer 
            side="back" 
            rotateX={rotateX} 
            rotateY={rotateY} 
            name={user?.name || 'ALEXANDER R. VANCE'} 
            cardNumber={cardNumberText}
          />

        </View>
      </GestureDetector>
    </View>
  );
}

function EdgeLayer({ index, rotateX, rotateY }: { index: number; rotateX: any; rotateY: any }) {
  const animatedStyle = useAnimatedStyle(() => {
    // Correctly simulate depth by offsetting each layer based on trignometry
    // Since we can't use translateZ, we use translateX/Y to projection the depth
    const radY = (rotateY.value * Math.PI) / 180;
    const radX = (rotateX.value * Math.PI) / 180;
    
    // Depth projection formula: offset = z * sin(angle)
    const offsetX = Math.sin(radY) * index * 0.8;
    const offsetY = -Math.sin(radX) * index * 0.8;

    return {
      transform: [
        { perspective: 2500 },
        { rotateX: `${rotateX.value}deg` },
        { rotateY: `${rotateY.value}deg` },
        { translateX: offsetX },
        { translateY: offsetY },
      ],
      zIndex: 5 + index,
    };
  });

  return <Animated.View style={[styles.layer, styles.cardEdge, animatedStyle]} />;
}

function FaceLayer({ 
  side, 
  rotateX, 
  rotateY, 
  name, 
  cardNumber 
}: { 
  side: 'front' | 'back'; 
  rotateX: any; 
  rotateY: any; 
  name: string;
  cardNumber: string;
}) {
  const animatedStyle = useAnimatedStyle(() => {
    const radY = (rotateY.value * Math.PI) / 180;
    const radX = (rotateX.value * Math.PI) / 180;
    
    // Position front and back faces at the top and bottom of the stack
    const zOffset = side === 'front' ? 5 : -5;
    const offsetX = Math.sin(radY) * zOffset * 0.8;
    const offsetY = -Math.sin(radX) * zOffset * 0.8;

    // Calculate visibility: check BOTH axes
    // Each axis independently can flip the card. Two flips = back to front (XOR).
    const normalizedY = ((rotateY.value % 360) + 360) % 360;
    const normalizedX = ((rotateX.value % 360) + 360) % 360;
    const flippedByY = normalizedY > 90 && normalizedY < 270;
    const flippedByX = normalizedX > 90 && normalizedX < 270;
    // XOR: flipped by one axis = back visible, flipped by both = front visible again
    const isFrontVisible = flippedByY === flippedByX;
    const isVisible = side === 'front' ? isFrontVisible : !isFrontVisible;

    return {
      opacity: isVisible ? 1 : 0,
      zIndex: side === 'front' ? (isFrontVisible ? 20 : 0) : (!isFrontVisible ? 20 : 0),
      transform: [
        { perspective: 2500 },
        { rotateX: `${rotateX.value}deg` },
        { rotateY: `${rotateY.value + (side === 'back' ? 180 : 0)}deg` },
        { translateX: offsetX },
        { translateY: offsetY },
      ],
    };
  });

  const shineStyle = useAnimatedStyle(() => {
    const radY = (rotateY.value * Math.PI) / 180;
    const radX = (rotateX.value * Math.PI) / 180;
    
    // Mirror light for back face
    const multiplier = side === 'front' ? 1 : -1;

    return {
      transform: [
        { translateX: interpolate(Math.sin(radY * multiplier), [-1, 1], [-250, 250]) },
        { translateY: interpolate(Math.sin(radX), [-1, 1], [250, -250]) },
      ],
    };
  });

  // Card number is now passed as a prop (animated via useState in parent)

  return (
    <Animated.View style={[styles.layer, styles.cardFace, animatedStyle]}>
       {/* Background Metal */}
       <LinearGradient
        colors={['#1a1a1c', '#2c2c2e', '#1a1a1c']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      {/* Brushed Texture Simulation */}
      <View style={styles.brushedTexture} />

      {/* Dynamic Shine Layer */}
      <Animated.View style={[styles.cardShine, shineStyle]}>
        <LinearGradient
          colors={['transparent', 'rgba(255, 255, 255, 0.4)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <View style={styles.faceBounds}>
        {side === 'front' ? (
          <FrontUI name={name} number={cardNumber} />
        ) : (
          <BackUI />
        )}
      </View>
    </Animated.View>
  );
}

function FrontUI({ name, number }: { name: string; number: string }) {
  return (
    <View style={styles.faceContent}>
      <View style={styles.flexRowBetween}>
        <View style={styles.chip}>
          <LinearGradient
            colors={['#b88a44', '#ecd3a5', '#b88a44']}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          {/* Chip circuit lines */}
          <View style={styles.chipLineH} />
          <View style={styles.chipLineV} />
          <View style={styles.chipPadLeft} />
          <View style={styles.chipPadRight} />
          <View style={styles.chipInset} />
        </View>
        <View style={styles.brand}>
          <Text style={styles.brandTitle}>TITANIUM</Text>
        </View>
      </View>

      <View style={styles.middleSection}>
        <Text style={styles.fieldLabel}>CARD NUMBER</Text>
        <Text style={styles.cardNumberText}>{number}</Text>
      </View>

      <View style={styles.flexRowBetween}>
        <View>
          <Text style={styles.fieldLabel}>CARD HOLDER</Text>
          <Text style={styles.valueText}>{name.toUpperCase()}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.fieldLabel}>EXPIRES</Text>
          <Text style={styles.valueText}>12 / 28</Text>
        </View>
      </View>
    </View>
  );
}

function BackUI() {
  return (
    <View style={styles.backContainer}>
      <View style={styles.magStrip} />
      
      <View style={styles.sigRow}>
        <View style={styles.sigArea}>
          <View style={styles.cvvBox}>
            <AppText style={styles.cvvText}>822</AppText>
          </View>
        </View>
        <AppText style={styles.backDisclaimer}>Authorized Signature • Not Valid Unless Signed</AppText>
      </View>

      <View style={styles.backFooter}>
        <AppText style={styles.legalSmallPrint}>
          This card is property of Titanium Bank. If found, please return to any Titanium branch.
          Issued subject to the terms and conditions of the cardholder agreement.
        </AppText>
      </View>
    </View>
  );
}

// AnimatedText and StarIcon removed - card number uses plain Text, star was useless square

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContainer: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
  },
  layer: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  cardEdge: {
    backgroundColor: '#9ca3af',
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  cardFace: {
    overflow: 'hidden',
    backgroundColor: '#111',
  },
  brushedTexture: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.05,
    backgroundColor: '#333',
  },
  cardShine: {
    position: 'absolute',
    width: '400%',
    height: '400%',
    top: '-150%',
    left: '-150%',
  },
  faceBounds: {
    flex: 1,
    padding: 24,
  },
  faceContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  flexRowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chip: {
    width: 46,
    height: 34,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  chipLineH: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  chipLineV: {
    position: 'absolute',
    left: '38%',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  chipPadLeft: {
    position: 'absolute',
    left: 3,
    top: 6,
    bottom: 6,
    width: 12,
    borderRadius: 2,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.12)',
  },
  chipPadRight: {
    position: 'absolute',
    right: 3,
    top: 8,
    bottom: 8,
    width: 10,
    borderRadius: 2,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.10)',
  },
  chipInset: {
    position: 'absolute',
    left: '38%',
    top: 6,
    width: 14,
    height: 22,
    borderRadius: 3,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.12)',
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  brandTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#fff',
  },
  middleSection: {
    marginTop: 10,
  },
  fieldLabel: {
    fontSize: 9,
    letterSpacing: 1.5,
    marginBottom: 4,
    color: 'rgba(255,255,255,0.45)',
    fontWeight: '600',
  },
  cardNumberText: {
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    fontSize: 18,
    letterSpacing: 3,
    color: '#fff',
    fontWeight: '600',
  },
  valueText: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 1,
    color: 'rgba(255,255,255,0.95)',
  },

  // BACK FACE STYLES
  backContainer: {
    flex: 1,
  },
  magStrip: {
    width: '100%',
    height: 44,
    backgroundColor: '#050505',
    marginTop: 16,
  },
  sigRow: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  sigArea: {
    width: '85%',
    height: 36,
    backgroundColor: '#f8f8f8',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 10,
    overflow: 'hidden',
  },
  cvvBox: {
    backgroundColor: '#fff',
    padding: 2,
    borderRadius: 2,
  },
  cvvText: {
    fontFamily: 'monospace',
    color: '#111',
    fontSize: 12,
    fontWeight: '700',
    fontStyle: 'italic',
  },
  backDisclaimer: {
    fontSize: 7,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 6,
    textTransform: 'uppercase',
  },
  backFooter: {
    position: 'absolute',
    bottom: 20,
    width: '100%',
    paddingHorizontal: 24,
  },
  legalSmallPrint: {
    fontSize: 6,
    color: 'rgba(255,255,255,0.3)',
    textAlign: 'center',
    lineHeight: 8,
  },
});
