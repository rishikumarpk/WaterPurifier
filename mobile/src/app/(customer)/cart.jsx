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

const PAYMENT_METHODS = ['Cash on Delivery', 'UPI / QR', 'Card on Delivery'];

export default function CartScreen() {
  const {
    cart,
    cartTotal,
    updateQuantity,
    removeFromCart,
    placeOrder,
    profile,
  } = useStore();

  const [shippingAddress, setShippingAddress] = useState(profile.address);
  const [phone, setPhone] = useState(profile.phone);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setShippingAddress(profile.address);
    setPhone(profile.phone);
  }, [profile.address, profile.phone]);

  const handleCheckout = async () => {
    if (!shippingAddress.trim() || !phone.trim()) {
      Alert.alert('Missing Details', 'Please enter a delivery address and phone number.');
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
        'Order Placed!',
        `Order ${order.id} for ${formatCurrency(order.totalAmount)} has been saved.`,
        [{ text: 'View Orders', onPress: () => router.push('/(customer)/orders') }]
      );
    } catch (err) {
      Alert.alert('Checkout Failed', err?.message || 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>
          Browse our 50+ water purifiers, filters, pumps, and spare parts to get started.
        </Text>
        <Pressable
          onPress={() => router.push('/(customer)')}
          style={styles.browseBtn}
        >
          <Text style={styles.browseBtnText}>Browse Catalog</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Cart Items ({cart.length})</Text>

      {cart.map((item) => (
        <CartItemRow
          key={item.product.id}
          item={item}
          unitPrice={item.product.retailPrice}
          onIncrement={() => updateQuantity(item.product.id, item.quantity + 1)}
          onDecrement={() => updateQuantity(item.product.id, item.quantity - 1)}
          onRemove={() => removeFromCart(item.product.id)}
        />
      ))}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Delivery & Payment</Text>

        <Text style={styles.label}>Delivery Address</Text>
        <TextInput
          value={shippingAddress}
          onChangeText={setShippingAddress}
          multiline
          placeholder="Enter full delivery address"
          placeholderTextColor={COLORS.textMuted}
          style={[styles.input, styles.multilineInput]}
        />

        <Text style={styles.label}>Contact Phone</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="Enter phone number"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>Payment Method</Text>
        <View style={styles.paymentRow}>
          {PAYMENT_METHODS.map((method) => {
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
        <Text style={styles.sectionTitle}>Order Summary</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>{formatCurrency(cartTotal)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Standard Delivery</Text>
          <Text style={styles.freeText}>FREE</Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total Payable</Text>
          <Text style={styles.totalValue}>{formatCurrency(cartTotal)}</Text>
        </View>

        <Pressable
          onPress={handleCheckout}
          disabled={submitting}
          style={[styles.checkoutBtn, submitting && { opacity: 0.7 }]}
        >
          <Text style={styles.checkoutBtnText}>
            {submitting
              ? 'Placing Order...'
              : `Place Order • ${formatCurrency(cartTotal)}`}
          </Text>
        </Pressable>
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
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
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
    marginBottom: 4,
    marginTop: SPACING.sm,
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
    minHeight: 68,
    textAlignVertical: 'top',
  },
  paymentRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  paymentChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  paymentChipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  paymentChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  paymentChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  freeText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.success,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
    marginTop: SPACING.xs,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  checkoutBtn: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  checkoutBtnText: {
    color: COLORS.surface,
    fontSize: 15,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    backgroundColor: COLORS.background,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  browseBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
  },
  browseBtnText: {
    color: COLORS.surface,
    fontSize: 15,
    fontWeight: '700',
  },
});
