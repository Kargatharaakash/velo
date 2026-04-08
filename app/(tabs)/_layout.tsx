import { Tabs } from 'expo-router';
import React from 'react';
import { CustomTabBar } from '@/src/components/ui/custom-tab-bar';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
      }}>
      <Tabs.Screen
        name="dashboard"
        options={{ title: 'Home' }}
      />
      <Tabs.Screen
        name="balances"
        options={{ title: 'Balances' }}
      />
      <Tabs.Screen
        name="send"
        options={{ title: 'Send' }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile' }}
      />
    </Tabs>
  );
}
