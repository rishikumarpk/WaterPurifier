import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '@/constants/theme';
import { AuthProvider } from '@/context/AuthContext';
import { StoreProvider } from '@/context/StoreContext';

/**
 * Root layout for Expo Router.
 * Wraps the entire app in AuthProvider + StoreProvider so Firebase Auth
 * session and Firestore-backed state are available everywhere.
 */
export default function RootLayout() {
  return (
    <AuthProvider>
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
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(customer)" options={{ headerShown: false }} />
          <Stack.Screen name="(dealer)" options={{ headerShown: false }} />
          <Stack.Screen
            name="product/[id]"
            options={{ title: 'Product Details', headerBackTitle: 'Catalog' }}
          />
        </Stack>
      </StoreProvider>
    </AuthProvider>
  );
}
