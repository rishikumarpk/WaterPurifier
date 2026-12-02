import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { formatCurrency } from '@/utils/formatters';

/**
 * Displays a single product card in the catalog grid/list.
 * Tapping navigates to `/product/[id]`.
 */
export default function ProductCard({ product, onPress, wholesale = false }) {
  const activePrice = wholesale ? product.wholesalePrice : product.retailPrice;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <Image
        source={{ uri: product.imageUrl }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.category}>{product.category}</Text>
          <Text style={styles.rating}>★ {product.rating.toFixed(1)}</Text>
        </View>

        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>

        <Text style={styles.sku}>{product.sku}</Text>

        <View style={styles.footer}>
          <View>
            <Text style={styles.price}>{formatCurrency(activePrice)}</Text>
            {wholesale && (
              <Text style={styles.mrpStrike}>
                MRP {formatCurrency(product.retailPrice)} • Min {product.minBulkQty}
              </Text>
            )}
          </View>
          <Text
            style={[
              styles.stockBadge,
              product.stock > 0 ? styles.inStock : styles.outOfStock,
            ]}
          >
            {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  cardPressed: {
    opacity: 0.9,
  },
  image: {
    width: '100%',
    height: 130,
    backgroundColor: COLORS.primaryLight,
  },
  body: {
    padding: SPACING.md,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  rating: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.warning,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    minHeight: 36,
  },
  sku: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  mrpStrike: {
    fontSize: 10,
    color: COLORS.accent,
    fontWeight: '700',
  },
  stockBadge: {
    fontSize: 11,
    fontWeight: '600',
  },
  inStock: {
    color: COLORS.success,
  },
  outOfStock: {
    color: COLORS.danger,
  },
});
