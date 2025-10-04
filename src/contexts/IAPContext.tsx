import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getAvailablePurchases,
  initConnection,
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
import { getTrialStatus } from '../utils/trialManager';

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

            // Simple widget update - just sync subscription status
            await syncSubscriptionStatus(true);

            // THEN check pro status to update context state
            await checkProStatus();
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

            // Simple widget update - just sync subscription status
            await syncSubscriptionStatus(true);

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

      // Also clear trial data
      const { clearTrialData } = await import('../utils/trialManager');
      await clearTrialData();
      console.log('Trial data cleared');

      // Simple widget update - just sync subscription status
      await syncSubscriptionStatus(false);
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
