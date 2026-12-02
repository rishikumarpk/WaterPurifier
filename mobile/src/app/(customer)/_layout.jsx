import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { COLORS } from '@/constants/theme';
import { useStore } from '@/context/StoreContext';

/**
 * Simple text-based tab icon so Stage 1-2 work on Android/Web without
 * requiring extra icon font downloads.
 */
function TabIcon({ symbol }) {
  return <Text style={{ fontSize: 18 }}>{symbol}</Text>;
}

export default function CustomerTabLayout() {
  const { cartCount } = useStore();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          height: 60,
          paddingBottom: 8,
        },
        headerStyle: { backgroundColor: COLORS.surface },
        headerTitleStyle: { fontWeight: '700', color: COLORS.text },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Catalog',
          headerTitle: 'Califnco Store',
          tabBarIcon: () => <TabIcon symbol="💧" />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          tabBarIcon: () => <TabIcon symbol="🛒" />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Orders',
          tabBarIcon: () => <TabIcon symbol="📦" />,
        }}
      />
      <Tabs.Screen
        name="services"
        options={{
          title: 'Services',
          tabBarIcon: () => <TabIcon symbol="🔧" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: () => <TabIcon symbol="👤" />,
        }}
      />
    </Tabs>
  );
}
