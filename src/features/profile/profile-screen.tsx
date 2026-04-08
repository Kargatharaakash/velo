import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { AppText } from '@/src/components/ui/app-text';
import { FintechScreen } from '@/src/components/ui/fintech-screen';
import { VeloAppBar } from '@/src/components/ui/velo-app-bar';
import { SurfaceCard } from '@/src/components/ui/surface-card';
import { useAppBootstrap } from '@/src/providers/app-provider';
import { useAuth } from '@/src/providers/auth-provider';

export function ProfileScreen() {
  const router = useRouter();
  const { theme } = useAppBootstrap();
  const { user, logout } = useAuth();
  
  const name = user?.name || 'Velo User';
  const email = user?.email || 'user@velo.com';

  return (
    <FintechScreen
      header={
        <VeloAppBar 
          title="Profile" 
          subtitle="Manage your personal information" 
          rightActions={[
            { icon: 'settings-outline', onPress: () => router.push('/settings') }
          ]}
        />
      }
    >

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.avatarSection}>
          <View style={[styles.avatarContainer, { borderColor: theme.colors.tint }]}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80' }} 
              style={styles.avatar} 
            />
            <Pressable style={[styles.editBadge, { backgroundColor: theme.colors.tint }]}>
              <Ionicons name="camera" size={16} color="#000" />
            </Pressable>
          </View>
          <AppText variant="section" style={styles.userName}>{name}</AppText>
          <AppText tone="muted" variant="caption">{email}</AppText>
        </View>

        <SurfaceCard style={styles.infoCard}>
          <View style={styles.cardHeader}>
            <AppText variant="label" tone="muted">PRO DETAILS</AppText>
            <Pressable onPress={() => router.push('/edit-profile')}>
              <AppText tone="accent" variant="label">Edit</AppText>
            </Pressable>
          </View>

          <View style={styles.inputGroup}>
            <AppText tone="muted" variant="caption">Full Name</AppText>
            <AppText style={styles.infoValue}>{name}</AppText>
          </View>

          <View style={styles.inputGroup}>
            <AppText tone="muted" variant="caption">Email Address</AppText>
            <AppText style={styles.infoValue}>{email}</AppText>
          </View>
        </SurfaceCard>

        <SurfaceCard style={styles.card}>
          <Pressable style={styles.row}>
            <View style={styles.rowLabel}>
              <Ionicons name="shield-checkmark-outline" size={20} color={theme.colors.textMuted} />
              <AppText>Account Security</AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.colors.textMuted} />
          </Pressable>
          <View style={styles.divider} />
          <Pressable style={styles.row}>
            <View style={styles.rowLabel}>
              <Ionicons name="notifications-outline" size={20} color={theme.colors.textMuted} />
              <AppText>Notifications</AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.colors.textMuted} />
          </Pressable>
        </SurfaceCard>

        <View style={styles.footer}>
          <Pressable 
            onPress={() => logout()}
            style={({ pressed }) => [
              styles.logoutBtn,
              { backgroundColor: `${theme.colors.expense}15`, opacity: pressed ? 0.8 : 1 }
            ]}
          >
            <AppText style={{ color: theme.colors.expense, fontWeight: '700' }}>Sign Out</AppText>
          </Pressable>
          <AppText tone="muted" variant="caption">Void & Neon v1.0.6</AppText>
        </View>
      </ScrollView>
    </FintechScreen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  avatarSection: {
    alignItems: 'center',
    marginVertical: 32,
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    padding: 4,
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
  },
  editBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#000',
  },
  userName: {
    fontSize: 24,
    marginBottom: 4,
  },
  infoCard: {
    padding: 24,
    gap: 20,
    marginBottom: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  inputGroup: {
    gap: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  input: {
    fontSize: 16,
    fontWeight: '600',
    borderBottomWidth: 1,
    paddingVertical: 4,
  },
  card: {
    padding: 12,
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
  },
  rowLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginHorizontal: 12,
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
    gap: 12,
  },
  logoutBtn: {
    height: 64,
    width: '100%',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
