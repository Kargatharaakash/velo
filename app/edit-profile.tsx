import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, Pressable, Image, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { AppText } from '@/src/components/ui/app-text';
import { FintechScreen } from '@/src/components/ui/fintech-screen';
import { SurfaceCard } from '@/src/components/ui/surface-card';
import { VeloAppBar } from '@/src/components/ui/velo-app-bar';
import { useAppBootstrap } from '@/src/providers/app-provider';

export default function EditProfileScreen() {
  const router = useRouter();
  const { theme } = useAppBootstrap();
  
  const [name, setName] = useState('Alex');
  const [email, setEmail] = useState('alex@payu.com');
  const [phone, setPhone] = useState('+1 (555) 000-0000');
  const [bio, setBio] = useState('Fintech enthusiast & minimalist.');

  const handleSave = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Success', 'Profile updated successfully!');
    router.back();
  };

  return (
    <FintechScreen
      header={<VeloAppBar title="Edit Profile" showBack />}
    >

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.avatarSection}>
          <View style={[styles.avatarContainer, { borderColor: theme.colors.tint }]}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80' }} 
              style={styles.avatar} 
            />
            <Pressable style={[styles.editBadge, { backgroundColor: theme.colors.tint }]}>
              <Ionicons name="camera" size={18} color="#000" />
            </Pressable>
          </View>
        </View>

        <View style={styles.form}>
           <InputGroup label="Full Name" value={name} onChange={setName} placeholder="Your name" />
           <InputGroup label="Email Address" value={email} onChange={setEmail} placeholder="Email" keyboardType="email-address" />
           <InputGroup label="Phone Number" value={phone} onChange={setPhone} placeholder="Phone" keyboardType="phone-pad" />
           <InputGroup label="Bio" value={bio} onChange={setBio} placeholder="A short bio" multiline />
        </View>

        <Pressable 
          onPress={handleSave} 
          style={({ pressed }) => [
            styles.saveBtn, 
            { backgroundColor: theme.isDark ? '#fff' : '#000', opacity: pressed ? 0.9 : 1 }
          ]}
        >
          <View style={styles.saveBtnContent}>
            <AppText style={[styles.saveBtnText, { color: theme.isDark ? '#000' : '#fff' }]}>Save Changes</AppText>
          </View>
        </Pressable>
      </ScrollView>
    </FintechScreen>
  );
}

function InputGroup({ label, value, onChange, placeholder, keyboardType, multiline }: any) {
  const { theme } = useAppBootstrap();
  return (
    <View style={styles.inputGroup}>
      <AppText variant="caption" tone="muted" style={styles.inputLabel}>{label}</AppText>
      <SurfaceCard style={styles.inputSurface}>
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textMuted}
          keyboardType={keyboardType}
          multiline={multiline}
          style={[
            styles.input, 
            { color: theme.colors.textPrimary, height: multiline ? 80 : 24 }
          ]}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
      </SurfaceCard>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    marginBottom: 24,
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
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    padding: 4,
    position: 'relative',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 70,
  },
  editBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#000',
  },
  form: {
    gap: 24,
    marginBottom: 40,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontWeight: '700',
    letterSpacing: 0.5,
    paddingLeft: 4,
  },
  inputSurface: {
    padding: 16,
    borderRadius: 18,
  },
  input: {
    fontSize: 16,
    fontWeight: '500',
    padding: 0,
  },
  saveBtn: {
    borderRadius: 20,
    height: 64,
  },
  saveBtnContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '800',
  },
});
