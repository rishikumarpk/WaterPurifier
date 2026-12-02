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
import StatusBadge from '@/components/StatusBadge';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useStore } from '@/context/StoreContext';

const ISSUE_TYPES = [
  'New Installation',
  'Filter Replacement',
  'Low Water Flow',
  'Water Leakage',
  'Annual AMC Checkup',
];

export default function ServicesScreen() {
  const { serviceRequests, bookService, profile } = useStore();

  const [purifierModel, setPurifierModel] = useState('Califnco AquaPure RO+UV+UF 12L');
  const [issueType, setIssueType] = useState(ISSUE_TYPES[1]);
  const [preferredDate, setPreferredDate] = useState('Tomorrow, 10:00 AM - 1:00 PM');
  const [address, setAddress] = useState(profile.address);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setAddress(profile.address);
  }, [profile.address]);

  const handleBook = async () => {
    if (!purifierModel.trim() || !preferredDate.trim() || !address.trim()) {
      Alert.alert(
        'Missing Information',
        'Please fill in your purifier model, preferred date, and service address.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const req = await bookService({
        purifierModel: purifierModel.trim(),
        issueType,
        preferredDate: preferredDate.trim(),
        address: address.trim(),
        notes: notes.trim(),
      });

      setNotes('');
      Alert.alert(
        'Service Booked',
        `Request ${req.id} has been saved. Our technician team will confirm shortly.`
      );
    } catch (err) {
      Alert.alert('Booking Failed', err?.message || 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Book a Technician Visit</Text>

        <Text style={styles.label}>Purifier Model</Text>
        <TextInput
          value={purifierModel}
          onChangeText={setPurifierModel}
          placeholder="e.g. Califnco AquaPure RO+UV+UF 12L"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>Service Type</Text>
        <View style={styles.chipRow}>
          {ISSUE_TYPES.map((type) => {
            const active = issueType === type;
            return (
              <Pressable
                key={type}
                onPress={() => setIssueType(type)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {type}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Preferred Date & Time Slot</Text>
        <TextInput
          value={preferredDate}
          onChangeText={setPreferredDate}
          placeholder="e.g. 2026-12-05, 11:00 AM"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>Service Address</Text>
        <TextInput
          value={address}
          onChangeText={setAddress}
          multiline
          placeholder="Enter visit address"
          placeholderTextColor={COLORS.textMuted}
          style={[styles.input, styles.multilineInput]}
        />

        <Text style={styles.label}>Additional Notes (Optional)</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          multiline
          placeholder="Describe TDS issue, noise, or part needed..."
          placeholderTextColor={COLORS.textMuted}
          style={[styles.input, styles.multilineInput]}
        />

        <Pressable
          onPress={handleBook}
          disabled={submitting}
          style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
        >
          <Text style={styles.submitBtnText}>
            {submitting ? 'Submitting...' : 'Request Service'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.listHeading}>
        Your Service Requests ({serviceRequests.length})
      </Text>

      {serviceRequests.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No service requests booked yet.</Text>
        </View>
      ) : (
        serviceRequests.map((req) => (
          <View key={req.id} style={styles.requestCard}>
            <View style={styles.requestHeader}>
              <Text style={styles.requestId}>{req.id}</Text>
              <StatusBadge status={req.status} />
            </View>
            <Text style={styles.requestIssue}>{req.issueType}</Text>
            <Text style={styles.requestMeta}>Model: {req.purifierModel}</Text>
            <Text style={styles.requestMeta}>Slot: {req.preferredDate}</Text>
            <Text style={styles.requestMeta}>Address: {req.address}</Text>
            {req.notes ? (
              <Text style={styles.requestNotes}>Notes: {req.notes}</Text>
            ) : null}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 17,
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
  multilineInput: {
    minHeight: 64,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  chipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  submitBtn: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  submitBtnText: {
    color: COLORS.surface,
    fontSize: 15,
    fontWeight: '700',
  },
  listHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  requestCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    gap: 4,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  requestId: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  requestIssue: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginTop: 2,
  },
  requestMeta: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  requestNotes: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
