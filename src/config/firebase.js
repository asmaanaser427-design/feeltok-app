// Firebase setup: this is the only file that talks to the Firebase SDK directly
// to create the app. Everything else imports `auth` and `db` from here.
//
// Keys come from .env (never committed). Expo only exposes env variables
// that start with EXPO_PUBLIC_ to the app. See .env.example.
import { Platform } from 'react-native';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

if (!firebaseConfig.apiKey) {
  throw new Error(
    'Firebase keys are missing. Copy .env.example to .env, fill in the values, ' +
      'then restart with: npx expo start --clear'
  );
}

// Reuse the app if it already exists (avoids errors on hot reload).
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// On phones we store the login in AsyncStorage so users stay logged in
// after closing the app. On the web (admin panel) the browser handles it.
function createAuth() {
  if (Platform.OS === 'web') return getAuth(app);
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    // initializeAuth throws if it already ran (hot reload), so reuse it.
    return getAuth(app);
  }
}

export const auth = createAuth();
export const db = getFirestore(app);
export default app;
