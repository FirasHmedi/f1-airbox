/**
 * Ad Context
 * Provides ad management throughout the app
 */

import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { adMobService } from '../services/adMobService';

interface AdContextType {
  isAdMobReady: boolean;
  isTestMode: boolean;
  showBannerAd: boolean;
  showInterstitialAd: boolean;
  showRewardedAd: boolean;
  setShowBannerAd: (show: boolean) => void;
  setShowInterstitialAd: (show: boolean) => void;
  setShowRewardedAd: (show: boolean) => void;
  adConfig: any;
}

const AdContext = createContext<AdContextType | undefined>(undefined);

interface AdProviderProps {
  children: ReactNode;
}

export const AdProvider: React.FC<AdProviderProps> = ({ children }) => {
  const [isAdMobReady, setIsAdMobReady] = useState(false);
  const [isTestMode, setIsTestMode] = useState(true);
  const [showBannerAd, setShowBannerAd] = useState(true);
  const [showInterstitialAd, setShowInterstitialAd] = useState(true);
  const [showRewardedAd, setShowRewardedAd] = useState(true);
  const [adConfig, setAdConfig] = useState<any>(null);

  useEffect(() => {
    initializeAdMob();
  }, []);

  const initializeAdMob = async () => {
    try {
      console.log('🚀 Initializing AdMob in context...');
      await adMobService.initialize();
      setIsAdMobReady(true);
      setIsTestMode(adMobService.getIsTestMode());
      setAdConfig(adMobService.getConfig());
      console.log('✅ AdMob context initialized:', {
        isAdMobReady: true,
        isTestMode: adMobService.getIsTestMode(),
        showInterstitialAd: true,
      });
    } catch (error) {
      console.error('❌ Failed to initialize AdMob context:', error);
    }
  };

  const contextValue: AdContextType = {
    isAdMobReady,
    isTestMode,
    showBannerAd,
    showInterstitialAd,
    showRewardedAd,
    setShowBannerAd,
    setShowInterstitialAd,
    setShowRewardedAd,
    adConfig,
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
