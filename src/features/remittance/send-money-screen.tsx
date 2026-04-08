import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { AppText } from '@/src/components/ui/app-text';
import { FintechScreen } from '@/src/components/ui/fintech-screen';
import { VeloAppBar } from '@/src/components/ui/velo-app-bar';
import { SurfaceCard } from '@/src/components/ui/surface-card';
import { useAppBootstrap } from '@/src/providers/app-provider';
import { useSQLiteContext } from '@/src/lib/sqlite';
import { saveTransaction } from '@/src/storage/repositories/transaction-repository';
import { todayStorageDate } from '@/src/lib/date';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown, Layout } from 'react-native-reanimated';

const RECIPIENTS = [
  { id: '1', name: 'Zoya', color: '#FF3366', initials: 'ZY' },
  { id: '2', name: 'Aakash', color: '#00E5FF', initials: 'AK' },
  { id: '3', name: 'Sarah', color: '#FFD600', initials: 'SR' },
  { id: '4', name: 'Mark', color: '#7C4DFF', initials: 'MK' },
];

export function SendMoneyScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { theme, bumpRefreshToken } = useAppBootstrap();
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [selectedRecipient, setSelectedRecipient] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const exchangeRate = currency === 'USD' ? 1.0 : 83.45;
  const targetCurrency = currency === 'USD' ? 'INR' : 'USD';

  const handleSend = async () => {
    if (!amount || !selectedRecipient) return;
    
    setIsSending(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Mock processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      const recipient = RECIPIENTS.find(r => r.id === selectedRecipient);
      const amountMinor = Math.round(parseFloat(amount) * 100);
      
      await saveTransaction(db, {
        type: 'expense',
        amountMinor,
        categoryId: 'remittance',
        occurredAt: todayStorageDate(),
        note: `Sent to ${recipient?.name}`,
      });

      bumpRefreshToken();
      setIsSuccess(true);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSending(false);
    }
  };

  if (isSuccess) {
    const recipient = RECIPIENTS.find(r => r.id === selectedRecipient);
    return (
      <FintechScreen>
        <Animated.View 
          entering={FadeIn.duration(600)}
          style={styles.successContainer}
        >
          <Animated.View entering={FadeInDown.delay(200)} style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={100} color={theme.colors.tint} />
          </Animated.View>
          
          <AppText variant="hero" style={styles.successTitle}>Transfer Successful</AppText>
          <AppText tone="muted" style={styles.successSubtitle}>
            You sent {amount} {currency} to {recipient?.name}
          </AppText>

          <View style={[
            styles.receiptCard, 
            { 
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            }
          ]}>
            <View style={styles.receiptRow}>
              <AppText tone="muted">Transaction ID</AppText>
              <AppText variant="label">#TXN-{Math.floor(Math.random() * 1000000)}</AppText>
            </View>
            <View style={styles.receiptRow}>
              <AppText tone="muted">Status</AppText>
              <AppText variant="label" tone="accent">Completed</AppText>
            </View>
          </View>

          <Pressable 
            onPress={() => {
              setIsSuccess(false);
              setAmount('');
              setSelectedRecipient(null);
            }}
            style={[styles.doneBtn, { backgroundColor: theme.colors.tint }]}
          >
            <AppText style={styles.sendBtnText}>Done</AppText>
          </Pressable>
        </Animated.View>
      </FintechScreen>
    );
  }

  return (
    <FintechScreen
      header={<VeloAppBar title="Send Money" subtitle="Global transfers" rightActions={[{ icon: 'qr-code-outline', onPress: () => router.push('/qr-hub') }]} />}
    >

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <SurfaceCard style={styles.amountCard}>
          <View style={styles.currencyRow}>
            <Pressable 
              onPress={() => setCurrency(currency === 'USD' ? 'INR' : 'USD')}
              style={[styles.currencyBadge, { backgroundColor: theme.colors.backgroundElevated }]}
            >
              <AppText variant="label">{currency}</AppText>
              <Ionicons name="chevron-down" size={14} color={theme.colors.textMuted} style={{ marginLeft: 4 }} />
            </Pressable>
            <AppText tone="muted" variant="caption">YOU SEND</AppText>
          </View>
          
          <TextInput
            autoFocus
            keyboardType="numeric"
            placeholder="0.00"
            placeholderTextColor={theme.isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.1)"}
            style={[styles.amountInput, { color: theme.colors.textPrimary }]}
            value={amount}
            onChangeText={setAmount}
          />

          <View style={[styles.divider, { backgroundColor: theme.colors.borderSoft }]} />

          <View style={styles.rateRow}>
            <View style={styles.rateBadge}>
              <Ionicons name="repeat" size={14} color={theme.colors.tint} />
              <AppText style={styles.rateText}>1 {currency} = {exchangeRate} {targetCurrency}</AppText>
            </View>
            <View style={styles.resultContainer}>
              <AppText tone="muted" variant="caption">THEY RECEIVE</AppText>
              <AppText variant="label" tone="accent">
                {(parseFloat(amount || '0') * exchangeRate).toFixed(2)} {targetCurrency}
              </AppText>
            </View>
          </View>
        </SurfaceCard>

        <View style={styles.section}>
          <AppText variant="section" style={styles.sectionTitle}>Recent Recipients</AppText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.recipientList}>
            <Pressable style={styles.addRecipient}>
              <View style={[
                styles.avatar, 
                { 
                  backgroundColor: theme.colors.backgroundElevated, 
                  borderStyle: 'dotted', 
                  borderWidth: 1, 
                  borderColor: theme.colors.border 
                }
              ]}>
                <Ionicons name="add" size={24} color={theme.colors.textPrimary} />
              </View>
              <AppText variant="caption" tone="muted" style={styles.recipientName}>Add New</AppText>
            </Pressable>

            {RECIPIENTS.map((person) => (
              <Pressable 
                key={person.id} 
                onPress={() => setSelectedRecipient(person.id)}
                style={styles.recipientItem}
              >
                <View style={[
                  styles.avatar, 
                  { backgroundColor: person.color },
                  selectedRecipient === person.id && { borderWidth: 3, borderColor: theme.colors.tint }
                ]}>
                  <AppText style={styles.initials}>{person.initials}</AppText>
                </View>
                <AppText 
                  variant="caption" 
                  tone={selectedRecipient === person.id ? 'accent' : 'muted'} 
                  style={styles.recipientName}
                >
                  {person.name}
                </AppText>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={styles.footer}>
          <Pressable 
            disabled={!amount || !selectedRecipient || isSending}
            onPress={handleSend}
            style={({ pressed }) => [
              styles.sendBtn,
              (!amount || !selectedRecipient || isSending) && styles.disabledBtn,
              { backgroundColor: theme.colors.tint, opacity: pressed ? 0.9 : 1 }
            ]}
          >
            <AppText style={styles.sendBtnText}>
              {isSending ? 'Processing...' : 'Continue to Review'}
            </AppText>
          </Pressable>
          <AppText tone="muted" variant="caption" style={styles.footerNote}>
            Transfers are processed instantly and are subject to network fees.
          </AppText>
        </View>
      </ScrollView>
    </FintechScreen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },
  amountCard: {
    padding: 24,
    marginTop: 12,
  },
  currencyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  currencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  amountInput: {
    fontSize: 48,
    fontWeight: '700',
    marginVertical: 12,
  },
  divider: {
    height: 1,
    marginVertical: 20,
  },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,229,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  rateText: {
    color: '#00E5FF',
    fontSize: 11,
    fontWeight: '700',
  },
  resultContainer: {
    alignItems: 'flex-end',
    gap: 2,
  },
  section: {
    marginTop: 32,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  recipientList: {
    gap: 20,
    paddingRight: 20,
  },
  recipientItem: {
    alignItems: 'center',
    gap: 8,
  },
  addRecipient: {
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
  recipientName: {
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    marginTop: 40,
    gap: 16,
  },
  sendBtn: {
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: {
    opacity: 0.3,
  },
  sendBtnText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '700',
  },
  footerNote: {
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 18,
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  successIcon: {
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 8,
  },
  successSubtitle: {
    textAlign: 'center',
    marginBottom: 40,
  },
  receiptCard: {
    width: '100%',
    borderRadius: 20,
    padding: 20,
    gap: 12,
    marginBottom: 40,
    borderWidth: 1,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  doneBtn: {
    height: 64,
    width: '100%',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
