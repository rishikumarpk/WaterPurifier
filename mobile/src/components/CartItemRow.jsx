import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { formatCurrency } from '@/utils/formatters';

/**
 * Reusable row for a single product inside the shopping cart.
 * Supports incrementing, decrementing, and removing the item.
 */
export default function CartItemRow({
  item,
  unitPrice,
  onIncrement,
  onDecrement,
  onRemove,
}) {
  const { product, quantity } = item;
  const lineTotal = unitPrice * quantity;

  return (
    <View style={styles.card}>
      <Image source={{ uri: product.imageUrl }} style={styles.image} />

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.unitPrice}>
          {formatCurrency(unitPrice)} each
        </Text>

        <View style={styles.controlsRow}>
          <View style={styles.qtyGroup}>
            <Pressable onPress={onDecrement} style={styles.qtyBtn}>
              <Text style={styles.qtyBtnText}>−</Text>
            </Pressable>
            <Text style={styles.qtyText}>{quantity}</Text>
            <Pressable onPress={onIncrement} style={styles.qtyBtn}>
              <Text style={styles.qtyBtnText}>+</Text>
            </Pressable>
          </View>

          <Text style={styles.lineTotal}>{formatCurrency(lineTotal)}</Text>
        </View>

        <Pressable onPress={onRemove} style={styles.removeBtn}>
          <Text style={styles.removeText}>Remove</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  image: {
    width: 78,
    height: 78,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primaryLight,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  unitPrice: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  qtyGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.background,
  },
  qtyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  qtyBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  qtyText: {
    minWidth: 22,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  lineTotal: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  removeBtn: {
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  removeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.danger,
  },
});
