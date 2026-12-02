import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';

function toIso(ts) {
  if (ts?.toDate) return ts.toDate().toISOString();
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
}

/**
 * Subscribes to all orders in real time so new customer/dealer orders
 * appear in the Admin Dashboard immediately.
 */
export function subscribeToOrders(onData, onError) {
  const q = collection(db, 'orders');
  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...d.data(),
          createdAt: toIso(d.data().createdAt),
        }))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      onData(orders);
    },
    onError
  );
}

export async function updateOrderStatus(orderId, status) {
  await updateDoc(doc(db, 'orders', orderId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Subscribes to all dealer accounts (`role == 'dealer'`).
 */
export function subscribeToDealers(onData, onError) {
  const q = query(collection(db, 'users'), where('role', '==', 'dealer'));
  return onSnapshot(
    q,
    (snapshot) => {
      const dealers = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...d.data(),
          createdAt: toIso(d.data().createdAt),
        }))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      onData(dealers);
    },
    onError
  );
}

export async function updateDealerApproval(dealerUid, dealerStatus) {
  await updateDoc(doc(db, 'users', dealerUid), {
    dealerStatus,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Subscribes to all customer service requests.
 */
export function subscribeToServiceRequests(onData, onError) {
  const q = collection(db, 'serviceRequests');
  return onSnapshot(
    q,
    (snapshot) => {
      const requests = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...d.data(),
          createdAt: toIso(d.data().createdAt),
        }))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      onData(requests);
    },
    onError
  );
}

export async function updateServiceRequestStatus(requestId, status) {
  await updateDoc(doc(db, 'serviceRequests', requestId), {
    status,
    updatedAt: serverTimestamp(),
  });
}
