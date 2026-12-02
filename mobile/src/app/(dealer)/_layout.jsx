import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { COLORS } from '@/constants/theme';
import { useStore } from '@/context/StoreContext';

function TabIcon({ symbol }) {
  return <Text style={{ fontSize: 18 }}>{symbol}</Text>;
}

export default function DealerTabLayout() {
  const { cartCount } = useStore();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.accent,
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
          title: 'Wholesale',
          headerTitle: 'Califnco Dealer Wholesale',
          tabBarIcon: () => <TabIcon symbol="🏭" />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Bulk Cart',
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
        name="profile"
        options={{
          title: 'Dealer Info',
          tabBarIcon: () => <TabIcon symbol="🏢" />,
        }}
      />
      <Tabs.Screen
        name="pending"
        options={{
          href: null,
          headerShown: false,
        }}
      />
    </Tabs>
  );
}
