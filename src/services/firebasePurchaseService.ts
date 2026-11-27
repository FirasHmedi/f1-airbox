import { get, ref, set } from 'firebase/database';
import { Platform } from 'react-native';
import { database } from '../config/firebase';

// Purchase data interface
export interface PurchaseRecord {
  purchaseToken: string;
  userId?: string; // Optional user ID if you implement authentication
  deviceId: string;
  platform: string;
  appVersion: string;
  purchaseDate: number;
  timestamp: number; // Numeric timestamp for consistency
  isActive: boolean;
  productId: string;
  price?: string;
  currency?: string;
  country?: string;
  // Additional metadata
  deviceInfo?: {
    model?: string;
    osVersion?: string;
    appBuild?: string;
  };
}

// Firebase paths
const FIREBASE_PATHS = {
  PURCHASES: 'purchases',
};

// Encode purchase token for Firebase path safety
const encodePurchaseToken = (token: string): string => {
  // Replace invalid Firebase path characters with safe alternatives
  return token
    .replace(/[.#$[\]|]/g, '_') // Replace invalid chars with underscore
    .replace(/[^a-zA-Z0-9_-]/g, '_'); // Replace any other non-alphanumeric chars
};

// Store purchase record in Firebase
export const storePurchaseInFirebase = async (
  purchaseToken: string,
  deviceId: string,
  productId: string = 'pro_version',
  additionalData?: Partial<PurchaseRecord>
): Promise<boolean> => {
  try {
    console.log('🔥 Storing purchase in Firebase...');

    const purchaseRecord: PurchaseRecord = {
      purchaseToken,
      deviceId,
      platform: Platform.OS,
      appVersion: '1.0.0', // You can get this from package.json or app config
      purchaseDate: Date.now(),
      timestamp: Date.now(), // Use client-side timestamp for consistency
      isActive: true,
      productId,
      ...additionalData,
    };

    // Store in purchases collection (use encoded token for path safety)
    const encodedToken = encodePurchaseToken(purchaseToken);
    const purchaseRef = ref(
      database,
      `${FIREBASE_PATHS.PURCHASES}/${encodedToken}`
    );
    await set(purchaseRef, purchaseRecord);

    console.log('✅ Purchase stored in Firebase successfully');
    return true;
  } catch (error) {
    console.error('❌ Failed to store purchase in Firebase:', error);
    return false;
  }
};

// Verify purchase token in Firebase
export const verifyPurchaseInFirebase = async (
  purchaseToken: string
): Promise<PurchaseRecord | null> => {
  try {
    console.log('🔍 Verifying purchase in Firebase...');

    const encodedToken = encodePurchaseToken(purchaseToken);
    const purchaseRef = ref(
      database,
      `${FIREBASE_PATHS.PURCHASES}/${encodedToken}`
    );
    const snapshot = await get(purchaseRef);

    if (snapshot.exists()) {
      const purchaseData = snapshot.val() as PurchaseRecord;
      console.log('✅ Purchase found in Firebase');
      return purchaseData;
    } else {
      console.log('❌ Purchase not found in Firebase');
      return null;
    }
  } catch (error) {
    console.error('❌ Failed to verify purchase in Firebase:', error);
    return null;
  }
};

// Pas de lecture de la liste complète des achats : les règles Realtime Database
// l'interdisent (accès par jeton seulement, voir firebase-rules.json).
