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
import CartItemRow from '@/components/CartItemRow';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useStore } from '@/context/StoreContext';
import { formatCurrency } from '@/utils/formatters';

const B2B_PAYMENT_METHODS = ['Bank Transfer (NEFT/RTGS)', 'UPI / QR', 'Credit Terms (Net 15)'];

export default function DealerCartScreen() {
  const {
    cart,
    cartTotal,
    getUnitPrice,
    updateQuantity,
    removeFromCart,
    placeOrder,
    profile,
  } = useStore();

  const [shippingAddress, setShippingAddress] = useState(profile.address);
  const [phone, setPhone] = useState(profile.phone);
  const [paymentMethod, setPaymentMethod] = useState(B2B_PAYMENT_METHODS[0]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setShippingAddress(profile.address);
    setPhone(profile.phone);
  }, [profile.address, profile.phone]);

  const handleBulkCheckout = async () => {
    if (!shippingAddress.trim() || !phone.trim()) {
      Alert.alert('Missing Details', 'Enter warehouse address and contact phone.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        shippingAddress: shippingAddress.trim(),
        phone: phone.trim(),
        paymentMethod,
      });

      Alert.alert(
        'Bulk Order Submitted',
        `Wholesale order ${order.id} for ${formatCurrency(order.totalAmount)} has been placed.`,
        [{ text: 'View Orders', onPress: () => router.push('/(dealer)/orders') }]
      );
    } catch (err) {
      Alert.alert('Checkout Failed', err?.message || 'Unable to place bulk order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Bulk Cart is Empty</Text>
        <Text style={styles.emptySubtitle}>
          Add products from the Wholesale tab (minimum bulk quantities apply).
        </Text>
        <Pressable
          onPress={() => router.push('/(dealer)')}
          style={styles.browseBtn}
        >
          <Text style={styles.browseBtnText}>Browse Wholesale Catalog</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Bulk Order Items ({cart.length})</Text>

      {cart.map((item) => (
        <CartItemRow
          key={item.product.id}
          item={item}
          unitPrice={getUnitPrice(item.product)}
          onIncrement={() => updateQuantity(item.product.id, item.quantity + 1)}
          onDecrement={() => updateQuantity(item.product.id, item.quantity - 1)}
          onRemove={() => removeFromCart(item.product.id)}
        />
      ))}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Dispatch & Settlement</Text>

        <Text style={styles.label}>Warehouse / Store Address</Text>
        <TextInput
          value={shippingAddress}
          onChangeText={setShippingAddress}
          multiline
          style={[styles.input, styles.multilineInput]}
        />

        <Text style={styles.label}>Contact Phone</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          style={styles.input}
        />

        <Text style={styles.label}>B2B Payment Mode</Text>
        <View style={styles.paymentRow}>
          {B2B_PAYMENT_METHODS.map((method) => {
            const active = paymentMethod === method;
            return (
              <Pressable
                key={method}
                onPress={() => setPaymentMethod(method)}
                style={[styles.paymentChip, active && styles.paymentChipActive]}
              >
                <Text
                  style={[
                    styles.paymentChipText,
                    active && styles.paymentChipTextActive,
                  ]}
                >
                  {method}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Wholesale Total</Text>
          <Text style={styles.totalValue}>{formatCurrency(cartTotal)}</Text>
        </View>

        <Pressable
          onPress={handleBulkCheckout}
          disabled={submitting}
          style={[styles.checkoutBtn, submitting && { opacity: 0.7 }]}
        >
          <Text style={styles.checkoutBtnText}>
            {submitting
              ? 'Submitting Bulk Order...'
              : `Place Bulk Order • ${formatCurrency(cartTotal)}`}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xl },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.md },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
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
  multilineInput: { minHeight: 68, textAlignVertical: 'top' },
  paymentRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginTop: SPACING.xs },
  paymentChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  paymentChipActive: { backgroundColor: '#CCFBF1', borderColor: COLORS.accent },
  paymentChipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  paymentChipTextActive: { color: '#115E59', fontWeight: '700' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  totalValue: { fontSize: 18, fontWeight: '800', color: COLORS.accent },
  checkoutBtn: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  checkoutBtnText: { color: COLORS.surface, fontSize: 15, fontWeight: '700' },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    backgroundColor: COLORS.background,
  },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  browseBtn: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
  },
  browseBtnText: { color: COLORS.surface, fontSize: 15, fontWeight: '700' },
});
