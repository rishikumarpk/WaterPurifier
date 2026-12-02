import { useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import CategoryChips from '@/components/CategoryChips';
import ProductCard from '@/components/ProductCard';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useStore } from '@/context/StoreContext';
import { PRODUCT_CATEGORIES } from '@/data/products';

/**
 * Customer Catalog Screen:
 * - Search by product name, SKU, or description
 * - Filter by category (Purifiers, Filters, Pumps, Dispensers, Spare Parts)
 * - 2-column responsive grid of 52 products
 */
export default function CatalogScreen() {
  const { products, productsSource } = useStore();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search purifiers, filters, pumps, parts..."
          placeholderTextColor={COLORS.textMuted}
          style={styles.searchInput}
          clearButtonMode="while-editing"
        />
      </View>

      <CategoryChips
        categories={PRODUCT_CATEGORIES}
        selected={selectedCategory}
        onSelect={setSelectedCategory}
      />

      <Text style={styles.countText}>
        Showing {filteredProducts.length} of {products.length} products ({productsSource})
      </Text>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No products found</Text>
            <Text style={styles.emptySubtitle}>
              Try clearing your search or selecting another category.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <ProductCard
              product={item}
              onPress={() => router.push(`/product/${item.id}`)}
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchBox: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  searchInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  countText: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  row: {
    gap: SPACING.md,
  },
  cardWrapper: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
});
