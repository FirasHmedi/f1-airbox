/**
 * Ad Context
 * Provides ad management throughout the app
 */

import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { adMobService } from '../services/adMobService';
import { useIAP } from './IAPContext';

// Cooldown for full screen ads: 90 seconds
export const INTERSTITIAL_AD_COOLDOWN_MS = 60 * 1000; // 60 seconds

interface AdContextType {
  isAdMobReady: boolean;
  showBannerAd: boolean;
  showInterstitialAd: boolean;
  setShowBannerAd: (show: boolean) => void;
  setShowInterstitialAd: (show: boolean) => void;
  adConfig: any;
  canShowInterstitialAd: () => boolean;
  recordInterstitialAdShown: () => void;
  showInterstitialAdGlobal: () => Promise<void>;
  setInterstitialAdRef: (ref: any) => void;
}

const AdContext = createContext<AdContextType | undefined>(undefined);

interface AdProviderProps {
  children: ReactNode;
}

// Global ref for interstitial ad (set from App.tsx)
let globalInterstitialAdRef: any = null;

export const AdProvider: React.FC<AdProviderProps> = ({ children }) => {
  const [isAdMobReady, setIsAdMobReady] = useState(false);
  const [showBannerAd, setShowBannerAd] = useState(true);
  const [showInterstitialAd, setShowInterstitialAd] = useState(true);
  const [adConfig, setAdConfig] = useState<any>(null);
  const { isProUser } = useIAP();
  // Track last time a full screen ad was shown (0 = first open, hasn't been set yet)
  const lastInterstitialAdTimestamp = useRef<number>(0);

  useEffect(() => {
    initializeAdMob();
  }, []);

  // Disable ads for pro users
  useEffect(() => {
    if (isProUser) {
      setShowBannerAd(false);
      setShowInterstitialAd(false);
    } else {
      setShowBannerAd(true);
      setShowInterstitialAd(true);
    }
  }, [isProUser]);

  const initializeAdMob = async () => {
    try {
      await adMobService.initialize();
      setIsAdMobReady(true);
      setAdConfig(adMobService.getConfig());
    } catch (error) {
      // Silent fail
    }
  };

  /**
   * Check if enough time has passed since the last interstitial ad was shown
   * @returns true if cooldown has passed, false otherwise
   */
  const canShowInterstitialAd = (): boolean => {
    const timeSinceLastAd = Date.now() - lastInterstitialAdTimestamp.current;
    return timeSinceLastAd >= INTERSTITIAL_AD_COOLDOWN_MS;
  };

  /**
   * Record that an interstitial ad was shown (updates the cooldown timestamp)
   */
  const recordInterstitialAdShown = (): void => {
    lastInterstitialAdTimestamp.current = Date.now();
  };

  /**
   * Show interstitial ad globally (called from games when they finish)
   * Only shows if cooldown has passed and ad is fully loaded
   * On first open (timestamp is 0), sets timestamp and doesn't show ad
   */
  const showInterstitialAdGlobal = async (): Promise<void> => {
    if (!isAdMobReady || !showInterstitialAd) {
      return;
    }

    // If first open (timestamp is 0), set it to now and don't show ad
    if (lastInterstitialAdTimestamp.current === 0) {
      lastInterstitialAdTimestamp.current = Date.now();
      return;
    }

    if (!canShowInterstitialAd()) {
      return; // Still in cooldown (handles 1 minute check)
    }

    if (!globalInterstitialAdRef) {
      return; // Ad ref not set
    }

    // Only show if ad is fully loaded - don't request if not ready
    // This prevents multiple requests without showing
    const isLoaded =
      globalInterstitialAdRef.getIsLoaded?.() ||
      globalInterstitialAdRef.isLoaded;

    if (!isLoaded) {
      // Ad is not loaded yet - don't request, just return
      // The ad will be shown when it loads next time (if still on screen)
      return;
    }

    // Small delay to avoid showing during quick transitions
    await new Promise<void>(resolve => setTimeout(resolve, 300));

    const stillLoaded =
      globalInterstitialAdRef.getIsLoaded?.() ||
      globalInterstitialAdRef.isLoaded;

    if (stillLoaded && canShowInterstitialAd()) {
      recordInterstitialAdShown();
      await globalInterstitialAdRef.showAd();
      // Reload ad after showing
      if (globalInterstitialAdRef.loadAd) {
        globalInterstitialAdRef.loadAd();
      }
    }
  };

  /**
   * Set the global interstitial ad ref (called from App.tsx)
   */
  const setInterstitialAdRef = (ref: any): void => {
    globalInterstitialAdRef = ref;
  };

  const contextValue: AdContextType = {
    isAdMobReady,
    showBannerAd,
    showInterstitialAd,
    setShowBannerAd,
    setShowInterstitialAd,
    adConfig,
    canShowInterstitialAd,
    recordInterstitialAdShown,
    showInterstitialAdGlobal,
    setInterstitialAdRef,
  };

  return (
    <AdContext.Provider value={contextValue}>{children}</AdContext.Provider>
  );
};

export const useAd = (): AdContextType => {
  const context = useContext(AdContext);
  if (context === undefined) {
    throw new Error('useAd must be used within an AdProvider');
  }
  return context;
};

export default AdContext;
