import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { MOCK_PRODUCTS } from '@/data/products';
import {
  createOrderInFirestore,
  createServiceRequestInFirestore,
  fetchProductsFromFirestore,
  fetchUserOrdersFromFirestore,
  fetchUserServiceRequestsFromFirestore,
  updateUserProfileInFirestore,
} from '@/services/firestoreService';
import { useAuth } from './AuthContext';

const StoreContext = createContext(null);

const EMPTY_PROFILE = {
  name: '',
  email: '',
  phone: '',
  address: '',
};

/**
 * Provides shared app state (products, cart, orders, service requests, profile)
 * backed by Cloud Firestore when Firebase is configured and a user is signed in.
 */
export function StoreProvider({ children }) {
  const { user, userProfile, isFirebaseConfigured, refreshProfile } = useAuth();

  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [productsSource, setProductsSource] = useState('mock');
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);
  const [profile, setProfile] = useState(EMPTY_PROFILE);

  const reloadProducts = useCallback(async () => {
    try {
      const firestoreProducts = await fetchProductsFromFirestore();
      if (firestoreProducts && firestoreProducts.length > 0) {
        setProducts(firestoreProducts);
        setProductsSource('firestore');
      } else {
        setProducts(MOCK_PRODUCTS);
        setProductsSource('mock');
      }
    } catch (err) {
      console.warn('Using mock products (Firestore fetch failed):', err.message);
      setProducts(MOCK_PRODUCTS);
      setProductsSource('mock');
    }
  }, []);

  useEffect(() => {
    reloadProducts();
  }, [reloadProducts]);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      setServiceRequests([]);
      setProfile(EMPTY_PROFILE);
      setCart([]);
      return;
    }

    setProfile({
      name: userProfile?.name || '',
      email: userProfile?.email || user.email || '',
      phone: userProfile?.phone || '',
      address: userProfile?.address || '',
    });

    if (isFirebaseConfigured) {
      fetchUserOrdersFromFirestore(user.uid)
        .then(setOrders)
        .catch((err) => console.warn('Failed to load orders:', err.message));

      fetchUserServiceRequestsFromFirestore(user.uid)
        .then(setServiceRequests)
        .catch((err) => console.warn('Failed to load services:', err.message));
    }
  }, [user, userProfile, isFirebaseConfigured]);

  const isDealer =
    userProfile?.role === 'dealer' && userProfile?.dealerStatus === 'approved';

  const getUnitPrice = useCallback(
    (product) => (isDealer ? product.wholesalePrice : product.retailPrice),
    [isDealer]
  );

  const getMinOrderQty = useCallback(
    (product) => (isDealer ? Math.min(product.minBulkQty || 1, product.stock || 1) : 1),
    [isDealer]
  );

  const addToCart = (product, quantity) => {
    const minQty = getMinOrderQty(product);
    const initialQty = quantity !== undefined ? Math.max(quantity, minQty) : minQty;

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + (quantity || 1), product.stock),
              }
            : item
        );
      }
      return [...prev, { product, quantity: Math.min(initialQty, product.stock) }];
    });
  };

  const updateQuantity = (productId, nextQty) => {
    setCart((prev) => {
      const target = prev.find((item) => item.product.id === productId);
      if (!target) return prev;
      const minQty = getMinOrderQty(target.product);
      if (nextQty < minQty) {
        return prev.filter((item) => item.product.id !== productId);
      }
      return prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(nextQty, item.product.stock) }
          : item
      );
    });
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
        (sum, item) => sum + getUnitPrice(item.product) * item.quantity,
        0
      ),
    [cart, getUnitPrice]
  );

  const placeOrder = async ({ shippingAddress, phone, paymentMethod }) => {
    if (!user) throw new Error('You must be signed in to place an order.');

    const orderPayload = {
      userRole: userProfile?.role || 'customer',
      customerName: profile.name || user.email,
      businessName: userProfile?.businessName || '',
      items: cart.map((item) => ({
        productId: item.product.id,
        sku: item.product.sku,
        name: item.product.name,
        price: getUnitPrice(item.product),
        quantity: item.quantity,
      })),
      totalAmount: cartTotal,
      shippingAddress,
      phone,
      paymentMethod,
    };

    const created = await createOrderInFirestore(user.uid, orderPayload);
    setOrders((prev) => [created, ...prev]);
    clearCart();
    return created;
  };

  const bookService = async ({
    purifierModel,
    issueType,
    preferredDate,
    address,
    notes,
  }) => {
    if (!user) throw new Error('You must be signed in to book a service.');

    const created = await createServiceRequestInFirestore(user.uid, {
      customerName: profile.name || user.email,
      purifierModel,
      issueType,
      preferredDate,
      address,
      notes,
    });

    setServiceRequests((prev) => [created, ...prev]);
    return created;
  };

  const updateProfile = async (nextProfile) => {
    if (!user) throw new Error('You must be signed in to update your profile.');
    const merged = { ...profile, ...nextProfile };
    await updateUserProfileInFirestore(user.uid, merged);
    setProfile(merged);
    await refreshProfile();
  };

  const value = {
    isDealer,
    getUnitPrice,
    getMinOrderQty,
    products,
    productsSource,
    reloadProducts,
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

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
