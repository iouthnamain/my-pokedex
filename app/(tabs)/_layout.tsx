import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { Text } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { theme } from '@utils/theme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.subtext,
        tabBarStyle: { height: 64, backgroundColor: theme.colors.bg, borderTopColor: theme.colors.border },
        tabBarLabelStyle: { fontSize: 13, fontWeight: '600', paddingBottom: 6 },
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Pokédex',
          tabBarIcon: ({ color }) => (<Text style={{ color, fontSize: 18 }}>🗂️</Text>),
          tabBarLabel: 'Pokédex'
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favorites',
          tabBarIcon: ({ color }) => (<Text style={{ color, fontSize: 18 }}>⭐</Text>),
          tabBarLabel: 'Favorites'
        }}
      />
    </Tabs>
  );
}
