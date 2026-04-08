import { Link, Stack } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AppText } from '@/src/components/ui/app-text';
import { FintechScreen } from '@/src/components/ui/fintech-screen';
import { SurfaceCard } from '@/src/components/ui/surface-card';

export default function NotFoundScreen() {
  return (
    <FintechScreen>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <SurfaceCard style={styles.container}>
        <AppText variant="title">This screen doesn&apos;t exist.</AppText>
        <AppText tone="muted">Try heading back to the dashboard and continue from there.</AppText>
        <Link href="/" style={styles.link}>
          <AppText tone="accent" variant="label">
            Go to dashboard
          </AppText>
        </Link>
      </SurfaceCard>
    </FintechScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 10,
  },
  title: {
    textAlign: 'center',
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});
