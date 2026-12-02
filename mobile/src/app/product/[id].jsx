import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { MOCK_PRODUCTS } from '@/data/products';
import { formatCurrency } from '@/utils/formatters';

/**
 * Shared Product Details screen.
 * Reads `:id` from the URL (`/product/pur-001`) and renders full specs.
 */
export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const product = MOCK_PRODUCTS.find((item) => item.id === id);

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

  return (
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
          <Text style={styles.price}>{formatCurrency(product.retailPrice)}</Text>
          <Text style={styles.rating}>★ {product.rating.toFixed(1)} Rating</Text>
        </View>

        <Text
          style={[
            styles.stockText,
            product.stock > 0 ? styles.inStock : styles.outOfStock,
          ]}
        >
          {product.stock > 0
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

        <View style={styles.stageNote}>
          <Text style={styles.stageNoteText}>
            Add to Cart & Checkout will be enabled in Stage 2.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: SPACING.xl,
  },
  heroImage: {
    width: '100%',
    height: 260,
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
  stageNote: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.primaryLight,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
  },
  stageNoteText: {
    fontSize: 13,
    color: COLORS.primaryDark,
    fontWeight: '600',
    textAlign: 'center',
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
