import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';
import {
  finishTransaction,
  getAvailablePurchases,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  type Purchase,
  type PurchaseError,
} from 'react-native-iap';
import {
  androidSharedPreferences,
  syncSubscriptionStatus,
} from '../utils/androidSharedPreferences';
import { logEvent, recordError, setCustomKey } from '../utils/crashlytics';
import {
  clearPurchaseData,
  getPurchaseToken,
  isProUser as secureIsProUser,
  storePurchaseData,
  validatePurchaseData,
  verifyPurchaseWithFirebase,
} from '../utils/secureStorage';
import { updateWidgetsOnSubscriptionChange } from '../utils/subscriptionWidgetUpdater';
import { forceUpdateWidgetsAlternative } from '../utils/widgetUpdater';

// Product IDs
const ANDROID_PRODUCT_IDS = {
  PRO_VERSION: 'pro_version',
};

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

  // Refs to store event listener subscriptions
  const purchaseUpdateSubscription = useRef<any>(null);
  const purchaseErrorSubscription = useRef<any>(null);
  const pendingPurchaseResolve = useRef<((value: Purchase) => void) | null>(
    null
  );
  const pendingPurchaseReject = useRef<((error: Error) => void) | null>(null);

  // Setup event listeners for purchase updates and errors
  const setupEventListeners = (): void => {
    console.log('IAP: Setting up event listeners...');

    // Purchase update listener
    purchaseUpdateSubscription.current = purchaseUpdatedListener(
      async (purchase: Purchase) => {
        console.log('IAP: Purchase update received:', purchase);

        try {
          // Finish the transaction first
          await finishTransaction({ purchase, isConsumable: false });
          console.log('IAP: Transaction finished successfully');

          // Resolve pending purchase if there is one
          if (pendingPurchaseResolve.current) {
            pendingPurchaseResolve.current(purchase);
            pendingPurchaseResolve.current = null;
            pendingPurchaseReject.current = null;
          }
        } catch (error) {
          console.error('IAP: Error finishing transaction:', error);
          if (pendingPurchaseReject.current) {
            pendingPurchaseReject.current(
              error instanceof Error ? error : new Error(String(error))
            );
            pendingPurchaseResolve.current = null;
            pendingPurchaseReject.current = null;
          }
        }
      }
    );

    // Purchase error listener
    purchaseErrorSubscription.current = purchaseErrorListener(
      (error: PurchaseError) => {
        console.error('IAP: Purchase error received:', error);

        // Reject pending purchase if there is one
        if (pendingPurchaseReject.current) {
          pendingPurchaseReject.current(new Error(error.message));
          pendingPurchaseResolve.current = null;
          pendingPurchaseReject.current = null;
        }
      }
    );

    console.log('IAP: Event listeners set up successfully');
  };

  // Cleanup event listeners
  const cleanupEventListeners = (): void => {
    console.log('IAP: Cleaning up event listeners...');

    if (purchaseUpdateSubscription.current) {
      purchaseUpdateSubscription.current.remove();
      purchaseUpdateSubscription.current = null;
    }

    if (purchaseErrorSubscription.current) {
      purchaseErrorSubscription.current.remove();
      purchaseErrorSubscription.current = null;
    }

    // Clear any pending purchase promises
    if (pendingPurchaseReject.current) {
      pendingPurchaseReject.current(new Error('IAP context unmounted'));
      pendingPurchaseResolve.current = null;
      pendingPurchaseReject.current = null;
    }

    console.log('IAP: Event listeners cleaned up');
  };

  // Initialize IAP connection
  const initializeIAP = async (): Promise<void> => {
    if (isInitialized) return;

    try {
      setIsLoading(true);
      setError(null);
      logEvent('IAP: Initializing connection');

      console.log('IAP: Starting initialization...');
      console.log('IAP: Platform:', Platform.OS);
      console.log('IAP: Product ID:', ANDROID_PRODUCT_IDS.PRO_VERSION);

      const result = await initConnection();
      console.log('IAP: Init connection result:', result);

      if (result) {
        setConnected(true);
        setCustomKey('iap_connected', true);
        logEvent('IAP: Connection successful');
        console.log(
          'IAP: Connection successful, setting up event listeners...'
        );

        // Setup event listeners after successful connection
        setupEventListeners();

        console.log('IAP: Checking pro status...');
        await checkProStatus();

        // Auto-restore purchases silently
        try {
          console.log('IAP: Attempting auto-restore...');
          await restorePurchases();
        } catch (restoreError) {
          // Silent fail for new users
          console.log('IAP: Auto-restore failed (new user):', restoreError);
          logEvent('IAP: Auto-restore failed (new user)');
        }
      } else {
        setConnected(false);
        setCustomKey('iap_connected', false);
        logEvent('IAP: Connection failed');
        console.log('IAP: Connection failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('IAP: Initialization error:', err);
      setError(errorMessage);
      setConnected(false);
      setCustomKey('iap_connected', false);
      recordError(err instanceof Error ? err : new Error(errorMessage));
      logEvent(`IAP: Initialization error - ${errorMessage}`);
    } finally {
      setIsLoading(false);
      setIsInitialized(true);
    }
  };

  // Check pro status from secure storage
  const checkProStatus = async (): Promise<boolean> => {
    try {
      const proStatus = await secureIsProUser();
      console.log('checkProStatus: proStatus =', proStatus);

      // User is considered pro only if they have purchased
      const isPro = proStatus;
      console.log('checkProStatus: final isPro =', isPro);
      setIsProUser(isPro);

      // Sync subscription status with Android SharedPreferences for widgets
      await syncSubscriptionStatus(isPro);

      // Validate data integrity
      const validation = await validatePurchaseData();
      if (validation.hasData && !validation.isValid) {
        console.warn('Purchase data integrity check failed');
      }

      // Firebase verification for extra security (only for actual purchases)
      if (proStatus) {
        const purchaseToken = await getPurchaseToken();
        if (purchaseToken) {
          await verifyPurchaseWithFirebase(purchaseToken);
        }
      }

      return isPro;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      return false;
    }
  };

  // Purchase pro version (event-based)
  const purchaseProVersion = async (): Promise<void> => {
    return new Promise(async (resolve, reject) => {
      try {
        setIsLoading(true);
        setError(null);
        logEvent('IAP: Starting purchase');

        console.log(
          'IAP: Requesting purchase for product:',
          ANDROID_PRODUCT_IDS.PRO_VERSION
        );
        console.log('IAP: Connected status:', connected);
        console.log('IAP: Platform:', Platform.OS);

        // Set up promise resolvers for event-based purchase
        pendingPurchaseResolve.current = async (purchase: Purchase) => {
          try {
            console.log('IAP: Processing successful purchase:', purchase);

            if (purchase.purchaseToken) {
              console.log('IAP: Purchase token:', purchase.purchaseToken);
              const success = await storePurchaseData(purchase.purchaseToken);
              if (success) {
                setCustomKey('pro_user', true);
                setCustomKey('purchase_date', new Date().toISOString());
                logEvent('IAP: Purchase successful');

                // Use the dedicated function to update widgets when subscription changes FIRST
                await updateWidgetsOnSubscriptionChange(true, 'purchase');

                // THEN check pro status to update context state
                await checkProStatus();

                resolve();
              } else {
                throw new Error('Failed to store purchase data');
              }
            } else {
              throw new Error('No purchase token received');
            }
          } catch (error) {
            const errorMessage =
              error instanceof Error ? error.message : 'Unknown error';
            console.error('IAP: Error processing purchase:', error);
            setError(errorMessage);
            setCustomKey('pro_user', false);
            recordError(
              error instanceof Error ? error : new Error(errorMessage)
            );
            logEvent(`IAP: Purchase processing failed - ${errorMessage}`);
            reject(error);
          } finally {
            setIsLoading(false);
          }
        };

        pendingPurchaseReject.current = (error: Error) => {
          console.error('IAP: Purchase rejected:', error);
          setError(error.message);
          setCustomKey('pro_user', false);
          recordError(error);
          logEvent(`IAP: Purchase failed - ${error.message}`);
          setIsLoading(false);
          reject(error);
        };

        // Request the purchase (this triggers the event listeners)
        await requestPurchase({
          request: {
            android: {
              skus: [ANDROID_PRODUCT_IDS.PRO_VERSION],
            },
          },
          type: 'in-app',
        });

        console.log('IAP: Purchase request sent, waiting for event...');

        // Set a timeout to prevent hanging
        setTimeout(() => {
          if (pendingPurchaseResolve.current || pendingPurchaseReject.current) {
            const timeoutError = new Error(
              'Purchase timeout - no response received'
            );
            console.error('IAP: Purchase timeout');
            setError(timeoutError.message);
            setCustomKey('pro_user', false);
            recordError(timeoutError);
            logEvent('IAP: Purchase timeout');
            setIsLoading(false);

            // Clear pending state
            pendingPurchaseResolve.current = null;
            pendingPurchaseReject.current = null;
            reject(timeoutError);
          }
        }, 60000); // 60 second timeout
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Unknown error';
        console.error('IAP: Purchase request error:', err);
        setError(errorMessage);
        setCustomKey('pro_user', false);
        recordError(err instanceof Error ? err : new Error(errorMessage));
        logEvent(`IAP: Purchase request failed - ${errorMessage}`);
        setIsLoading(false);
        reject(err);
      }
    });
  };

  // Restore purchases
  const restorePurchases = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      logEvent('IAP: Starting restore purchases');

      const purchases = await getAvailablePurchases();
      if (Array.isArray(purchases) && purchases.length > 0) {
        const proPurchase = purchases.find(
          p => p.productId === ANDROID_PRODUCT_IDS.PRO_VERSION
        );

        if (proPurchase && proPurchase.purchaseToken) {
          const success = await storePurchaseData(proPurchase.purchaseToken);
          if (success) {
            setCustomKey('pro_user', true);
            setCustomKey('purchase_restored', true);
            logEvent('IAP: Restore successful');

            // Use the dedicated function to update widgets when subscription changes FIRST
            await updateWidgetsOnSubscriptionChange(true, 'restore');

            // THEN check pro status to update context state
            await checkProStatus();
          } else {
            throw new Error('Failed to store restored purchase data');
          }
        } else {
          logEvent('IAP: No pro purchase found to restore');
        }
      } else {
        logEvent('IAP: No purchases found to restore');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      recordError(err instanceof Error ? err : new Error(errorMessage));
      logEvent(`IAP: Restore failed - ${errorMessage}`);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh pro status (useful for external changes)
  const refreshProStatus = async (): Promise<void> => {
    try {
      await checkProStatus();
    } catch (err) {
      console.error('Failed to refresh pro status:', err);
    }
  };

  // Clear pro data
  const clearProData = async (): Promise<void> => {
    try {
      console.log('Starting to clear pro data...');
      await clearPurchaseData();

      // Clear custom keys
      setCustomKey('pro_user', false);
      setCustomKey('purchase_date', '');
      setCustomKey('purchase_restored', false);
      console.log('Custom keys cleared');

      // Use the dedicated function to update widgets when subscription changes
      await updateWidgetsOnSubscriptionChange(false, 'clear');
      console.log('Widgets updated');

      // IMPORTANT: Refresh pro status to update context state
      // Add a small delay to ensure all clearing operations are complete
      await new Promise<void>(resolve => setTimeout(resolve, 100));
      await checkProStatus();
      console.log('Pro status refreshed in context');

      logEvent('IAP: Pro data cleared successfully');
      console.log('Pro data cleared successfully');
    } catch (err) {
      console.error('Failed to clear pro data:', err);
      recordError(err instanceof Error ? err : new Error(String(err)));
      logEvent('IAP: Clear pro data failed');
    }
  };

  // Force update all widgets to reflect subscription status changes
  const forceUpdateWidgets = (): void => {
    if (Platform.OS === 'android') {
      try {
        // Import the native module dynamically to avoid issues
        const { NativeModules } = require('react-native');
        console.log('Available native modules:', Object.keys(NativeModules));

        const { AndroidWidgetUpdater } = NativeModules;
        console.log('AndroidWidgetUpdater module:', AndroidWidgetUpdater);

        if (AndroidWidgetUpdater) {
          // Try multiple approaches to ensure widgets update
          const updateWidgetsWithRetry = async (attempt: number = 1) => {
            try {
              // Method 1: Direct force update
              await AndroidWidgetUpdater.forceUpdateAllWidgets();
              console.log(
                `Widgets force updated successfully (attempt ${attempt})`
              );

              // Method 2: Send broadcast intent
              await AndroidWidgetUpdater.sendWidgetUpdateBroadcast();
              console.log(`Widget broadcast sent (attempt ${attempt})`);

              logEvent('IAP: Widgets force updated');

              // If this is the first attempt, try again after a delay
              if (attempt === 1) {
                setTimeout(() => {
                  updateWidgetsWithRetry(2);
                }, 1000);
              }
            } catch (error: any) {
              console.error(
                `Failed to force update widgets (attempt ${attempt}):`,
                error
              );
              if (attempt === 1) {
                // Retry once more after a longer delay
                setTimeout(() => {
                  updateWidgetsWithRetry(2);
                }, 2000);
              }
            }
          };

          updateWidgetsWithRetry();
        } else {
          console.warn('AndroidWidgetUpdater module not found');
        }
      } catch (error) {
        console.warn('Failed to force update widgets:', error);
      }
    }
  };

  // Trigger immediate widget update using multiple methods (legacy function)
  const triggerImmediateWidgetUpdate = async (): Promise<void> => {
    if (Platform.OS === 'android') {
      try {
        console.log('Starting immediate widget update...');

        // Method 1: Set a special flag that widgets check
        await androidSharedPreferences.setString(
          'immediate_widget_update',
          Date.now().toString()
        );

        // Method 2: Set a subscription change flag
        await androidSharedPreferences.setString(
          'widget_subscription_changed',
          Date.now().toString()
        );

        // Method 3: Set a force refresh flag
        await androidSharedPreferences.setString(
          'widget_force_refresh',
          Date.now().toString()
        );

        // Method 4: Use the native module
        const { NativeModules } = require('react-native');
        const { AndroidWidgetUpdater } = NativeModules;

        if (AndroidWidgetUpdater) {
          // Try all methods sequentially for better reliability
          try {
            await AndroidWidgetUpdater.forceUpdateWidgetsOnSubscriptionChange();
            console.log('Subscription change update completed');
          } catch (error) {
            console.warn('Subscription change update failed:', error);
          }

          try {
            await AndroidWidgetUpdater.forceUpdateAllWidgets();
            console.log('Force update all widgets completed');
          } catch (error) {
            console.warn('Force update all widgets failed:', error);
          }

          try {
            await AndroidWidgetUpdater.sendWidgetUpdateBroadcast();
            console.log('Widget update broadcast sent');
          } catch (error) {
            console.warn('Widget update broadcast failed:', error);
          }
        }

        // Method 5: Use the alternative approach
        forceUpdateWidgetsAlternative();

        console.log('Immediate widget update completed successfully');
      } catch (error) {
        console.warn('Failed to trigger immediate widget update:', error);
      }
    }
  };

  // Initialize IAP on mount
  useEffect(() => {
    initializeIAP();

    // Cleanup on unmount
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
