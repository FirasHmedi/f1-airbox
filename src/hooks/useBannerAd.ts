/**
 * Custom hook for banner ad functionality
 * Provides banner ad state and configuration
 */

import { useAd } from '../contexts/AdContext';

export const useBannerAd = () => {
  const { isAdMobReady, showBannerAd } = useAd();

  return {
    isAdMobReady,
    showBannerAd,
    shouldShowBanner: isAdMobReady && showBannerAd,
  };
};
