import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  finishTransaction,
  getAvailablePurchases,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
} from 'react-native-iap';
import { syncSubscriptionStatus } from '../utils/androidSharedPreferences';
import { logEvent, recordError, setCustomKey } from '../utils/crashlytics';
import {
  clearPurchaseData,
  getPurchaseToken,
  isProUser as secureIsProUser,
  storePurchaseData,
  validatePurchaseData,
  verifyPurchaseWithFirebase,
} from '../utils/secureStorage';

// Product IDs
const ANDROID_PRODUCT_IDS = {
  PRO_VERSION: 'pro_version',
};

// Event subscription types
interface EventSubscription {
  remove(): void;
}

// IAP Context Type
interface IAPContextType {
  connected: boolean;
  isProUser: boolean;
  isLoading: boolean;
  error: string | null;
  initializeIAP: () => Promise<void>;
  purchaseProVersion: () => Promise<void>;
  restorePurchases: () => Promise<void>;
  checkProStatus: () => Promise<boolean>;
  refreshProStatus: () => Promise<void>;
  clearProData: () => Promise<void>;
}

// Create Context
const IAPContext = createContext<IAPContextType | undefined>(undefined);

// IAP Provider Component
export const IAPProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [connected, setConnected] = useState(false);
  const [isProUser, setIsProUser] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Event subscription refs
  const subscriptionsRef = useRef<{
    purchaseUpdate?: EventSubscription;
    purchaseError?: EventSubscription;
  }>({});

  // Setup event listeners
  const setupEventListeners = (): void => {
    console.log('[IAP] Setting up event listeners...');

    // Purchase update listener
    subscriptionsRef.current.purchaseUpdate = purchaseUpdatedListener(
      async purchase => {
        console.log('[IAP] Purchase update received:', {
          productId: purchase.productId,
          transactionId: purchase.transactionId,
          transactionDate: purchase.transactionDate,
          purchaseToken: purchase.purchaseToken ? 'present' : 'missing',
        });

        logEvent(
          `IAP: Purchase update received - Product: ${purchase.productId}, Transaction: ${purchase.transactionId}`
        );

        try {
          // Handle the purchase
          if (purchase.productId === ANDROID_PRODUCT_IDS.PRO_VERSION) {
            console.log('[IAP] Processing pro version purchase...');

            if (purchase.purchaseToken) {
              const success = await storePurchaseData(purchase.purchaseToken);
              if (success) {
                console.log('[IAP] Purchase data stored successfully');
                setCustomKey('pro_user', true);
                setCustomKey('purchase_date', new Date().toISOString());
                logEvent('IAP: Purchase processed successfully');

                // Update widgets
                await syncSubscriptionStatus(true);

                // Update context state
                await checkProStatus();
              } else {
                console.error('[IAP] Failed to store purchase data');
                logEvent('IAP: Failed to store purchase data');
              }
            } else {
              console.error('[IAP] No purchase token in purchase update');
              logEvent('IAP: No purchase token in purchase update');
            }
          }

          // Finish the transaction
          try {
            await finishTransaction({
              purchase,
              isConsumable: false,
            });
            console.log('[IAP] Transaction finished successfully');
            logEvent('IAP: Transaction finished');
          } catch (finishError) {
            console.error('[IAP] Failed to finish transaction:', finishError);
            logEvent('IAP: Failed to finish transaction');
          }
        } catch (error) {
          console.error('[IAP] Error processing purchase update:', error);
          recordError(
            error instanceof Error ? error : new Error(String(error))
          );
          logEvent('IAP: Error processing purchase update');
        }
      }
    );

    // Purchase error listener
    subscriptionsRef.current.purchaseError = purchaseErrorListener(error => {
      console.error('[IAP] Purchase error received:', {
        code: error.code,
        message: error.message,
        productId: error.productId,
      });

      logEvent(
        `IAP: Purchase error received - Code: ${error.code}, Message: ${error.message}, Product: ${error.productId}`
      );

      // Don't set error state for user cancellations
      if (error.code !== 'user-cancelled') {
        setError(error.message);
        recordError(new Error(`Purchase error: ${error.message}`));
      }
    });

    console.log('[IAP] Event listeners set up successfully');
  };

  // Cleanup event listeners
  const cleanupEventListeners = (): void => {
    console.log('[IAP] Cleaning up event listeners...');
    subscriptionsRef.current.purchaseUpdate?.remove();
    subscriptionsRef.current.purchaseError?.remove();
    subscriptionsRef.current.purchaseUpdate = undefined;
    subscriptionsRef.current.purchaseError = undefined;
    console.log('[IAP] Event listeners cleaned up');
  };

  // Initialize IAP connection
  const initializeIAP = async (): Promise<void> => {
    if (isInitialized) return;

    try {
      setIsLoading(true);
      setError(null);
      console.log('[IAP] Starting IAP initialization...');
      logEvent('IAP: Initializing connection');

      // Setup event listeners BEFORE connecting
      setupEventListeners();

      const result = await initConnection();
      console.log('[IAP] Connection result:', result);

      if (result) {
        setConnected(true);
        setCustomKey('iap_connected', true);
        console.log('[IAP] Connection successful');
        logEvent('IAP: Connection successful');

        await checkProStatus();

        // Auto-restore purchases silently
        try {
          console.log('[IAP] Attempting auto-restore...');
          await restorePurchases();
          console.log('[IAP] Auto-restore completed');
        } catch (restoreError) {
          // Silent fail for new users
          console.log(
            '[IAP] Auto-restore failed (likely new user):',
            restoreError
          );
          logEvent('IAP: Auto-restore failed (new user)');
        }
      } else {
        setConnected(false);
        setCustomKey('iap_connected', false);
        console.log('[IAP] Connection failed');
        logEvent('IAP: Connection failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('[IAP] Initialization error:', errorMessage);
      setError(errorMessage);
      setConnected(false);
      setCustomKey('iap_connected', false);
      recordError(err instanceof Error ? err : new Error(errorMessage));
      logEvent(`IAP: Initialization error - ${errorMessage}`);
    } finally {
      setIsLoading(false);
      setIsInitialized(true);
      console.log('[IAP] Initialization completed');
    }
  };

  // Check pro status from secure storage and trial
  const checkProStatus = async (): Promise<boolean> => {
    try {
      console.log('[IAP] Checking pro status...');
      const proStatus = await secureIsProUser();
      console.log('[IAP] Secure storage pro status:', proStatus);

      // User is considered pro if they have purchased OR have active trial
      const isPro = proStatus;
      console.log('[IAP] Final pro status:', isPro);
      setIsProUser(isPro);

      // Sync subscription status with Android SharedPreferences for widgets
      console.log('[IAP] Syncing subscription status with widgets...');
      await syncSubscriptionStatus(isPro);
      console.log('[IAP] Widget sync completed');

      // Validate data integrity
      console.log('[IAP] Validating purchase data integrity...');
      const validation = await validatePurchaseData();
      console.log('[IAP] Purchase data validation:', validation);

      if (validation.hasData && !validation.isValid) {
        console.warn('[IAP] Purchase data integrity check failed');
        logEvent('IAP: Purchase data integrity check failed');
      }

      // Firebase verification for extra security (only for actual purchases)
      if (proStatus) {
        console.log('[IAP] Verifying purchase with Firebase...');
        const purchaseToken = await getPurchaseToken();
        if (purchaseToken) {
          console.log('[IAP] Purchase token found, verifying with Firebase...');
          await verifyPurchaseWithFirebase(purchaseToken);
          console.log('[IAP] Firebase verification completed');
        } else {
          console.log(
            '[IAP] No purchase token found for Firebase verification'
          );
        }
      }

      logEvent(`IAP: Pro status checked - isPro: ${isPro}`);
      console.log('[IAP] Pro status check completed');
      return isPro;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('[IAP] Error checking pro status:', errorMessage);
      setError(errorMessage);
      recordError(err instanceof Error ? err : new Error(errorMessage));
      logEvent(`IAP: Pro status check failed - Error: ${errorMessage}`);
      return false;
    }
  };

  // Purchase pro version
  const purchaseProVersion = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      console.log('[IAP] Starting pro version purchase...');
      logEvent('IAP: Starting purchase');

      const result = await requestPurchase({
        request: {
          android: {
            skus: [ANDROID_PRODUCT_IDS.PRO_VERSION],
          },
        },
        type: 'in-app',
      });

      console.log('[IAP] Purchase request result:', {
        hasResult: !!result,
        isArray: Array.isArray(result),
        length: Array.isArray(result) ? result.length : 0,
      });

      if (result && Array.isArray(result) && result.length > 0) {
        const purchase = result[0];
        console.log('[IAP] Purchase details:', {
          productId: purchase.productId,
          transactionId: purchase.transactionId,
          hasPurchaseToken: !!purchase.purchaseToken,
        });

        if (purchase.purchaseToken) {
          console.log('[IAP] Storing purchase data...');
          const success = await storePurchaseData(purchase.purchaseToken);
          if (success) {
            console.log('[IAP] Purchase data stored successfully');
            setCustomKey('pro_user', true);
            setCustomKey('purchase_date', new Date().toISOString());
            logEvent('IAP: Purchase successful');

            // Simple widget update - just sync subscription status
            console.log('[IAP] Updating widgets...');
            await syncSubscriptionStatus(true);
            console.log('[IAP] Widgets updated');

            // THEN check pro status to update context state
            console.log('[IAP] Checking pro status after purchase...');
            await checkProStatus();
            console.log('[IAP] Pro status updated');
          } else {
            console.error('[IAP] Failed to store purchase data');
            throw new Error('Failed to store purchase data');
          }
        } else {
          console.error('[IAP] No purchase token received');
          throw new Error('No purchase token received');
        }
      } else {
        console.error('[IAP] No purchase data received');
        throw new Error('No purchase data received');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('[IAP] Purchase failed:', errorMessage);
      setError(errorMessage);
      setCustomKey('pro_user', false);
      recordError(err instanceof Error ? err : new Error(errorMessage));
      logEvent(`IAP: Purchase failed - ${errorMessage}`);
      throw err;
    } finally {
      setIsLoading(false);
      console.log('[IAP] Purchase process completed');
    }
  };

  // Restore purchases
  const restorePurchases = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      console.log('[IAP] Starting restore purchases...');
      logEvent('IAP: Starting restore purchases');

      const purchases = await getAvailablePurchases();
      console.log('[IAP] Available purchases:', {
        hasPurchases: Array.isArray(purchases),
        count: Array.isArray(purchases) ? purchases.length : 0,
        purchases: Array.isArray(purchases)
          ? purchases.map(p => ({
              productId: p.productId,
              transactionId: p.transactionId,
              hasPurchaseToken: !!p.purchaseToken,
            }))
          : [],
      });

      if (Array.isArray(purchases) && purchases.length > 0) {
        const proPurchase = purchases.find(
          p => p.productId === ANDROID_PRODUCT_IDS.PRO_VERSION
        );

        console.log('[IAP] Pro purchase found:', {
          found: !!proPurchase,
          productId: proPurchase?.productId,
          hasPurchaseToken: !!proPurchase?.purchaseToken,
        });

        if (proPurchase && proPurchase.purchaseToken) {
          console.log('[IAP] Storing restored purchase data...');
          const success = await storePurchaseData(proPurchase.purchaseToken);
          if (success) {
            console.log('[IAP] Restored purchase data stored successfully');
            setCustomKey('pro_user', true);
            setCustomKey('purchase_restored', true);
            logEvent('IAP: Restore successful');

            // Simple widget update - just sync subscription status
            console.log('[IAP] Updating widgets after restore...');
            await syncSubscriptionStatus(true);
            console.log('[IAP] Widgets updated after restore');

            // THEN check pro status to update context state
            console.log('[IAP] Checking pro status after restore...');
            await checkProStatus();
            console.log('[IAP] Pro status updated after restore');
          } else {
            console.error('[IAP] Failed to store restored purchase data');
            throw new Error('Failed to store restored purchase data');
          }
        } else {
          console.log('[IAP] No pro purchase found to restore');
          logEvent('IAP: No pro purchase found to restore');
        }
      } else {
        console.log('[IAP] No purchases found to restore');
        logEvent('IAP: No purchases found to restore');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('[IAP] Restore failed:', errorMessage);
      setError(errorMessage);
      recordError(err instanceof Error ? err : new Error(errorMessage));
      logEvent(`IAP: Restore failed - ${errorMessage}`);
      throw err;
    } finally {
      setIsLoading(false);
      console.log('[IAP] Restore process completed');
    }
  };

  // Refresh pro status (useful for external changes)
  const refreshProStatus = async (): Promise<void> => {
    try {
      console.log('[IAP] Refreshing pro status...');
      await checkProStatus();
      console.log('[IAP] Pro status refreshed');
    } catch (err) {
      console.error('[IAP] Failed to refresh pro status:', err);
      recordError(err instanceof Error ? err : new Error(String(err)));
      logEvent('IAP: Refresh pro status failed');
    }
  };

  // Clear pro data
  const clearProData = async (): Promise<void> => {
    try {
      console.log('[IAP] Starting to clear pro data...');
      await clearPurchaseData();
      console.log('[IAP] Purchase data cleared from secure storage');

      // Clear custom keys
      setCustomKey('pro_user', false);
      setCustomKey('purchase_date', '');
      setCustomKey('purchase_restored', false);
      console.log('[IAP] Custom keys cleared');

      // Simple widget update - just sync subscription status
      console.log('[IAP] Updating widgets after clearing...');
      await syncSubscriptionStatus(false);
      console.log('[IAP] Widgets updated after clearing');

      // IMPORTANT: Refresh pro status to update context state
      // Add a small delay to ensure all clearing operations are complete
      console.log('[IAP] Waiting before refreshing pro status...');
      await new Promise<void>(resolve => setTimeout(resolve, 100));
      await checkProStatus();
      console.log('[IAP] Pro status refreshed in context');

      logEvent('IAP: Pro data cleared successfully');
      console.log('[IAP] Pro data cleared successfully');
    } catch (err) {
      console.error('[IAP] Failed to clear pro data:', err);
      recordError(err instanceof Error ? err : new Error(String(err)));
      logEvent('IAP: Clear pro data failed');
    }
  };

  // Initialize IAP on mount and cleanup on unmount
  useEffect(() => {
    console.log('[IAP] IAP Provider mounted, initializing...');
    initializeIAP();

    // Cleanup function
    return () => {
      console.log('[IAP] IAP Provider unmounting, cleaning up...');
      cleanupEventListeners();
    };
  }, []);

  const value: IAPContextType = {
    connected,
    isProUser,
    isLoading,
    error,
    initializeIAP,
    purchaseProVersion,
    restorePurchases,
    checkProStatus,
    refreshProStatus,
    clearProData,
  };

  return <IAPContext.Provider value={value}>{children}</IAPContext.Provider>;
};

// Custom hook to use IAP context
export const useIAP = (): IAPContextType => {
  const context = useContext(IAPContext);
  if (context === undefined) {
    throw new Error('useIAP must be used within an IAPProvider');
  }
  return context;
};
