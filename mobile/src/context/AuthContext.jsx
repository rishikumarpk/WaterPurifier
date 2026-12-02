import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { createContext, useContext, useEffect, useState } from 'react';
import { auth, db, isFirebaseConfigured } from '@/services/firebase';

const AuthContext = createContext(null);

/**
 * Manages Firebase Authentication state and loads the signed-in user's
 * role & profile from Firestore `users/{uid}`.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUserProfile = async (uid) => {
    if (!db || !uid) return null;
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const data = { uid, ...snap.data() };
      setUserProfile(data);
      return data;
    }
    return null;
  };

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await loadUserProfile(firebaseUser.uid);
        } catch (err) {
          console.warn('Failed to load user profile:', err.message);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase is not configured. Add your keys in mobile/.env.');
    }
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const profile = await loadUserProfile(cred.user.uid);
    return { user: cred.user, profile };
  };

  const registerCustomer = async ({ name, email, password, phone, address }) => {
    if (!isFirebaseConfigured || !auth || !db) {
      throw new Error('Firebase is not configured. Add your keys in mobile/.env.');
    }

    const cred = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    const profileDoc = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      role: 'customer',
      createdAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', cred.user.uid), profileDoc);
    setUserProfile({ uid: cred.user.uid, ...profileDoc });
    return cred.user;
  };

  const registerDealer = async ({
    name,
    businessName,
    gstNumber,
    email,
    password,
    phone,
    address,
  }) => {
    if (!isFirebaseConfigured || !auth || !db) {
      throw new Error('Firebase is not configured. Add your keys in mobile/.env.');
    }

    const cred = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    const profileDoc = {
      name: name.trim(),
      businessName: businessName.trim(),
      gstNumber: (gstNumber || '').trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      role: 'dealer',
      dealerStatus: 'pending',
      createdAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', cred.user.uid), profileDoc);
    setUserProfile({ uid: cred.user.uid, ...profileDoc });
    return cred.user;
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setUser(null);
    setUserProfile(null);
  };

  const value = {
    user,
    userProfile,
    loading,
    isFirebaseConfigured,
    login,
    registerCustomer,
    registerDealer,
    logout,
    refreshProfile: () => loadUserProfile(user?.uid),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
