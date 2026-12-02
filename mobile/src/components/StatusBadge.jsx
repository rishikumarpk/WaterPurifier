import { StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING } from '@/constants/theme';

const STATUS_COLORS = {
  pending: { bg: '#FEF3C7', text: '#92400E' },
  open: { bg: '#FEF3C7', text: '#92400E' },
  confirmed: { bg: '#DBEAFE', text: '#1E40AF' },
  scheduled: { bg: '#DBEAFE', text: '#1E40AF' },
  shipped: { bg: '#E0E7FF', text: '#3730A3' },
  delivered: { bg: '#DCFCE7', text: '#166534' },
  completed: { bg: '#DCFCE7', text: '#166534' },
  approved: { bg: '#DCFCE7', text: '#166534' },
  cancelled: { bg: '#FEE2E2', text: '#991B1B' },
  rejected: { bg: '#FEE2E2', text: '#991B1B' },
};

/**
 * Color-coded pill badge for order, dealer, and service statuses.
 */
export default function StatusBadge({ status }) {
  const normalized = String(status || 'pending').toLowerCase();
  const palette = STATUS_COLORS[normalized] || STATUS_COLORS.pending;

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.text, { color: palette.text }]}>
        {normalized.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  text: {
    fontSize: 11,
    fontWeight: '800',
  },
});
