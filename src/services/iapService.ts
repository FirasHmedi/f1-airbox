import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { ErrorCode, Product, Purchase, useIAP } from 'react-native-iap';

// Product IDs for Android
export const ANDROID_PRODUCT_IDS = {
  PRO_VERSION: 'com.widgis.carswidgis.pro_version',
};

// Storage keys
const STORAGE_KEYS = {
  IS_PRO_USER: 'is_pro_user',
  PURCHASE_TOKEN: 'purchase_token',
};

export interface IAPService {
  connected: boolean;
  products: Product[];
  isProUser: boolean;
  isLoading: boolean;
  error: string | null;
  initializeIAP: () => Promise<void>;
  purchaseProVersion: () => Promise<void>;
  restorePurchases: () => Promise<void>;
  checkProStatus: () => Promise<boolean>;
}

export const useIAPService = (): IAPService => {
  const {
    connected,
    products,
    fetchProducts,
    requestPurchase,
    getAvailablePurchases,
    finishTransaction,
  } = useIAP({
    onPurchaseSuccess: async (purchase: Purchase) => {
      console.log('Purchase successful:', purchase);
      await handleSuccessfulPurchase(purchase);
    },
    onPurchaseError: error => {
      console.error('Purchase failed:', error);
      handlePurchaseError(error);
    },
  });

  const [isProUser, setIsProUser] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Auto-initialize IAP when connected (non-blocking)
  useEffect(() => {
    if (connected && Platform.OS === 'android' && !isInitialized) {
      // Run initialization in background without blocking UI
      initializeIAP().catch(console.error);
    }
  }, [connected, isInitialized]);

  // Initialize IAP and fetch products
  const initializeIAP = async () => {
    if (isInitialized) return; // Prevent multiple initializations

    try {
      console.log('IAP Service: Initializing IAP...');
      console.log('IAP Service: Connected:', connected);
      console.log('IAP Service: Platform:', Platform.OS);

      setIsLoading(true);
      setError(null);

      if (connected) {
        console.log('IAP Service: Fetching products...');
        // Fetch the pro version product
        const fetchedProducts = await fetchProducts({
          skus: [ANDROID_PRODUCT_IDS.PRO_VERSION],
          type: 'in-app',
        });
        console.log('IAP Service: Fetched products:', fetchedProducts);

        // Check if user already has pro version
        await checkProStatus();
        setIsInitialized(true);
      } else {
        console.log('IAP Service: Not connected to Google Play');
      }
    } catch (err) {
      console.error('Failed to initialize IAP:', err);
      setError('Failed to initialize in-app purchases');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle successful purchase
  const handleSuccessfulPurchase = async (purchase: Purchase) => {
    try {
      // Store purchase information
      await AsyncStorage.setItem(STORAGE_KEYS.IS_PRO_USER, 'true');
      await AsyncStorage.setItem(
        STORAGE_KEYS.PURCHASE_TOKEN,
        purchase.purchaseToken || ''
      );

      setIsProUser(true);

      // Finish the transaction
      await finishTransaction({ purchase, isConsumable: false });

      Alert.alert(
        'Purchase Successful!',
        'Welcome to F1 Widgi Pro! You now have access to all premium features.',
        [{ text: 'OK' }]
      );
    } catch (err) {
      console.error('Failed to process purchase:', err);
      setError('Failed to process purchase');
    }
  };

  // Handle purchase errors
  const handlePurchaseError = (error: any) => {
    let errorMessage = 'Purchase failed. Please try again.';

    switch (error.code) {
      case ErrorCode.UserCancelled:
        // User cancelled - no action needed
        return;
      case ErrorCode.ItemUnavailable:
        errorMessage = 'This item is not available for purchase';
        break;
      case ErrorCode.ServiceError:
        errorMessage =
          'Google Play services are unavailable. Please check your connection.';
        break;
      case ErrorCode.DeveloperError:
        errorMessage = 'Configuration error. Please contact support.';
        break;
      case ErrorCode.NetworkError:
        errorMessage = 'Network error. Please check your internet connection.';
        break;
      default:
        errorMessage = error.message || errorMessage;
    }

    setError(errorMessage);
    Alert.alert('Purchase Failed', errorMessage);
  };

  // Purchase pro version
  const purchaseProVersion = async () => {
    try {
      setIsLoading(true);
      setError(null);

      if (!connected) {
        throw new Error('Not connected to Google Play');
      }

      const proProduct = products.find(
        p => p.id === ANDROID_PRODUCT_IDS.PRO_VERSION
      );
      if (!proProduct) {
        throw new Error('Pro version product not found');
      }

      await requestPurchase({
        request: {
          android: {
            skus: [ANDROID_PRODUCT_IDS.PRO_VERSION],
          },
        },
        type: 'in-app',
      });
    } catch (err) {
      console.error('Failed to purchase pro version:', err);
      setError('Failed to initiate purchase');
      Alert.alert(
        'Purchase Error',
        'Failed to initiate purchase. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Restore purchases
  const restorePurchases = async () => {
    try {
      console.log('IAP Service: Starting restore purchases...');
      setIsLoading(true);
      setError(null);

      if (!connected) {
        throw new Error('Not connected to Google Play');
      }

      const purchases = await getAvailablePurchases();
      console.log('IAP Service: Available purchases:', purchases);

      const proPurchase = Array.isArray(purchases)
        ? purchases.find(p => p.productId === ANDROID_PRODUCT_IDS.PRO_VERSION)
        : null;

      if (proPurchase) {
        console.log('IAP Service: Found pro purchase, restoring...');
        await handleSuccessfulPurchase(proPurchase);
        Alert.alert(
          'Purchases Restored!',
          'Your previous purchase has been successfully restored.'
        );
      } else {
        console.log('IAP Service: No pro purchase found');
        Alert.alert(
          'No Purchases Found',
          "No previous purchases were found to restore.\n\nMake sure you're signed in with the same Google account you used to purchase the app."
        );
      }
    } catch (err) {
      console.error('Failed to restore purchases:', err);
      setError('Failed to restore purchases');
      Alert.alert(
        'Restore Failed',
        'Failed to restore purchases. Please check your internet connection and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Check pro status from storage
  const checkProStatus = async (): Promise<boolean> => {
    try {
      const isPro = await AsyncStorage.getItem(STORAGE_KEYS.IS_PRO_USER);
      const proStatus = isPro === 'true';
      setIsProUser(proStatus);
      return proStatus;
    } catch (err) {
      console.error('Failed to check pro status:', err);
      return false;
    }
  };

  return {
    connected,
    products,
    isProUser,
    isLoading,
    error,
    initializeIAP,
    purchaseProVersion,
    restorePurchases,
    checkProStatus,
  };
};

// Helper function to check if user is pro (for use in other components)
export const checkIsProUser = async (): Promise<boolean> => {
  try {
    const isPro = await AsyncStorage.getItem(STORAGE_KEYS.IS_PRO_USER);
    return isPro === 'true';
  } catch (err) {
    console.error('Failed to check pro status:', err);
    return false;
  }
};

// Helper function to clear pro status (for testing)
export const clearProStatus = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.IS_PRO_USER);
    await AsyncStorage.removeItem(STORAGE_KEYS.PURCHASE_TOKEN);
  } catch (err) {
    console.error('Failed to clear pro status:', err);
  }
};
