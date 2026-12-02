import { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useStore } from '@/context/StoreContext';
import { formatCurrency } from '@/utils/formatters';

/**
 * Shared Product Details screen.
 * Reads `:id` from the URL (`/product/pur-001`) and lets the user
 * pick a quantity and add the item to their cart.
 */
export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const { products, addToCart, isDealer, getUnitPrice, getMinOrderQty } = useStore();
  const product = products.find((item) => item.id === id);
  const minQty = product ? getMinOrderQty(product) : 1;

  const [quantity, setQuantity] = useState(minQty);
  const [addedBanner, setAddedBanner] = useState(false);

  if (!product) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundTitle}>Product not found</Text>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const specEntries = Object.entries(product.specs || {});
  const inStock = product.stock > 0;
  const unitPrice = getUnitPrice(product);
  const cartRoute = isDealer ? '/(dealer)/cart' : '/(customer)/cart';

  const handleAddToCart = () => {
    if (!inStock) return;
    addToCart(product, quantity);
    setAddedBanner(true);
  };

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Image
          source={{ uri: product.imageUrl }}
          style={styles.heroImage}
          resizeMode="cover"
        />

        <View style={styles.detailsCard}>
          <View style={styles.badgeRow}>
            <Text style={styles.categoryBadge}>{product.category}</Text>
            <Text style={styles.skuText}>{product.sku}</Text>
          </View>

          <Text style={styles.title}>{product.name}</Text>

          <View style={styles.priceRow}>
            <View>
              <Text style={styles.price}>{formatCurrency(unitPrice)}</Text>
              {isDealer && (
                <Text style={styles.wholesaleNote}>
                  Wholesale Price (MRP {formatCurrency(product.retailPrice)}) • Min Bulk Qty: {minQty}
                </Text>
              )}
            </View>
            <Text style={styles.rating}>★ {product.rating.toFixed(1)} Rating</Text>
          </View>

          <Text
            style={[
              styles.stockText,
              inStock ? styles.inStock : styles.outOfStock,
            ]}
          >
            {inStock
              ? `In Stock (${product.stock} units available)`
              : 'Currently Out of Stock'}
          </Text>

          <Text style={styles.sectionHeading}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>

          {specEntries.length > 0 && (
            <>
              <Text style={styles.sectionHeading}>Specifications</Text>
              <View style={styles.specsTable}>
                {specEntries.map(([key, value]) => (
                  <View key={key} style={styles.specRow}>
                    <Text style={styles.specKey}>{key}</Text>
                    <Text style={styles.specValue}>{String(value)}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {addedBanner && (
            <View style={styles.addedBanner}>
              <Text style={styles.addedBannerText}>
                Added {quantity} × {product.name} to cart.
              </Text>
              <Pressable onPress={() => router.push(cartRoute)}>
                <Text style={styles.viewCartLink}>View Cart →</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.qtyControl}>
          <Pressable
            onPress={() => setQuantity((q) => Math.max(minQty, q - 1))}
            style={styles.qtyButton}
          >
            <Text style={styles.qtyButtonText}>−</Text>
          </Pressable>
          <Text style={styles.qtyValue}>{quantity}</Text>
          <Pressable
            onPress={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            style={styles.qtyButton}
          >
            <Text style={styles.qtyButtonText}>+</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={handleAddToCart}
          disabled={!inStock}
          style={[styles.addButton, !inStock && styles.addButtonDisabled]}
        >
          <Text style={styles.addButtonText}>
            {inStock
              ? `Add ${quantity} • ${formatCurrency(unitPrice * quantity)}`
              : 'Out of Stock'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: SPACING.xl,
  },
  heroImage: {
    width: '100%',
    height: 250,
    backgroundColor: COLORS.primaryLight,
  },
  detailsCard: {
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: COLORS.primaryLight,
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  skuText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: SPACING.xs,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  price: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  wholesaleNote: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
    marginTop: 2,
  },
  rating: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.warning,
  },
  stockText: {
    fontSize: 13,
    fontWeight: '600',
  },
  inStock: {
    color: COLORS.success,
  },
  outOfStock: {
    color: COLORS.danger,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
  specsTable: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  specKey: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
  },
  specValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  addedBanner: {
    marginTop: SPACING.md,
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  addedBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#166534',
  },
  viewCartLink: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
  },
  qtyButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  qtyButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  qtyValue: {
    minWidth: 26,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  addButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  addButtonDisabled: {
    backgroundColor: COLORS.textMuted,
  },
  addButtonText: {
    color: COLORS.surface,
    fontSize: 15,
    fontWeight: '700',
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  backButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
  },
  backButtonText: {
    color: COLORS.surface,
    fontWeight: '700',
  },
});
