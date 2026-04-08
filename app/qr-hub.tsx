import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Pressable, Dimensions, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { 
  FadeIn, 
  FadeInDown, 
  useAnimatedStyle, 
  useSharedValue, 
  withRepeat, 
  withSequence, 
  withTiming,
} from 'react-native-reanimated';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';

import { AppText } from '@/src/components/ui/app-text';
import { FintechScreen } from '@/src/components/ui/fintech-screen';
import { VeloAppBar } from '@/src/components/ui/velo-app-bar';
import { useAppBootstrap } from '@/src/providers/app-provider';
import { SurfaceCard } from '@/src/components/ui/surface-card';
import Svg, { Rect, Path, G } from 'react-native-svg';

const { width } = Dimensions.get('window');
const SCAN_SIZE = width * 0.75;

export default function QRHubScreen() {
  const router = useRouter();
  const { theme } = useAppBootstrap();
  const [mode, setMode] = useState<'scan' | 'code'>('scan');
  const [torch, setTorch] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanned, setIsScanned] = useState(false);

  // Animation for the scanning line
  const translateY = useSharedValue(0);
  
  useEffect(() => {
    if (mode === 'scan') {
      translateY.value = withRepeat(
        withSequence(
          withTiming(SCAN_SIZE - 4, { duration: 2000 }),
          withTiming(0, { duration: 2000 })
        ),
        -1,
        false
      );
    }
  }, [mode]);

  const scanLineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: mode === 'scan' ? 1 : 0,
  }));

  const handleBarcodeScanned = async (result: BarcodeScanningResult) => {
    if (isScanned) return;
    setIsScanned(true);
    
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Intelligent Routing: In a real app, 'result.data' would contain a user ID or payment URI
    // For this build, we navigate to the send screen with a simulated recipient context
    Alert.alert(
      "Recipient Identified",
      `Payment target: ${result.data}\nContinuing to secure transfer...`,
      [{ 
        text: "Continue", 
        onPress: () => router.push('/(tabs)/send') 
      }]
    );

    // Reset scan state after a delay or on return
    setTimeout(() => setIsScanned(false), 2000);
  };

  const handleCopyLink = async () => {
    await Clipboard.setStringAsync('https://velo.me/alex_k');
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Copied', 'Your Velo payment link is ready to share.');
  };

  if (!permission) {
    return <FintechScreen><View style={styles.center}><AppText>Requesting camera access...</AppText></View></FintechScreen>;
  }

  if (!permission.granted && mode === 'scan') {
    return (
      <FintechScreen>
        <View style={styles.permissionContainer}>
          <View style={[styles.iconBox, { backgroundColor: theme.colors.surfaceSoft }]}>
            <Ionicons name="camera-outline" size={40} color={theme.colors.textPrimary} />
          </View>
          <AppText variant="title" style={styles.permTitle}>Camera Access Required</AppText>
          <AppText tone="muted" style={styles.permDesc}>
            Velo needs camera access to scan QR codes for instant, zero-click payments.
          </AppText>
          <Pressable 
            onPress={requestPermission}
            style={[styles.permBtn, { backgroundColor: theme.colors.textPrimary }]}
          >
            <AppText style={{ color: theme.colors.background, fontWeight: '800' }}>Enable Camera</AppText>
          </Pressable>
        </View>
      </FintechScreen>
    );
  }

  return (
    <FintechScreen
      header={
        <VeloAppBar 
          title={mode === 'scan' ? "Scan to Pay" : "My Velo Code"} 
          showBack 
          rightActions={[
            { 
              icon: mode === 'scan' ? (torch ? 'flash' : 'flash-outline') : 'share-outline', 
              onPress: () => mode === 'scan' ? setTorch(!torch) : {} 
            }
          ]}
        />
      }
    >
      <View style={styles.container}>
        
        {/* Mode Switcher */}
        <View style={[styles.tabBar, { backgroundColor: theme.colors.surfaceSoft }]}>
          <Pressable 
            onPress={() => setMode('scan')}
            style={[styles.tab, mode === 'scan' && { backgroundColor: theme.colors.textPrimary }]}
          >
            <AppText 
              variant="label" 
              style={{ color: mode === 'scan' ? theme.colors.background : theme.colors.textMuted }}
            >
              Scan
            </AppText>
          </Pressable>
          <Pressable 
            onPress={() => setMode('code')}
            style={[styles.tab, mode === 'code' && { backgroundColor: theme.colors.textPrimary }]}
          >
            <AppText 
              variant="label" 
              style={{ color: mode === 'code' ? theme.colors.background : theme.colors.textMuted }}
            >
              My Code
            </AppText>
          </Pressable>
        </View>

        {mode === 'scan' ? (
          <Animated.View entering={FadeIn} style={styles.scanView}>
            <View style={styles.finderContainer}>
              <View style={[styles.finder, { borderColor: theme.colors.border }]}>
                {/* Real Camera View */}
                <CameraView
                  style={StyleSheet.absoluteFill}
                  facing="back"
                  enableTorch={torch}
                  onBarcodeScanned={handleBarcodeScanned}
                  barcodeScannerSettings={{
                    barcodeTypes: ['qr'],
                  }}
                />

                {/* Overlays */}
                <View style={styles.overlay}>
                   {/* Corners */}
                  <View style={[styles.corner, styles.topLeft, { borderColor: theme.colors.tint }]} />
                  <View style={[styles.corner, styles.topRight, { borderColor: theme.colors.tint }]} />
                  <View style={[styles.corner, styles.bottomLeft, { borderColor: theme.colors.tint }]} />
                  <View style={[styles.corner, styles.bottomRight, { borderColor: theme.colors.tint }]} />
                  
                  {/* Scan Line */}
                  <Animated.View style={[styles.scanLine, { backgroundColor: theme.colors.tint }, scanLineStyle]} />
                </View>
              </View>
            </View>

            <View style={styles.scanInfo}>
              <AppText tone="muted" style={styles.centerText}>
                Align the QR code within the frame to start a secure transfer.
              </AppText>
            </View>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInDown.springify()} style={styles.codeView}>
            <SurfaceCard style={styles.qrCard}>
              <View style={styles.qrHeader}>
                <View style={[styles.avatar, { backgroundColor: theme.colors.tint }]}>
                  <AppText style={styles.avatarText}>A</AppText>
                </View>
                <View>
                  <AppText variant="label">Alex Kargathara</AppText>
                  <AppText tone="muted" variant="caption">velo.me/alex_k</AppText>
                </View>
              </View>

              <View style={styles.qrContainer}>
                {/* Custom Svg QR Placeholder */}
                <Svg width={200} height={200} viewBox="0 0 100 100">
                  <G fill={theme.colors.textPrimary}>
                    <Rect x="0" y="0" width="25" height="25" rx="4" />
                    <Rect x="5" y="5" width="15" height="15" fill="#fff" rx="2" />
                    <Rect x="9" y="9" width="7" height="7" rx="1" />

                    <Rect x="75" y="0" width="25" height="25" rx="4" />
                    <Rect x="80" y="5" width="15" height="15" fill="#fff" rx="2" />
                    <Rect x="84" y="9" width="7" height="7" rx="1" />

                    <Rect x="0" y="75" width="25" height="25" rx="4" />
                    <Rect x="5" y="80" width="15" height="15" fill="#fff" rx="2" />
                    <Rect x="9" y="84" width="7" height="7" rx="1" />

                    <Rect x="30" y="0" width="10" height="5" rx="1" />
                    <Rect x="30" y="10" width="5" height="15" rx="1" />
                    <Rect x="40" y="5" width="20" height="5" rx="1" />
                    <Rect x="65" y="0" width="5" height="20" rx="1" />
                    <Rect x="30" y="30" width="40" height="5" rx="1" />
                    <Rect x="0" y="30" width="20" height="10" rx="1" />
                    <Rect x="80" y="30" width="20" height="10" rx="1" />
                    <Rect x="30" y="40" width="5" height="20" rx="1" />
                    <Rect x="40" y="40" width="20" height="20" rx="4" />
                    <Path d="M45 45 L50 55 L55 45" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    
                    <Rect x="65" y="40" width="10" height="10" rx="2" />
                    <Rect x="0" y="50" width="10" height="20" rx="2" />
                    <Rect x="15" y="50" width="10" height="5" rx="1" />
                    <Rect x="80" y="50" width="20" height="25" rx="2" />
                    <Rect x="30" y="65" width="30" height="10" rx="2" />
                    <Rect x="65" y="65" width="10" height="25" rx="2" />
                    <Rect x="30" y="80" width="10" height="20" rx="2" />
                    <Rect x="45" y="80" width="15" height="15" rx="2" />
                  </G>
                </Svg>
              </View>

              <AppText tone="muted" style={styles.qrPrompt}>
                Others can scan this to pay you instantly based on global real-time rates.
              </AppText>
            </SurfaceCard>

            <Pressable onPress={handleCopyLink} style={styles.copyBtn}>
              <Ionicons name="copy-outline" size={18} color={theme.colors.textMuted} />
              <AppText tone="muted" variant="label">Copy Payment Link</AppText>
            </Pressable>
          </Animated.View>
        )}
      </View>
    </FintechScreen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    padding: 6,
    borderRadius: 24,
    width: '100%',
    marginBottom: 40,
    marginTop: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 20,
  },
  scanView: {
    width: '100%',
    alignItems: 'center',
  },
  finderContainer: {
    width: SCAN_SIZE,
    height: SCAN_SIZE,
    marginBottom: 40,
  },
  finder: {
    width: '100%',
    height: '100%',
    borderRadius: 36,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000',
    borderWidth: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  corner: {
    position: 'absolute',
    width: 46,
    height: 46,
    borderWidth: 5,
  },
  topLeft: {
    top: -2,
    left: -2,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopLeftRadius: 36,
  },
  topRight: {
    top: -2,
    right: -2,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
    borderTopRightRadius: 36,
  },
  bottomLeft: {
    bottom: -2,
    left: -2,
    borderRightWidth: 0,
    borderTopWidth: 0,
    borderBottomLeftRadius: 36,
  },
  bottomRight: {
    bottom: -2,
    right: -2,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderBottomRightRadius: 36,
  },
  scanLine: {
    width: '100%',
    height: 3,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 10,
  },
  scanInfo: {
    width: '100%',
    alignItems: 'center',
  },
  centerText: {
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 22,
  },
  codeView: {
    width: '100%',
    alignItems: 'center',
    gap: 24,
  },
  qrCard: {
    width: '100%',
    padding: 32,
    alignItems: 'center',
    gap: 32,
    borderRadius: 36,
  },
  qrHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    width: '100%',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#000',
    fontWeight: '900',
    fontSize: 20,
  },
  qrContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 26,
  },
  qrPrompt: {
    textAlign: 'center',
    lineHeight: 20,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    gap: 24,
  },
  iconBox: {
    width: 100,
    height: 100,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permTitle: {
    textAlign: 'center',
  },
  permDesc: {
    textAlign: 'center',
    lineHeight: 22,
  },
  permBtn: {
    width: '100%',
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
});
