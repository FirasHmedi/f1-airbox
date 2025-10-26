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
import { useIAP } from './IAPContext';

interface AdContextType {
  isAdMobReady: boolean;
  isTestMode: boolean;
  showBannerAd: boolean;
  showInterstitialAd: boolean;
  setShowBannerAd: (show: boolean) => void;
  setShowInterstitialAd: (show: boolean) => void;
  adConfig: any;
}

const AdContext = createContext<AdContextType | undefined>(undefined);

interface AdProviderProps {
  children: ReactNode;
}

export const AdProvider: React.FC<AdProviderProps> = ({ children }) => {
  const { isProUser } = useIAP();
  const [isAdMobReady, setIsAdMobReady] = useState(false);
  const [isTestMode, setIsTestMode] = useState(true);
  const [showBannerAd, setShowBannerAd] = useState(true);
  const [showInterstitialAd, setShowInterstitialAd] = useState(true);
  const [adConfig, setAdConfig] = useState<any>(null);

  useEffect(() => {
    initializeAdMob();
  }, []);

  // Update ad visibility based on pro status and development mode
  useEffect(() => {
    if (isProUser || __DEV__) {
      console.log('🚫 Pro user or dev mode detected - disabling all ads');
      setShowBannerAd(false);
      setShowInterstitialAd(false);
    } else {
      console.log('👤 Free user in production - enabling ads');
      setShowBannerAd(true);
      setShowInterstitialAd(true);
    }
  }, [isProUser]);

  const initializeAdMob = async () => {
    try {
      console.log('🚀 Initializing AdMob in context...');
      await adMobService.initialize();
      setIsAdMobReady(true);
      setIsTestMode(adMobService.getIsTestMode());
      setAdConfig(adMobService.getConfig());
    } catch (error) {
      console.error('❌ Failed to initialize AdMob context:', error);
    }
  };

  const contextValue: AdContextType = {
    isAdMobReady,
    isTestMode,
    showBannerAd,
    showInterstitialAd,
    setShowBannerAd,
    setShowInterstitialAd,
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
