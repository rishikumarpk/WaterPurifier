import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { createContext, useContext, useEffect, useState } from 'react';
import { auth, db, isFirebaseConfigured } from '../services/firebase';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setLoading(false);
      return undefined;
    }

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setAdminUser(null);
        setLoading(false);
        return;
      }

      try {
        const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (snap.exists() && snap.data().role === 'admin') {
          setAdminUser({ uid: firebaseUser.uid, ...snap.data() });
          setAuthError('');
        } else {
          await signOut(auth);
          setAdminUser(null);
          setAuthError(
            `Access denied. Add a Firestore document at users/${firebaseUser.uid} with role: "admin".`
          );
        }
      } catch (err) {
        setAuthError(err.message || 'Failed to verify admin role.');
        setAdminUser(null);
      } finally {
        setLoading(false);
      }
    });

    return unsub;
  }, []);

  const login = async (email, password) => {
    setAuthError('');
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase is not configured. Check admin/.env.');
    }
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const logout = async () => {
    if (auth) await signOut(auth);
    setAdminUser(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{ adminUser, loading, authError, isFirebaseConfigured, login, logout }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}
