import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import {
  getAvailablePurchases,
  initConnection,
  requestPurchase,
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
import { getTrialStatus } from '../utils/trialManager';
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
  refreshTrialStatus: () => Promise<void>;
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

  // Initialize IAP connection
  const initializeIAP = async (): Promise<void> => {
    if (isInitialized) return;

    try {
      setIsLoading(true);
      setError(null);
      logEvent('IAP: Initializing connection');

      const result = await initConnection();
      if (result) {
        setConnected(true);
        setCustomKey('iap_connected', true);
        logEvent('IAP: Connection successful');
        await checkProStatus();
        // Auto-restore purchases silently
        try {
          await restorePurchases();
        } catch (restoreError) {
          // Silent fail for new users
          logEvent('IAP: Auto-restore failed (new user)');
        }
      } else {
        setConnected(false);
        setCustomKey('iap_connected', false);
        logEvent('IAP: Connection failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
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

  // Check pro status from secure storage and trial
  const checkProStatus = async (): Promise<boolean> => {
    try {
      const proStatus = await secureIsProUser();
      console.log('checkProStatus: proStatus =', proStatus);

      // Check if user has active trial
      const trialStatus = await getTrialStatus();
      const hasActiveTrial = trialStatus.isTrialActive;
      console.log('checkProStatus: trialStatus =', trialStatus);
      console.log('checkProStatus: hasActiveTrial =', hasActiveTrial);

      // User is considered pro if they have purchased OR have active trial
      const isPro = proStatus || hasActiveTrial;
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

      // Log trial status
      if (hasActiveTrial && !proStatus) {
        logEvent('IAP: User has active trial');
      }

      return isPro;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      return false;
    }
  };

  // Purchase pro version
  const purchaseProVersion = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      logEvent('IAP: Starting purchase');

      const result = await requestPurchase({
        request: {
          android: {
            skus: [ANDROID_PRODUCT_IDS.PRO_VERSION],
          },
        },
        type: 'in-app',
      });

      if (result && Array.isArray(result) && result.length > 0) {
        const purchase = result[0];
        if (purchase.purchaseToken) {
          const success = await storePurchaseData(purchase.purchaseToken);
          if (success) {
            setCustomKey('pro_user', true);
            setCustomKey('purchase_date', new Date().toISOString());
            logEvent('IAP: Purchase successful');
            // Sync subscription status immediately after successful purchase
            await syncSubscriptionStatus(true);
            await checkProStatus();

            // Add a small delay to ensure SharedPreferences is updated before widget update
            await new Promise<void>(resolve => setTimeout(resolve, 500));

            // Force update widgets to reflect the change
            forceUpdateWidgets();
            forceUpdateWidgetsAlternative();
            // Also trigger immediate widget update
            await triggerImmediateWidgetUpdate();

            // Additional immediate update with shorter delay
            setTimeout(async () => {
              await triggerImmediateWidgetUpdate();
            }, 100);

            // Final update after longer delay to ensure all widgets are updated
            setTimeout(async () => {
              await triggerImmediateWidgetUpdate();
            }, 1000);

            // Add an additional delayed update to ensure widgets get the latest status
            setTimeout(() => {
              triggerImmediateWidgetUpdate()
                .then(() => {
                  console.log('Delayed widget update completed');
                })
                .catch(error => {
                  console.warn('Delayed widget update failed:', error);
                });
            }, 1000);
          } else {
            throw new Error('Failed to store purchase data');
          }
        } else {
          throw new Error('No purchase token received');
        }
      } else {
        throw new Error('No purchase data received');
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
            // Sync subscription status immediately after successful restore
            await syncSubscriptionStatus(true);
            await checkProStatus();

            // Add a small delay to ensure SharedPreferences is updated before widget update
            await new Promise<void>(resolve => setTimeout(resolve, 500));

            // Force update widgets to reflect the change
            forceUpdateWidgets();
            forceUpdateWidgetsAlternative();
            // Also trigger immediate widget update
            await triggerImmediateWidgetUpdate();

            // Add an additional delayed update to ensure widgets get the latest status
            setTimeout(() => {
              triggerImmediateWidgetUpdate()
                .then(() => {
                  console.log('Delayed widget update completed');
                })
                .catch(error => {
                  console.warn('Delayed widget update failed:', error);
                });
            }, 1000);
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

      // Also clear trial data
      const { clearTrialData } = await import('../utils/trialManager');
      await clearTrialData();
      console.log('Trial data cleared');

      // Sync subscription status when clearing pro data
      await syncSubscriptionStatus(false);
      console.log('Subscription status synced');

      // Force update widgets to reflect the change
      forceUpdateWidgets();
      forceUpdateWidgetsAlternative();
      // Also trigger immediate widget update
      await triggerImmediateWidgetUpdate();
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

  // Trigger immediate widget update using multiple methods
  const triggerImmediateWidgetUpdate = async (): Promise<void> => {
    if (Platform.OS === 'android') {
      try {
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
          // Try all methods at once
          await Promise.all([
            AndroidWidgetUpdater.forceUpdateAllWidgets(),
            AndroidWidgetUpdater.sendWidgetUpdateBroadcast(),
            AndroidWidgetUpdater.forceUpdateWidgetsOnSubscriptionChange(),
          ]);
          console.log('Immediate widget update triggered');
        }

        // Method 5: Use the alternative approach
        forceUpdateWidgetsAlternative();

        // Method 6: Send multiple broadcast intents with delays
        setTimeout(() => {
          try {
            const { NativeModules } = require('react-native');
            const { AndroidWidgetUpdater } = NativeModules;
            if (AndroidWidgetUpdater) {
              AndroidWidgetUpdater.sendWidgetUpdateBroadcast();
            }
          } catch (error) {
            console.warn('Delayed broadcast failed:', error);
          }
        }, 100);

        setTimeout(() => {
          try {
            const { NativeModules } = require('react-native');
            const { AndroidWidgetUpdater } = NativeModules;
            if (AndroidWidgetUpdater) {
              AndroidWidgetUpdater.forceUpdateAllWidgets();
            }
          } catch (error) {
            console.warn('Delayed force update failed:', error);
          }
        }, 200);
      } catch (error) {
        console.warn('Failed to trigger immediate widget update:', error);
      }
    }
  };

  // Refresh trial status
  const refreshTrialStatus = async (): Promise<void> => {
    try {
      await checkProStatus();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Error refreshing trial status:', errorMessage);
    }
  };

  // Initialize IAP on mount
  useEffect(() => {
    initializeIAP();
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
    refreshTrialStatus,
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
