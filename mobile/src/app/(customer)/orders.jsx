import { FlatList, StyleSheet, Text, View } from 'react-native';
import StatusBadge from '@/components/StatusBadge';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useStore } from '@/context/StoreContext';
import { formatCurrency } from '@/utils/formatters';

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function OrdersScreen() {
  const { orders } = useStore();

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={orders}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptySubtitle}>
            Items you purchase from the catalog will appear here.
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.orderId}>{item.id}</Text>
              <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
            </View>
            <StatusBadge status={item.status} />
          </View>

          <View style={styles.itemsList}>
            {item.items.map((line) => (
              <View key={line.productId} style={styles.lineRow}>
                <Text style={styles.lineName} numberOfLines={1}>
                  {line.quantity} × {line.name}
                </Text>
                <Text style={styles.linePrice}>
                  {formatCurrency(line.price * line.quantity)}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.footerRow}>
            <Text style={styles.paymentText}>{item.paymentMethod}</Text>
            <Text style={styles.totalText}>
              Total: {formatCurrency(item.totalAmount)}
            </Text>
          </View>

          <Text style={styles.addressText} numberOfLines={2}>
            Ship to: {item.shippingAddress}
          </Text>
        </View>
      )}
    />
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
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  date: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  itemsList: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: SPACING.sm,
    gap: 6,
  },
  lineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  lineName: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  linePrice: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  totalText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  addressText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
});
