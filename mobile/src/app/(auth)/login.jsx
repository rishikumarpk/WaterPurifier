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
import { firebaseDebugInfo } from '@/services/firebase';

function friendlyAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
    return 'Incorrect email or password.';
  }
  if (code === 'auth/user-not-found') {
    return 'No account found with that email.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  return err?.message || 'Unable to sign in.';
}

export default function LoginScreen() {
  const { login, isFirebaseConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing Fields', 'Please enter both email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password);
      router.replace('/(customer)');
    } catch (err) {
      Alert.alert('Sign In Failed', friendlyAuthError(err));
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
      <View style={styles.brandHeader}>
        <Text style={styles.brandTitle}>Califnco</Text>
        <Text style={styles.brandSubtitle}>
          Pure Water Purifiers, Filters & Spare Parts
        </Text>
      </View>

      {!isFirebaseConfigured && (
        <View style={styles.warningBox}>
          <Text style={styles.warningTitle}>Firebase Setup Needed</Text>
          <Text style={styles.warningText}>
            Copy mobile/.env.example to mobile/.env and add your Firebase Web App
            keys, then restart Expo to enable login and Firestore sync.
          </Text>
          <Text style={styles.warningText}>
            Debug: {JSON.stringify(firebaseDebugInfo)}
          </Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sign In</Text>

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="you@example.com"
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
          onPress={handleLogin}
          disabled={submitting}
          style={[styles.primaryBtn, submitting && styles.disabledBtn]}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.surface} />
          ) : (
            <Text style={styles.primaryBtnText}>Sign In</Text>
          )}
        </Pressable>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>New to Califnco? </Text>
          <Link href="/(auth)/register" asChild>
            <Pressable>
              <Text style={styles.linkText}>Create Customer Account</Text>
            </Pressable>
          </Link>
        </View>
      </View>

      <Link href="/(auth)/dealer-login" asChild>
        <Pressable style={styles.dealerLinkCard}>
          <Text style={styles.dealerLinkTitle}>Are you a Califnco Dealer?</Text>
          <Text style={styles.dealerLinkSub}>
            Sign in or apply for wholesale bulk pricing →
          </Text>
        </Pressable>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.xl, paddingTop: 40 },
  brandHeader: { alignItems: 'center', marginBottom: SPACING.xl },
  brandTitle: { fontSize: 32, fontWeight: '900', color: COLORS.primaryDark },
  brandSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  warningBox: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  warningTitle: { fontSize: 13, fontWeight: '800', color: '#92400E' },
  warningText: { fontSize: 12, color: '#92400E', marginTop: 4, lineHeight: 18 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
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
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  disabledBtn: { opacity: 0.7 },
  primaryBtnText: { color: COLORS.surface, fontSize: 15, fontWeight: '700' },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.lg,
  },
  footerText: { fontSize: 13, color: COLORS.textSecondary },
  linkText: { fontSize: 13, fontWeight: '700', color: COLORS.primaryDark },
  dealerLinkCard: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  dealerLinkTitle: { fontSize: 14, fontWeight: '800', color: COLORS.primaryDark },
  dealerLinkSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
