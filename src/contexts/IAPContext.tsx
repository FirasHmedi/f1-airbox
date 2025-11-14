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

// Restore purchase result
export interface RestorePurchaseResult {
  success: boolean;
  purchasesFound: boolean;
  message?: string;
}

// IAP Context Type
interface IAPContextType {
  connected: boolean;
  isProUser: boolean;
  isLoading: boolean;
  error: string | null;
  initializeIAP: () => Promise<void>;
  purchaseProVersion: () => Promise<void>;
  restorePurchases: () => Promise<RestorePurchaseResult>;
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

  // Ref to track connection status for reliable checking
  const connectedRef = useRef(false);

  // Setup event listeners
  const setupEventListeners = (): void => {
    // Purchase update listener
    subscriptionsRef.current.purchaseUpdate = purchaseUpdatedListener(
      async purchase => {
        logEvent(
          `IAP: Purchase update received - Product: ${
            purchase.productId
          }, Transaction: ${purchase.transactionId}, Date: ${
            purchase.transactionDate
          }, Token: ${purchase.purchaseToken ? 'present' : 'missing'}`
        );

        try {
          // Handle the purchase
          if (purchase.productId === ANDROID_PRODUCT_IDS.PRO_VERSION) {
            if (purchase.purchaseToken) {
              const success = await storePurchaseData(purchase.purchaseToken);
              if (success) {
                setCustomKey('pro_user', true);
                setCustomKey('purchase_date', Date.now().toString());
                logEvent(
                  `IAP: Purchase processed successfully - Product: ${purchase.productId}, Transaction: ${purchase.transactionId}, Date: ${purchase.transactionDate}`
                );

                // Update widgets
                await syncSubscriptionStatus(true);

                // Update context state
                await checkProStatus();
              } else {
                logEvent('IAP: Failed to store purchase data');
              }
            } else {
              logEvent('IAP: No purchase token in purchase update');
            }
          }

          // Finish the transaction
          try {
            await finishTransaction({
              purchase,
              isConsumable: false,
            });
            logEvent('IAP: Transaction finished');
          } catch (finishError) {
            logEvent('IAP: Failed to finish transaction');
          }
        } catch (processError) {
          recordError(
            processError instanceof Error
              ? processError
              : new Error(String(processError))
          );
          logEvent('IAP: Error processing purchase update');
        }
      }
    );

    // Purchase error listener
    subscriptionsRef.current.purchaseError = purchaseErrorListener(
      purchaseErr => {
        logEvent(
          `IAP: Purchase error received - Code: ${purchaseErr.code}, Message: ${purchaseErr.message}, Product: ${purchaseErr.productId}`
        );

        // Don't set error state for user cancellations
        if (purchaseErr.code !== 'user-cancelled') {
          setError(purchaseErr.message);
          recordError(new Error(`Purchase error: ${purchaseErr.message}`));
        }
      }
    );
  };

  // Cleanup event listeners
  const cleanupEventListeners = (): void => {
    subscriptionsRef.current.purchaseUpdate?.remove();
    subscriptionsRef.current.purchaseError?.remove();
    subscriptionsRef.current.purchaseUpdate = undefined;
    subscriptionsRef.current.purchaseError = undefined;
  };

  // Initialize IAP connection
  const initializeIAP = async (): Promise<void> => {
    if (isInitialized) return;

    try {
      setIsLoading(true);
      setError(null);
      logEvent('IAP: Initializing connection');

      // Setup event listeners BEFORE connecting
      setupEventListeners();

      const result = await initConnection();

      if (result) {
        setConnected(true);
        connectedRef.current = true;
        setCustomKey('iap_connected', true);
        logEvent(
          `IAP: Connection successful - Result: ${result}, Timestamp: ${new Date().toISOString()}`
        );

        await checkProStatus();

        // Auto-restore purchases silently
        try {
          const restoreResult = await restorePurchases();
          if (restoreResult.success) {
            logEvent('IAP: Auto-restore successful');
          } else {
            logEvent('IAP: Auto-restore - no purchases found (new user)');
          }
        } catch (restoreError) {
          // Silent fail for new users
          logEvent('IAP: Auto-restore failed (new user)');
        }
      } else {
        setConnected(false);
        connectedRef.current = false;
        setCustomKey('iap_connected', false);
        logEvent('IAP: Connection failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      setConnected(false);
      connectedRef.current = false;
      setCustomKey('iap_connected', false);
      recordError(err instanceof Error ? err : new Error(errorMessage));
      logEvent(`IAP: Initialization error - ${errorMessage}`);
    } finally {
      setIsLoading(false);
      setIsInitialized(true);
    }
  };

  // Check pro status from secure storage and trial
  const checkProStatus = async (): Promise<boolean> => {
    try {
      const proStatus = await secureIsProUser();

      // User is considered pro if they have purchased OR have active trial
      const isPro = proStatus;
      setIsProUser(isPro);

      // Sync subscription status with Android SharedPreferences for widgets
      await syncSubscriptionStatus(isPro);

      // Validate data integrity
      const validation = await validatePurchaseData();

      if (validation.hasData && !validation.isValid) {
        console.warn('[IAP] Purchase data integrity check failed');
        logEvent('IAP: Purchase data integrity check failed');
      }

      // Firebase verification for extra security (only for actual purchases)
      if (proStatus) {
        const purchaseToken = await getPurchaseToken();
        if (purchaseToken) {
          await verifyPurchaseWithFirebase(purchaseToken);
        } else {
        }
      }

      logEvent(
        `IAP: Pro status checked - isPro: ${isPro}, Timestamp: ${new Date().toISOString()}, ProStatus: ${proStatus}`
      );
      return isPro;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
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
      logEvent('IAP: Starting purchase');

      // Ensure billing client is connected before attempting purchase
      if (!connectedRef.current) {
        logEvent('IAP: Billing client not connected, initializing...');

        // Try to initialize if not already initialized
        if (!isInitialized) {
          await initializeIAP();
        }

        // Wait for connection with timeout (using ref for reliable checking)
        const maxWaitTime = 5000; // 5 seconds
        const checkInterval = 100; // Check every 100ms
        let waited = 0;

        while (!connectedRef.current && waited < maxWaitTime) {
          await new Promise(resolve => setTimeout(resolve, checkInterval));
          waited += checkInterval;
        }

        if (!connectedRef.current) {
          const errorMsg =
            'Billing service is not available. Please try again later.';
          setError(errorMsg);
          logEvent('IAP: Purchase failed - Billing client not connected');
          throw new Error(errorMsg);
        }
      }

      logEvent('IAP: Billing client connected, proceeding with purchase');

      let result;
      try {
        result = await requestPurchase({
          request: {
            android: {
              skus: [ANDROID_PRODUCT_IDS.PRO_VERSION],
            },
          },
          type: 'in-app',
        });
      } catch (purchaseError) {
        // Handle specific billing errors
        const errorMessage =
          purchaseError instanceof Error
            ? purchaseError.message
            : String(purchaseError);

        // Check for NullPointerException or ProxyBillingActivity errors
        if (
          errorMessage.includes('NullPointerException') ||
          errorMessage.includes('ProxyBillingActivity') ||
          errorMessage.includes('PendingIntent') ||
          errorMessage.includes('getIntentSender')
        ) {
          const billingError =
            'Billing service is not ready. Please wait a moment and try again.';
          setError(billingError);
          logEvent(`IAP: Billing service error - ${errorMessage}`);
          recordError(
            purchaseError instanceof Error
              ? purchaseError
              : new Error(errorMessage)
          );
          throw new Error(billingError);
        }

        // Re-throw other errors
        throw purchaseError;
      }

      if (result && Array.isArray(result) && result.length > 0) {
        const purchase = result[0];

        if (purchase.purchaseToken) {
          const success = await storePurchaseData(purchase.purchaseToken);
          if (success) {
            setCustomKey('pro_user', true);
            setCustomKey('purchase_date', Date.now().toString());
            logEvent(
              `IAP: Purchase successful - Product: ${
                purchase.productId
              }, Transaction: ${purchase.transactionId}, Date: ${
                purchase.transactionDate
              }, Token: ${purchase.purchaseToken ? 'present' : 'missing'}`
            );

            // Simple widget update - just sync subscription status
            await syncSubscriptionStatus(true);

            // THEN check pro status to update context state
            await checkProStatus();
          } else {
            throw new Error('Failed to store purchase data');
          }
        } else {
          // No purchase token received - silently return
          return;
        }
      } else {
        // No purchase data received - silently return
        return;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      setCustomKey('pro_user', false);
      recordError(err instanceof Error ? err : new Error(errorMessage));
      logEvent(`IAP: Purchase failed - ${errorMessage}`);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Restore purchases
  const restorePurchases = async (): Promise<RestorePurchaseResult> => {
    try {
      setIsLoading(true);
      setError(null);
      logEvent('IAP: Starting restore purchases');

      // Ensure billing client is connected before attempting restore
      if (!connectedRef.current) {
        logEvent('IAP: Billing client not connected, initializing...');

        // Try to initialize if not already initialized
        if (!isInitialized) {
          await initializeIAP();
        }

        // Wait for connection with timeout (using ref for reliable checking)
        const maxWaitTime = 5000; // 5 seconds
        const checkInterval = 100; // Check every 100ms
        let waited = 0;

        while (!connectedRef.current && waited < maxWaitTime) {
          await new Promise(resolve => setTimeout(resolve, checkInterval));
          waited += checkInterval;
        }

        if (!connectedRef.current) {
          const errorMsg =
            'Billing service is not available. Please try again later.';
          setError(errorMsg);
          logEvent('IAP: Restore failed - Billing client not connected');
          return {
            success: false,
            purchasesFound: false,
            message: errorMsg,
          };
        }
      }

      logEvent('IAP: Billing client connected, proceeding with restore');

      const purchases = await getAvailablePurchases();

      if (Array.isArray(purchases) && purchases.length > 0) {
        const proPurchase = purchases.find(
          p => p.productId === ANDROID_PRODUCT_IDS.PRO_VERSION
        );

        if (proPurchase && proPurchase.purchaseToken) {
          // Finish the transaction for restored purchases (best practice)
          try {
            await finishTransaction({
              purchase: proPurchase,
              isConsumable: false,
            });
            logEvent('IAP: Restored purchase transaction finished');
          } catch (finishError) {
            // Log but don't fail - transaction might already be finished
            logEvent(
              'IAP: Failed to finish restored purchase transaction (may already be finished)'
            );
          }

          const success = await storePurchaseData(proPurchase.purchaseToken);
          if (success) {
            setCustomKey('pro_user', true);
            setCustomKey('purchase_restored', true);
            logEvent(
              `IAP: Restore successful - Product: ${
                proPurchase.productId
              }, Transaction: ${proPurchase.transactionId}, Date: ${
                proPurchase.transactionDate
              }, Token: ${proPurchase.purchaseToken ? 'present' : 'missing'}`
            );

            // Simple widget update - just sync subscription status
            await syncSubscriptionStatus(true);

            // THEN check pro status to update context state
            await checkProStatus();

            return {
              success: true,
              purchasesFound: true,
              message: 'Purchase restored successfully',
            };
          } else {
            throw new Error('Failed to store restored purchase data');
          }
        } else {
          logEvent('IAP: No pro purchase found to restore');
          return {
            success: false,
            purchasesFound: false,
            message: 'No previous purchases found',
          };
        }
      } else {
        logEvent('IAP: No purchases found to restore');
        return {
          success: false,
          purchasesFound: false,
          message: 'No previous purchases found',
        };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      recordError(err instanceof Error ? err : new Error(errorMessage));
      logEvent(`IAP: Restore failed - ${errorMessage}`);
      return {
        success: false,
        purchasesFound: false,
        message: errorMessage,
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh pro status (useful for external changes)
  const refreshProStatus = async (): Promise<void> => {
    try {
      await checkProStatus();
    } catch (err) {
      recordError(err instanceof Error ? err : new Error(String(err)));
      logEvent('IAP: Refresh pro status failed');
    }
  };

  // Clear pro data
  const clearProData = async (): Promise<void> => {
    try {
      await clearPurchaseData();

      // Clear custom keys
      setCustomKey('pro_user', false);
      setCustomKey('purchase_date', '');
      setCustomKey('purchase_restored', false);

      // Simple widget update - just sync subscription status
      await syncSubscriptionStatus(false);

      // IMPORTANT: Refresh pro status to update context state
      // Add a small delay to ensure all clearing operations are complete
      await new Promise<void>(resolve => setTimeout(resolve, 100));
      await checkProStatus();

      logEvent('IAP: Pro data cleared successfully');
    } catch (err) {
      recordError(err instanceof Error ? err : new Error(String(err)));
      logEvent('IAP: Clear pro data failed');
    }
  };

  // Initialize IAP on mount and cleanup on unmount
  useEffect(() => {
    initializeIAP();

    // Cleanup function
    return () => {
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
