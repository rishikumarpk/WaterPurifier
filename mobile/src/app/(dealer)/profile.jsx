import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import StatusBadge from '@/components/StatusBadge';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';

export default function DealerProfileScreen() {
  const { userProfile, logout } = useAuth();
  const { orders } = useStore();

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/dealer-login');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.businessName}>
            {userProfile?.businessName || 'Approved Dealer'}
          </Text>
          <StatusBadge status={userProfile?.dealerStatus || 'approved'} />
        </View>

        <Text style={styles.meta}>Contact: {userProfile?.name}</Text>
        <Text style={styles.meta}>Email: {userProfile?.email}</Text>
        <Text style={styles.meta}>Phone: {userProfile?.phone}</Text>
        {userProfile?.gstNumber ? (
          <Text style={styles.meta}>GST: {userProfile.gstNumber}</Text>
        ) : null}
        <Text style={styles.meta}>Address: {userProfile?.address}</Text>
        <Text style={styles.stats}>Total Wholesale Orders: {orders.length}</Text>
      </View>

      <Pressable onPress={handleLogout} style={styles.logoutBtn}>
        <Text style={styles.logoutBtnText}>Sign Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    gap: 6,
    marginBottom: SPACING.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  businessName: { fontSize: 18, fontWeight: '800', color: COLORS.text, flex: 1 },
  meta: { fontSize: 14, color: COLORS.textSecondary },
  stats: { fontSize: 13, fontWeight: '700', color: COLORS.accent, marginTop: SPACING.sm },
  logoutBtn: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  logoutBtnText: { color: COLORS.danger, fontSize: 15, fontWeight: '700' },
});
