import { createContext, useContext, useMemo, useState } from 'react';

const StoreContext = createContext(null);

const INITIAL_PROFILE = {
  name: 'Guest Customer',
  email: 'customer@example.com',
  phone: '+91 98765 43210',
  address: '42 MG Road, Indiranagar, Bengaluru 560038',
};

/**
 * Provides shared app state (cart, orders, service requests, profile)
 * across all customer screens. In Stage 3, the mutators here will sync
 * directly with Cloud Firestore.
 */
export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);
  const [profile, setProfile] = useState(INITIAL_PROFILE);

  const addToCart = (product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) }
            : item
        );
      }
      return [...prev, { product, quantity: Math.min(quantity, product.stock) }];
    });
  };

  const updateQuantity = (productId, nextQty) => {
    if (nextQty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(nextQty, item.product.stock) }
          : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + item.product.retailPrice * item.quantity,
        0
      ),
    [cart]
  );

  const placeOrder = ({ shippingAddress, phone, paymentMethod }) => {
    const newOrder = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      userRole: 'customer',
      items: cart.map((item) => ({
        productId: item.product.id,
        sku: item.product.sku,
        name: item.product.name,
        price: item.product.retailPrice,
        quantity: item.quantity,
      })),
      totalAmount: cartTotal,
      shippingAddress,
      phone,
      paymentMethod,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const bookService = ({ purifierModel, issueType, preferredDate, address, notes }) => {
    const newRequest = {
      id: `SRV-${Date.now().toString().slice(-6)}`,
      purifierModel,
      issueType,
      preferredDate,
      address,
      notes,
      status: 'open',
      createdAt: new Date().toISOString(),
    };

    setServiceRequests((prev) => [newRequest, ...prev]);
    return newRequest;
  };

  const updateProfile = (nextProfile) => {
    setProfile((prev) => ({ ...prev, ...nextProfile }));
  };

  const value = {
    cart,
    cartCount,
    cartTotal,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    orders,
    placeOrder,
    serviceRequests,
    bookService,
    profile,
    updateProfile,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

/**
 * Custom hook to access store state and actions.
 */
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
