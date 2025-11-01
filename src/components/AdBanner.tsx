/**
 * Ad Banner Component
 * Displays banner ads using AdMob
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { useAd } from '../contexts/AdContext';
import { adMobService } from '../services/adMobService';
import { logAdInteraction } from '../utils/analytics';

// Test ad unit IDs for fallback when production ads have no fill
const TEST_AD_UNITS = {
  bannerAdUnitId: 'ca-app-pub-3940256099942544/6300978111',
};

interface AdBannerProps {
  size?: BannerAdSize;
  style?: any;
  onAdLoaded?: () => void;
  onAdFailedToLoad?: (error: any) => void;
}

const AdBanner: React.FC<AdBannerProps> = ({
  size = BannerAdSize.ANCHORED_ADAPTIVE_BANNER,
  style,
  onAdLoaded,
  onAdFailedToLoad,
}) => {
  const { showBannerAd, isAdMobReady } = useAd();
  const [, setIsAdLoaded] = useState(false);
  const [adUnitId, setAdUnitId] = useState('');
  const [hasTriedFallback, setHasTriedFallback] = useState(false);

  useEffect(() => {
    // Initialize AdMob if not already done
    if (!adMobService.isReady()) {
      adMobService.initialize().catch(() => {});
    }

    // Get the appropriate ad unit ID
    const unitId = adMobService.getBannerAdUnitId();
    setAdUnitId(unitId);
  }, [showBannerAd, isAdMobReady]);

  const handleAdLoaded = () => {
    setIsAdLoaded(true);
    logAdInteraction('banner', 'loaded');
    onAdLoaded?.();
  };

  const handleAdFailedToLoad = (error: any) => {
    const errorString = JSON.stringify(error || {});
    const errorMessage =
      error?.message || error?.toString() || errorString || '';
    const errorCode = error?.code || error?.nativeErrorCode || '';

    const isNoFillError =
      errorCode === 'error-code-no-fill' ||
      errorCode === 'googleMobileAds/error-code-no-fill' ||
      errorCode === 'no-fill' ||
      errorMessage.includes('error-code-no-fill') ||
      errorMessage.includes('googleMobileAds/error-code-no-fill') ||
      errorMessage.includes('no ad was returned') ||
      errorMessage.includes('lack of ad inventory') ||
      errorString.includes('error-code-no-fill');

    // If production ad has no fill, try test ad as fallback
    if (
      isNoFillError &&
      !hasTriedFallback &&
      adUnitId !== TEST_AD_UNITS.bannerAdUnitId
    ) {
      setHasTriedFallback(true);
      setAdUnitId(TEST_AD_UNITS.bannerAdUnitId);
      return; // Component will re-render with test ad unit
    }

    // Only handle non-no-fill errors
    if (!isNoFillError) {
      logAdInteraction('banner', 'failed_to_load');
      onAdFailedToLoad?.(error);
    }

    setIsAdLoaded(false);
  };

  if (!adUnitId) {
    return null;
  }

  return (
    <View style={[styles.container, style]}>
      <BannerAd
        unitId={adUnitId}
        size={size}
        requestOptions={{
          requestNonPersonalizedAdsOnly: false,
        }}
        onAdLoaded={handleAdLoaded}
        onAdFailedToLoad={handleAdFailedToLoad}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
});

export default AdBanner;
