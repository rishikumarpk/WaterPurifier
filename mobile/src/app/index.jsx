import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { COLORS } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

/**
 * Role-based Auth Gate:
 * - Unauthenticated -> /(auth)/login
 * - Approved dealer -> /(dealer)
 * - Pending/rejected dealer -> /(dealer)/pending
 * - Customer -> /(customer)
 */
export default function Index() {
  const { user, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  if (userProfile?.role === 'dealer') {
    if (userProfile?.dealerStatus === 'approved') {
      return <Redirect href="/(dealer)" />;
    }
    return <Redirect href="/(dealer)/pending" />;
  }

  return <Redirect href="/(customer)" />;
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
});
