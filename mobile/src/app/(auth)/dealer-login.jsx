import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link, router } from 'expo-router';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

export default function DealerLoginScreen() {
  const { login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleDealerLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing Fields', 'Please enter your dealer email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const { profile } = await login(email, password);
      if (profile?.role !== 'dealer') {
        await logout();
        Alert.alert(
          'Customer Account',
          'This account is registered as a Customer. Please use the Customer Sign In screen.'
        );
        return;
      }

      if (profile.dealerStatus === 'approved') {
        router.replace('/(dealer)');
      } else {
        router.replace('/(dealer)/pending');
      }
    } catch (err) {
      Alert.alert('Dealer Sign In Failed', err?.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.badge}>B2B WHOLESALE PORTAL</Text>
        <Text style={styles.title}>Califnco Dealers</Text>
        <Text style={styles.subtitle}>
          Access wholesale pricing and bulk ordering after admin approval.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Business Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="dealer@company.com"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Pressable
          onPress={handleDealerLogin}
          disabled={submitting}
          style={[styles.primaryBtn, submitting && { opacity: 0.7 }]}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.surface} />
          ) : (
            <Text style={styles.primaryBtnText}>Sign In to Dealer Portal</Text>
          )}
        </Pressable>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>New distributor? </Text>
          <Link href="/(auth)/dealer-register" asChild>
            <Pressable>
              <Text style={styles.linkText}>Apply as Dealer</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.xl, paddingTop: 36 },
  header: { alignItems: 'center', marginBottom: SPACING.xl },
  badge: {
    backgroundColor: COLORS.accent,
    color: COLORS.surface,
    fontSize: 11,
    fontWeight: '800',
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  title: { fontSize: 28, fontWeight: '900', color: COLORS.text },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.text,
  },
  primaryBtn: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  primaryBtnText: { color: COLORS.surface, fontSize: 15, fontWeight: '700' },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.lg,
  },
  footerText: { fontSize: 13, color: COLORS.textSecondary },
  linkText: { fontSize: 13, fontWeight: '700', color: COLORS.accent },
});
