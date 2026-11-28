/**
 * Firebase security: anonymous sign-in and App Check.
 *
 * The Realtime Database is read and written through the Firebase JS SDK
 * (src/config/firebase.ts). This module:
 *  - signs the user in anonymously with the JS SDK, so every database
 *    request carries an auth token (rules can later require auth != null);
 *  - gets App Check tokens from the native SDK (Play Integrity in release,
 *    debug provider in development) and hands them to the JS SDK.
 *
 * Nothing here blocks the app: every step fails silently, so the app keeps
 * working when a provider is not yet enabled in the Firebase console. The
 * database rules are not changed by this module.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp as getNativeApp } from '@react-native-firebase/app';
import {
  ReactNativeFirebaseAppCheckProvider,
  getToken as getNativeAppCheckToken,
  initializeAppCheck as initializeNativeAppCheck,
} from '@react-native-firebase/app-check';
import {
  CustomProvider,
  initializeAppCheck as initializeWebAppCheck,
} from 'firebase/app-check';
import {
  getReactNativePersistence,
  initializeAuth,
  signInAnonymously,
  type Auth,
} from 'firebase/auth';
import app from './firebase';

// App Check tokens last one hour by default; refresh a bit before that.
const TOKEN_LIFETIME_MS = 55 * 60 * 1000;

let started = false;
let auth: Auth | null = null;

export function getFirebaseAuth(): Auth | null {
  return auth;
}

async function setUpAppCheck(): Promise<void> {
  const provider = new ReactNativeFirebaseAppCheckProvider();
  provider.configure({
    android: { provider: __DEV__ ? 'debug' : 'playIntegrity' },
    apple: { provider: __DEV__ ? 'debug' : 'appAttestWithDeviceCheckFallback' },
  });
  const nativeAppCheck = await initializeNativeAppCheck(getNativeApp(), {
    provider,
    isTokenAutoRefreshEnabled: true,
  });

  initializeWebAppCheck(app, {
    provider: new CustomProvider({
      getToken: async () => {
        const { token } = await getNativeAppCheckToken(nativeAppCheck, false);
        return { token, expireTimeMillis: Date.now() + TOKEN_LIFETIME_MS };
      },
    }),
    isTokenAutoRefreshEnabled: true,
  });
}

async function setUpAnonymousAuth(): Promise<void> {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
  const current = auth;
  // Wait for the persisted session before deciding to sign in again.
  await current.authStateReady();
  if (!current.currentUser) {
    await signInAnonymously(current);
  }
}

/** Starts App Check and anonymous sign-in once. Never throws. */
export function initFirebaseSecurity(): void {
  if (started) {
    return;
  }
  started = true;

  setUpAppCheck().catch(error => {
    if (__DEV__) {
      console.warn('App Check not started:', error);
    }
  });

  setUpAnonymousAuth().catch(error => {
    if (__DEV__) {
      console.warn('Anonymous sign-in failed:', error);
    }
  });
}
