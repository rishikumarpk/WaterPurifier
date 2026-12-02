import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { seedProductsToFirestore } from '@/services/firestoreService';

export default function ProfileScreen() {
  const { logout, userProfile } = useAuth();
  const {
    profile,
    updateProfile,
    orders,
    serviceRequests,
    productsSource,
    reloadProducts,
  } = useStore();

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
    setPhone(profile.phone);
    setAddress(profile.address);
  }, [profile]);

  const handleSave = async () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      Alert.alert('Invalid Profile', 'Name, phone, and address are required.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
      Alert.alert('Profile Updated', 'Your details have been saved to Firestore.');
    } catch (err) {
      Alert.alert('Save Failed', err?.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedProducts = async () => {
    setSeeding(true);
    try {
      const count = await seedProductsToFirestore();
      await reloadProducts();
      Alert.alert(
        'Firestore Seeded',
        `Uploaded ${count} products to your Firestore database.`
      );
    } catch (err) {
      Alert.alert('Seeding Failed', err?.message || 'Check Firestore rules & .env.');
    } finally {
      setSeeding(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.summaryCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(name || 'C').charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.summaryInfo}>
          <Text style={styles.profileName}>{profile.name || 'Customer'}</Text>
          <Text style={styles.profileRole}>
            Role: {(userProfile?.role || 'customer').toUpperCase()}
          </Text>
          <Text style={styles.statsText}>
            {orders.length} Orders • {serviceRequests.length} Service Requests
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Personal Information</Text>

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Your full name"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          editable={false}
          style={[styles.input, styles.readOnlyInput]}
        />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="+91 ..."
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>Default Delivery Address</Text>
        <TextInput
          value={address}
          onChangeText={setAddress}
          multiline
          placeholder="Full street address, city, pincode"
          placeholderTextColor={COLORS.textMuted}
          style={[styles.input, styles.multilineInput]}
        />

        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={[styles.saveBtn, saving && { opacity: 0.7 }]}
        >
          <Text style={styles.saveBtnText}>
            {saving ? 'Saving...' : 'Save Profile'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.toolsCard}>
        <Text style={styles.sectionTitle}>Firestore Setup Helper</Text>
        <Text style={styles.toolSubtitle}>
          Catalog source: {productsSource === 'firestore' ? 'Cloud Firestore' : 'Local Mock Data'}
        </Text>
        <Pressable
          onPress={handleSeedProducts}
          disabled={seeding}
          style={[styles.seedBtn, seeding && { opacity: 0.7 }]}
        >
          <Text style={styles.seedBtnText}>
            {seeding ? 'Uploading 52 Products...' : 'Seed 52 Products to Firestore'}
          </Text>
        </Pressable>
      </View>

      <Pressable onPress={handleLogout} style={styles.logoutBtn}>
        <Text style={styles.logoutBtnText}>Sign Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xl },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: COLORS.surface, fontSize: 22, fontWeight: '800' },
  summaryInfo: { flex: 1, gap: 2 },
  profileName: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  profileRole: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  statsText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  readOnlyInput: { color: COLORS.textMuted },
  multilineInput: { minHeight: 68, textAlignVertical: 'top' },
  saveBtn: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  saveBtnText: { color: COLORS.surface, fontSize: 15, fontWeight: '700' },
  toolsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  toolSubtitle: { fontSize: 13, color: COLORS.textSecondary, marginBottom: SPACING.md },
  seedBtn: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  seedBtnText: { color: COLORS.primaryDark, fontSize: 14, fontWeight: '700' },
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
