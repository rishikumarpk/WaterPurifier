import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { MOCK_PRODUCTS } from '@/data/products';
import { db, isFirebaseConfigured } from './firebase';

/**
 * Fetches active products from Firestore `products` collection.
 * Returns null if Firebase is not configured or the collection is empty.
 */
export async function fetchProductsFromFirestore() {
  if (!isFirebaseConfigured || !db) return null;

  const q = query(collection(db, 'products'), where('isActive', '==', true));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;

  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

/**
 * Seeds all 52 mock products into Firestore `products/{id}` using a batch write.
 * Safe to run multiple times (overwrites by product ID).
 */
export async function seedProductsToFirestore() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Check mobile/.env.');
  }

  const batch = writeBatch(db);
  for (const product of MOCK_PRODUCTS) {
    const ref = doc(db, 'products', product.id);
    batch.set(ref, {
      ...product,
      updatedAt: serverTimestamp(),
    });
  }
  await batch.commit();
  return MOCK_PRODUCTS.length;
}

/**
 * Creates a new order document in Firestore `orders`.
 */
export async function createOrderInFirestore(uid, orderData) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }

  const payload = {
    userId: uid,
    userRole: orderData.userRole || 'customer',
    customerName: orderData.customerName || '',
    businessName: orderData.businessName || '',
    items: orderData.items,
    totalAmount: orderData.totalAmount,
    shippingAddress: orderData.shippingAddress,
    phone: orderData.phone,
    paymentMethod: orderData.paymentMethod,
    status: 'pending',
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'orders'), payload);
  return {
    id: docRef.id,
    ...payload,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Fetches all orders belonging to the signed-in user, sorted newest-first.
 */
export async function fetchUserOrdersFromFirestore(uid) {
  if (!isFirebaseConfigured || !db || !uid) return [];

  const q = query(collection(db, 'orders'), where('userId', '==', uid));
  const snapshot = await getDocs(q);

  const list = snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
      createdAt: data.createdAt?.toDate
        ? data.createdAt.toDate().toISOString()
        : new Date().toISOString(),
    };
  });

  return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/**
 * Creates a new service request in Firestore `serviceRequests`.
 */
export async function createServiceRequestInFirestore(uid, requestData) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }

  const payload = {
    userId: uid,
    customerName: requestData.customerName || '',
    purifierModel: requestData.purifierModel,
    issueType: requestData.issueType,
    preferredDate: requestData.preferredDate,
    address: requestData.address,
    notes: requestData.notes || '',
    status: 'open',
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'serviceRequests'), payload);
  return {
    id: docRef.id,
    ...payload,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Fetches all service requests belonging to the signed-in user, sorted newest-first.
 */
export async function fetchUserServiceRequestsFromFirestore(uid) {
  if (!isFirebaseConfigured || !db || !uid) return [];

  const q = query(collection(db, 'serviceRequests'), where('userId', '==', uid));
  const snapshot = await getDocs(q);

  const list = snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
      createdAt: data.createdAt?.toDate
        ? data.createdAt.toDate().toISOString()
        : new Date().toISOString(),
    };
  });

  return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/**
 * Updates the user's profile fields in Firestore `users/{uid}`.
 */
export async function updateUserProfileInFirestore(uid, profileData) {
  if (!isFirebaseConfigured || !db || !uid) {
    throw new Error('Firebase is not configured.');
  }

  const ref = doc(db, 'users', uid);
  await setDoc(
    ref,
    {
      name: profileData.name,
      email: profileData.email,
      phone: profileData.phone,
      address: profileData.address,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
