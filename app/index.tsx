import { Redirect } from 'expo-router';
import { useAuth } from '@/src/providers/auth-provider';

export default function IndexRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Redirect href="/(tabs)/dashboard" />; // RootLayout gate will catch this and show AuthScreen
  }

  return <Redirect href="/(tabs)/dashboard" />;
}
