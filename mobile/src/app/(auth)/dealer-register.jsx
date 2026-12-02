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

export default function DealerRegisterScreen() {
  const { registerDealer } = useAuth();
  const [businessName, setBusinessName] = useState('');
  const [name, setName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    if (
      !businessName.trim() ||
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !password
    ) {
      Alert.alert('Missing Fields', 'Please fill out all required business fields.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await registerDealer({
        businessName,
        name,
        gstNumber,
        email,
        password,
        phone,
        address,
      });
      router.replace('/(dealer)/pending');
    } catch (err) {
      Alert.alert('Application Failed', err?.message || 'Unable to register dealer.');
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
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Dealer Application</Text>
        <Text style={styles.cardSub}>
          New dealer accounts require admin approval before wholesale prices unlock.
        </Text>

        <Text style={styles.label}>Business / Shop Name *</Text>
        <TextInput
          value={businessName}
          onChangeText={setBusinessName}
          placeholder="AquaCare Distributors Pvt Ltd"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>Contact Person Name *</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Rishi Sharma"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>GST / Tax ID (Optional)</Text>
        <TextInput
          value={gstNumber}
          onChangeText={setGstNumber}
          autoCapitalize="characters"
          placeholder="29ABCDE1234F1Z5"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>Business Email *</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="orders@aquacare.in"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>Phone Number *</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="+91 98765 43210"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>Warehouse / Store Address *</Text>
        <TextInput
          value={address}
          onChangeText={setAddress}
          multiline
          placeholder="Full business address"
          placeholderTextColor={COLORS.textMuted}
          style={[styles.input, styles.multilineInput]}
        />

        <Text style={styles.label}>Password (min 6 chars) *</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Pressable
          onPress={handleRegister}
          disabled={submitting}
          style={[styles.primaryBtn, submitting && { opacity: 0.7 }]}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.surface} />
          ) : (
            <Text style={styles.primaryBtnText}>Submit Dealer Application</Text>
          )}
        </Pressable>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already approved? </Text>
          <Link href="/(auth)/dealer-login" asChild>
            <Pressable>
              <Text style={styles.linkText}>Dealer Sign In</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xl },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  cardTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  cardSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4, marginBottom: SPACING.sm },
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
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.text,
  },
  multilineInput: { minHeight: 64, textAlignVertical: 'top' },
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
