import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import StatusBadge from '@/components/StatusBadge';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

/**
 * Shown to dealers whose `dealerStatus` is 'pending' or 'rejected'.
 * Blocks wholesale catalog access until an admin approves the account.
 */
export default function DealerPendingScreen() {
  const { userProfile, refreshProfile, logout } = useAuth();
  const [checking, setChecking] = useState(false);

  const status = userProfile?.dealerStatus || 'pending';
  const isRejected = status === 'rejected';

  const handleRefresh = async () => {
    setChecking(true);
    try {
      const updated = await refreshProfile();
      if (updated?.dealerStatus === 'approved') {
        router.replace('/(dealer)');
      }
    } finally {
      setChecking(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/dealer-login');
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <StatusBadge status={status} />
        <Text style={styles.title}>
          {isRejected ? 'Application Not Approved' : 'Approval Pending'}
        </Text>
        <Text style={styles.business}>
          {userProfile?.businessName || 'Dealer Account'}
        </Text>
        <Text style={styles.message}>
          {isRejected
            ? 'Your dealer application was rejected by the Califnco admin team. Please contact support for details.'
            : 'Your dealer account is under review. Once an administrator approves your business in the Admin Dashboard, wholesale pricing and bulk ordering will unlock automatically.'}
        </Text>

        {!isRejected && (
          <Pressable
            onPress={handleRefresh}
            disabled={checking}
            style={styles.refreshBtn}
          >
            {checking ? (
              <ActivityIndicator color={COLORS.surface} />
            ) : (
              <Text style={styles.refreshBtnText}>Check Approval Status</Text>
            )}
          </Pressable>
        )}

        <Pressable onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutBtnText}>Sign Out</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.md,
  },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  business: { fontSize: 15, fontWeight: '700', color: COLORS.accent },
  message: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  refreshBtn: {
    width: '100%',
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  refreshBtnText: { color: COLORS.surface, fontSize: 15, fontWeight: '700' },
  logoutBtn: {
    width: '100%',
    backgroundColor: '#FEE2E2',
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  logoutBtnText: { color: COLORS.danger, fontSize: 14, fontWeight: '700' },
});
