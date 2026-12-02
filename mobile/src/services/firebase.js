import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { getApp, getApps, initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

const extraFirebase =
  Constants.expoConfig?.extra?.firebase ||
  Constants.manifest2?.extra?.expoClient?.extra?.firebase ||
  Constants.manifest?.extra?.firebase ||
  {};

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || extraFirebase.apiKey,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || extraFirebase.authDomain,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || extraFirebase.projectId,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || extraFirebase.storageBucket,
  messagingSenderId:
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || extraFirebase.messagingSenderId,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || extraFirebase.appId,
};

/**
 * True when the user has provided their Firebase project config in `mobile/.env`.
 */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId &&
    !firebaseConfig.apiKey.includes('your_api_key')
);

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

  const { getAuth, initializeAuth, getReactNativePersistence } = firebaseAuth;

  if (Platform.OS !== 'web' && typeof getReactNativePersistence === 'function') {
    try {
      auth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });
    } catch {
      // Fast Refresh may re-run this module when auth is already initialized
      auth = getAuth(app);
    }
  } else {
    auth = getAuth(app);
  }

  db = getFirestore(app);
}

export const firebaseDebugInfo = {
  hasEnvApiKey: Boolean(process.env.EXPO_PUBLIC_FIREBASE_API_KEY),
  hasExtraApiKey: Boolean(extraFirebase.apiKey),
  hasProjectId: Boolean(firebaseConfig.projectId),
  hasAppId: Boolean(firebaseConfig.appId),
  hasExpoConfig: Boolean(Constants.expoConfig),
  hasManifest2: Boolean(Constants.manifest2),
};

if (__DEV__) {
  console.log('[Firebase] Status:', {
    isFirebaseConfigured,
    hasAuth: Boolean(auth),
    hasDb: Boolean(db),
    ...firebaseDebugInfo,
  });
}

export { app, auth, db };
