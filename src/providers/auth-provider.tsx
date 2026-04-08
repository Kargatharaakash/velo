import { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { useSQLiteContext } from '@/src/lib/sqlite';
import { UserRepository, type User } from '@/src/storage/repositories/user-repository';

interface AuthContextType {
  isAuthenticated: boolean;
  isOnboarded: boolean;
  user: User | null;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  register: (name: string, email: string, password?: string) => Promise<void>;
  logout: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_ID_KEY = 'velo_user_id';
const ONBOARDING_KEY = 'velo_onboarding_complete';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const userRepository = new UserRepository(db);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const [userId, onboarded] = await Promise.all([
          SecureStore.getItemAsync(USER_ID_KEY),
          SecureStore.getItemAsync(ONBOARDING_KEY),
        ]);
        
        if (userId) {
          const profile = await userRepository.getUserById(userId);
          if (profile) {
            setUser(profile);
            setIsAuthenticated(true);
          } else {
            // Cleanup orphaned session
            await SecureStore.deleteItemAsync(USER_ID_KEY);
          }
        }
        setIsOnboarded(!!onboarded);
      } catch (e) {
        setIsAuthenticated(false);
        setIsOnboarded(false);
      } finally {
        setIsLoading(false);
      }
    }
    checkAuth();
  }, [db]);

  const login = async (email: string, password?: string) => {
    const profile = await userRepository.getUserByEmail(email);
    if (!profile) {
      throw new Error('User not found');
    }
    // Simplistic password check for now
    if (password && profile.password !== password) {
      throw new Error('Invalid password');
    }
    
    await SecureStore.setItemAsync(USER_ID_KEY, profile.id);
    setUser(profile);
    setIsAuthenticated(true);
  };

  const register = async (name: string, email: string, password?: string) => {
    const existing = await userRepository.getUserByEmail(email);
    if (existing) {
      throw new Error('Email already registered');
    }

    const newUser = await userRepository.createUser({ name, email, password });
    await SecureStore.setItemAsync(USER_ID_KEY, newUser.id);
    setUser(newUser);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync(USER_ID_KEY);
    setUser(null);
    setIsAuthenticated(false);
  };

  const completeOnboarding = async () => {
    await SecureStore.setItemAsync(ONBOARDING_KEY, 'true');
    setIsOnboarded(true);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isOnboarded, user, isLoading, login, register, logout, completeOnboarding }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
