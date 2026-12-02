import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import CategoryChips from '@/components/CategoryChips';
import ProductCard from '@/components/ProductCard';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useStore } from '@/context/StoreContext';
import { PRODUCT_CATEGORIES } from '@/data/products';

/**
 * Dealer Wholesale Catalog: displays wholesale unit prices and minimum
 * bulk quantities for approved dealers.
 */
export default function DealerCatalogScreen() {
  const { products } = useStore();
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
        item.sku.toLowerCase().includes(query)
      );
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        <Text style={styles.bannerText}>
          Wholesale pricing active • Minimum bulk quantities apply per SKU
        </Text>
      </View>

      <View style={styles.searchBox}>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search wholesale catalog by name or SKU..."
          placeholderTextColor={COLORS.textMuted}
          style={styles.searchInput}
        />
      </View>

      <CategoryChips
        categories={PRODUCT_CATEGORIES}
        selected={selectedCategory}
        onSelect={setSelectedCategory}
      />

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <ProductCard
              product={item}
              wholesale
              onPress={() => router.push(`/product/${item.id}`)}
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  banner: {
    backgroundColor: '#CCFBF1',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  bannerText: { fontSize: 12, fontWeight: '700', color: '#115E59' },
  searchBox: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md },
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
  listContent: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl },
  row: { gap: SPACING.md },
  cardWrapper: { flex: 1 },
});
