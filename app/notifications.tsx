import React, { useState, useMemo } from 'react';
import { StyleSheet, View, ScrollView, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, Layout } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';

import { AppText } from '@/src/components/ui/app-text';
import { FintechScreen } from '@/src/components/ui/fintech-screen';
import { SurfaceCard } from '@/src/components/ui/surface-card';
import { VeloAppBar } from '@/src/components/ui/velo-app-bar';
import { useAppBootstrap } from '@/src/providers/app-provider';

type NotifCategory = 'All' | 'Transactions' | 'Security' | 'System';

interface Notification {
  id: string;
  category: NotifCategory;
  title: string;
  body: string;
  time: string;
  dateGroup: 'Today' | 'Yesterday' | 'Earlier';
  isUnread: boolean;
  icon: any;
  color: string;
  amount?: string;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    category: 'Transactions',
    title: 'Incoming Transfer',
    body: 'Remittance from Barclays UK for invoice ref #VLO-99',
    time: 'Just now',
    dateGroup: 'Today',
    isUnread: true,
    icon: 'arrow-down-circle-outline',
    color: '#22C55E',
    amount: '+$1,250.00',
  },
  {
    id: '2',
    category: 'Security',
    title: 'New Device Login',
    body: 'A Mac Studio logged in from San Francisco, US. Not you?',
    time: '42m ago',
    dateGroup: 'Today',
    isUnread: true,
    icon: 'shield-alert-outline',
    color: '#F59E0B',
  },
  {
    id: '3',
    category: 'Transactions',
    title: 'Card Transaction',
    body: 'Payment made at Starbucks Reserve, Soho.',
    time: '2h ago',
    dateGroup: 'Today',
    isUnread: false,
    icon: 'card-outline',
    color: '#3B82F6',
    amount: '-$12.40',
  },
  {
    id: '4',
    category: 'System',
    title: 'Account Verified',
    body: 'Your Tier 2 verification is complete. Limits increased.',
    time: 'Yesterday',
    dateGroup: 'Yesterday',
    isUnread: false,
    icon: 'checkmark-circle-outline',
    color: '#10B981',
  },
  {
    id: '5',
    category: 'Security',
    title: 'Password Changed',
    body: 'Security update: Your recovery email was changed.',
    time: 'Yesterday',
    dateGroup: 'Yesterday',
    isUnread: false,
    icon: 'key-outline',
    color: '#E11D48',
  },
  {
    id: '6',
    category: 'System',
    title: 'Velo v2.0 Live',
    body: 'Explore the new Horizon Dock and Neon Pulsar updates.',
    time: '2 days ago',
    dateGroup: 'Earlier',
    isUnread: false,
    icon: 'rocket-outline',
    color: '#8B5CF6',
  },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const { theme } = useAppBootstrap();
  const [activeTab, setActiveTab] = useState<NotifCategory>('All');
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const filteredNotifications = useMemo(() => {
    return activeTab === 'All' 
      ? notifications 
      : notifications.filter(n => n.category === activeTab);
  }, [activeTab, notifications]);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isUnread: false })));
  };

  const deleteNotif = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const renderGroup = (group: 'Today' | 'Yesterday' | 'Earlier') => {
    const items = filteredNotifications.filter(n => n.dateGroup === group);
    if (items.length === 0) return null;

    return (
      <View key={group} style={styles.group}>
        <AppText variant="label" tone="muted" style={styles.groupTitle}>
          {group.toUpperCase()}
        </AppText>
        {items.map((notif, index) => (
          <NotificationCard 
            key={notif.id} 
            notif={notif} 
            index={index} 
            onDelete={() => deleteNotif(notif.id)}
          />
        ))}
      </View>
    );
  };

  return (
    <FintechScreen
      header={
        <VeloAppBar 
          title="Activity" 
          subtitle="Stay updated with your pulse"
          showBack 
          rightActions={[
            { icon: 'checkmark-done-outline', onPress: markAllRead }
          ]}
        />
      }
    >
      <View style={styles.tabContainer}>
        {(['All', 'Transactions', 'Security', 'System'] as NotifCategory[]).map(tab => (
          <Pressable 
            key={tab} 
            onPress={() => setActiveTab(tab)}
            style={[
              styles.tab, 
              activeTab === tab && { backgroundColor: theme.colors.textPrimary }
            ]}
          >
            <AppText 
              variant="caption" 
              style={[
                styles.tabText, 
                activeTab === tab && { color: theme.colors.background, fontWeight: '800' }
              ]}
            >
              {tab}
            </AppText>
          </Pressable>
        ))}
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
      >
        {filteredNotifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off-outline" size={48} color={theme.colors.textMuted} />
            <AppText tone="muted">No {activeTab.toLowerCase()} notifications</AppText>
          </View>
        ) : (
          <>
            {renderGroup('Today')}
            {renderGroup('Yesterday')}
            {renderGroup('Earlier')}
          </>
        )}
      </ScrollView>
    </FintechScreen>
  );
}

function NotificationCard({ notif, index, onDelete }: { notif: Notification; index: number; onDelete: () => void }) {
  const { theme } = useAppBootstrap();
  
  return (
    <Animated.View 
      entering={FadeInDown.delay(index * 100).springify()}
      layout={Layout.springify()}
    >
      <SurfaceCard style={[styles.card, notif.isUnread && styles.unreadCard]}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: `${notif.color}15` }]}>
            <Ionicons name={notif.icon} size={22} color={notif.color} />
          </View>
          {notif.isUnread && <View style={[styles.unreadDot, { backgroundColor: theme.colors.tint }]} />}
        </View>

        <View style={styles.notifContent}>
          <View style={styles.titleRow}>
            <AppText variant="label" style={styles.title}>{notif.title}</AppText>
            {notif.amount && (
              <AppText 
                variant="label" 
                style={{ color: notif.amount.startsWith('+') ? '#22C55E' : theme.colors.textPrimary }}
              >
                {notif.amount}
              </AppText>
            )}
          </View>
          <AppText tone="muted" variant="caption" style={styles.body}>{notif.body}</AppText>
          
          <View style={styles.footerRow}>
            <AppText tone="muted" style={styles.time}>{notif.time}</AppText>
            <Pressable onPress={onDelete}>
              <Ionicons name="trash-outline" size={14} color={theme.colors.textMuted} />
            </Pressable>
          </View>
        </View>
      </SurfaceCard>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 18,
    gap: 8,
    marginBottom: 24,
    marginTop: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 4, // Align with group padding
    paddingBottom: 100,
  },
  group: {
    marginBottom: 32,
    gap: 12,
  },
  groupTitle: {
    fontSize: 11,
    letterSpacing: 1.5,
    marginBottom: 4,
    paddingHorizontal: 14,
  },
  card: {
    flexDirection: 'row',
    padding: 16,
    gap: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
  },
  unreadCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderColor: 'rgba(255,255,255,0.06)',
  },
  cardHeader: {
    position: 'relative',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#000',
  },
  notifContent: {
    flex: 1,
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  body: {
    lineHeight: 18,
    fontSize: 13,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  time: {
    fontSize: 11,
  },
  emptyState: {
    paddingVertical: 80,
    alignItems: 'center',
    gap: 12,
  },
});
