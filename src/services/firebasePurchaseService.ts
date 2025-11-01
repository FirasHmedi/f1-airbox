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

// Decode purchase token back to original (if needed)
const decodePurchaseToken = (encodedToken: string): string => {
  // Note: This is a one-way encoding for safety, we store the original token in the data
  return encodedToken;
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
      console.log('✅ Purchase found in Firebase:', purchaseData);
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

// Get all purchases for a device
export const getDevicePurchases = async (
  deviceId: string
): Promise<PurchaseRecord[]> => {
  try {
    console.log('📱 Getting device purchases from Firebase...');

    const purchasesRef = ref(database, FIREBASE_PATHS.PURCHASES);
    const snapshot = await get(purchasesRef);

    if (snapshot.exists()) {
      const purchases = snapshot.val() as Record<string, PurchaseRecord>;
      const purchaseList = Object.values(purchases).filter(
        purchase => purchase.deviceId === deviceId
      );
      console.log(`✅ Found ${purchaseList.length} purchases for device`);
      return purchaseList;
    } else {
      console.log('❌ No purchases found for device');
      return [];
    }
  } catch (error) {
    console.error('❌ Failed to get device purchases:', error);
    return [];
  }
};

// Check if purchase is active in Firebase
export const isPurchaseActiveInFirebase = async (
  purchaseToken: string
): Promise<boolean> => {
  try {
    const encodedToken = encodePurchaseToken(purchaseToken);
    const purchaseRef = ref(
      database,
      `${FIREBASE_PATHS.PURCHASES}/${encodedToken}`
    );
    const snapshot = await get(purchaseRef);

    if (snapshot.exists()) {
      const purchaseData = snapshot.val() as PurchaseRecord;
      return purchaseData.isActive !== false; // Default to true if not specified
    }

    return false;
  } catch (error) {
    console.error('❌ Failed to check purchase status in Firebase:', error);
    return false;
  }
};

// Deactivate purchase (for refunds or cancellations)
export const deactivatePurchaseInFirebase = async (
  purchaseToken: string
): Promise<boolean> => {
  try {
    console.log('🚫 Deactivating purchase in Firebase...');

    // Update purchase record
    const encodedToken = encodePurchaseToken(purchaseToken);
    const purchaseRef = ref(
      database,
      `${FIREBASE_PATHS.PURCHASES}/${encodedToken}/isActive`
    );
    await set(purchaseRef, false);

    console.log('✅ Purchase deactivated in Firebase');
    return true;
  } catch (error) {
    console.error('❌ Failed to deactivate purchase in Firebase:', error);
    return false;
  }
};

// Get purchase analytics data
export const getPurchaseAnalytics = async (): Promise<{
  totalPurchases: number;
  activePurchases: number;
  platformBreakdown: Record<string, number>;
  recentPurchases: PurchaseRecord[];
}> => {
  try {
    console.log('📊 Getting purchase analytics from Firebase...');

    // Get all purchases
    const purchasesRef = ref(database, FIREBASE_PATHS.PURCHASES);
    const snapshot = await get(purchasesRef);

    if (!snapshot.exists()) {
      return {
        totalPurchases: 0,
        activePurchases: 0,
        platformBreakdown: {},
        recentPurchases: [],
      };
    }

    const purchases = snapshot.val() as Record<string, PurchaseRecord>;
    const purchaseList = Object.values(purchases);

    // Calculate analytics
    const totalPurchases = purchaseList.length;
    const activePurchases = purchaseList.filter(
      p => p.isActive !== false
    ).length;

    const platformBreakdown = purchaseList.reduce((acc, purchase) => {
      acc[purchase.platform] = (acc[purchase.platform] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Get recent purchases (last 10)
    const recentPurchases = purchaseList
      .sort((a, b) => b.purchaseDate - a.purchaseDate)
      .slice(0, 10);

    console.log('✅ Analytics retrieved:', {
      totalPurchases,
      activePurchases,
      platformBreakdown,
    });

    return {
      totalPurchases,
      activePurchases,
      platformBreakdown,
      recentPurchases,
    };
  } catch (error) {
    console.error('❌ Failed to get purchase analytics:', error);
    return {
      totalPurchases: 0,
      activePurchases: 0,
      platformBreakdown: {},
      recentPurchases: [],
    };
  }
};

// Clean up old inactive purchases (for maintenance)
export const cleanupInactivePurchases = async (
  olderThanDays: number = 30
): Promise<number> => {
  try {
    console.log('🧹 Cleaning up old inactive purchases...');

    const cutoffDate = Date.now() - olderThanDays * 24 * 60 * 60 * 1000;
    const purchasesRef = ref(database, FIREBASE_PATHS.PURCHASES);
    const snapshot = await get(purchasesRef);

    if (!snapshot.exists()) {
      return 0;
    }

    const purchases = snapshot.val() as Record<string, PurchaseRecord>;
    let cleanedCount = 0;

    for (const [encodedToken, purchase] of Object.entries(purchases)) {
      if (!purchase.isActive && purchase.purchaseDate < cutoffDate) {
        // Remove from purchases collection
        const purchaseRef = ref(
          database,
          `${FIREBASE_PATHS.PURCHASES}/${encodedToken}`
        );
        await set(purchaseRef, null);

        cleanedCount++;
      }
    }

    console.log(`✅ Cleaned up ${cleanedCount} old purchases`);
    return cleanedCount;
  } catch (error) {
    console.error('❌ Failed to cleanup purchases:', error);
    return 0;
  }
};
