import React from 'react';
import { StyleSheet, View, ScrollView, Pressable, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { AppText } from '@/src/components/ui/app-text';
import { FintechScreen } from '@/src/components/ui/fintech-screen';
import { SurfaceCard } from '@/src/components/ui/surface-card';
import { useAppBootstrap } from '@/src/providers/app-provider';
import { useAuth } from '@/src/providers/auth-provider';

export default function SettingsScreen() {
  const router = useRouter();
  const { theme, themePreference, setThemePreference } = useAppBootstrap();
  const { logout } = useAuth();

  const handleLogout = async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Logout", 
          style: "destructive", 
          onPress: async () => {
             await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
             logout();
          } 
        }
      ]
    );
  };

  return (
    <FintechScreen>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={theme.colors.textPrimary} />
        </Pressable>
        <AppText variant="label" style={styles.headerTitle}>Settings</AppText>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <AppText variant="caption" tone="muted" style={styles.sectionLabel}>PREFERENCES</AppText>
          <SurfaceCard style={styles.card}>
            <ThemeDropdown 
              current={themePreference} 
              onPress={() => {
                const modes: any[] = ['light', 'dark', 'system'];
                const next = modes[(modes.indexOf(themePreference) + 1) % modes.length];
                setThemePreference(next);
              }} 
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
            <SettingsItem 
              icon="notifications-outline" 
              label="Notification Settings" 
              onPress={() => {}} 
            />
          </SurfaceCard>
        </View>

        <View style={styles.section}>
          <AppText variant="caption" tone="muted" style={styles.sectionLabel}>SECURITY & PRIVACY</AppText>
          <SurfaceCard style={styles.card}>
            <SettingsItem 
              icon="lock-closed-outline" 
              label="Security Pin" 
              onPress={() => {}} 
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
            <SettingsItem 
              icon="eye-off-outline" 
              label="Privacy Settings" 
              onPress={() => {}} 
            />
          </SurfaceCard>
        </View>

        <View style={styles.section}>
          <AppText variant="caption" tone="muted" style={styles.sectionLabel}>SUPPORT</AppText>
          <SurfaceCard style={styles.card}>
            <SettingsItem 
              icon="help-circle-outline" 
              label="Help & FAQ" 
              onPress={() => {}} 
            />
            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
            <SettingsItem 
              icon="chatbubble-outline" 
              label="Contact Support" 
              onPress={() => {}} 
            />
          </SurfaceCard>
        </View>

        <Pressable 
          onPress={handleLogout}
          style={({ pressed }) => [styles.logoutBtn, { opacity: pressed ? 0.7 : 1 }]}
        >
          <Ionicons name="log-out-outline" size={20} color="#E11D48" />
          <AppText style={styles.logoutText}>Log Out</AppText>
        </Pressable>
      </ScrollView>
    </FintechScreen>
  );
}

function ThemeDropdown({ current, onPress }: any) {
  const { theme } = useAppBootstrap();
  const label = current.charAt(0).toUpperCase() + current.slice(1);
  const icon = current === 'light' ? 'sunny-outline' : current === 'dark' ? 'moon-outline' : 'settings-outline';

  return (
    <Pressable 
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.item, { opacity: pressed ? 0.6 : 1 }]}
    >
      <View style={styles.itemLeft}>
        <View style={[styles.iconContainer, { backgroundColor: `${theme.colors.tint}10` }]}>
          <Ionicons name="brush-outline" size={20} color={theme.colors.tint} />
        </View>
        <AppText variant="label" style={styles.itemLabel}>App Theme</AppText>
      </View>
      <View style={styles.itemRight}>
        <AppText variant="caption" tone="muted" style={styles.currentValue}>{label}</AppText>
        <Ionicons name="chevron-down" size={16} color={theme.colors.textMuted} />
      </View>
    </Pressable>
  );
}

function SettingsItem({ icon, label, onPress }: any) {
  const { theme } = useAppBootstrap();
  return (
    <Pressable 
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.item, { opacity: pressed ? 0.6 : 1 }]}
    >
      <View style={styles.itemLeft}>
        <View style={[styles.iconContainer, { backgroundColor: `${theme.colors.tint}10` }]}>
          <Ionicons name={icon} size={20} color={theme.colors.tint} />
        </View>
        <AppText variant="label" style={styles.itemLabel}>{label}</AppText>
      </View>
      <Ionicons name="chevron-forward" size={18} color={theme.colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    marginBottom: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  content: {
    paddingBottom: 40,
    gap: 24,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    paddingLeft: 4,
    fontWeight: '700',
    letterSpacing: 1,
  },
  card: {
    padding: 0,
    overflow: 'hidden',
    borderRadius: 20,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemLabel: {
    fontSize: 15,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currentValue: {
    fontWeight: '600',
    fontSize: 14,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    paddingVertical: 16,
  },
  logoutText: {
    color: '#E11D48',
    fontSize: 16,
    fontWeight: '700',
  },
});
