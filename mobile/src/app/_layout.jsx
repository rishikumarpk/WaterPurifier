import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '@/constants/theme';
import { StoreProvider } from '@/context/StoreContext';

/**
 * Root layout for Expo Router.
 * Wraps the entire app in StoreProvider so cart, orders, services, and
 * profile state are shared across all tabs and detail screens.
 */
export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.surface },
          headerTintColor: COLORS.text,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(customer)" options={{ headerShown: false }} />
        <Stack.Screen
          name="product/[id]"
          options={{ title: 'Product Details', headerBackTitle: 'Catalog' }}
        />
      </Stack>
    </StoreProvider>
  );
}
