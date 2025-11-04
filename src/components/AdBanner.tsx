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

interface AdBannerProps {
  size?: BannerAdSize;
  style?: any;
  adUnitId?: string; // Optional: specific ad unit ID to use (overrides default)
  onAdLoaded?: () => void;
  onAdFailedToLoad?: (error: any) => void;
}

const AdBanner: React.FC<AdBannerProps> = ({
  size = BannerAdSize.ANCHORED_ADAPTIVE_BANNER,
  style,
  adUnitId: propAdUnitId,
  onAdLoaded,
  onAdFailedToLoad,
}) => {
  const { showBannerAd, isAdMobReady } = useAd();
  const [, setIsAdLoaded] = useState(false);
  const [adUnitId, setAdUnitId] = useState('');

  useEffect(() => {
    // Initialize AdMob if not already done
    if (!adMobService.isReady()) {
      adMobService.initialize().catch(() => {});
    }

    // Use provided ad unit ID or get the default one
    const unitId = propAdUnitId || adMobService.getBannerAdUnitId();
    setAdUnitId(unitId);
  }, [showBannerAd, isAdMobReady, propAdUnitId]);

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

    // Only handle non-no-fill errors
    if (!isNoFillError) {
      logAdInteraction('banner', 'failed_to_load');
      onAdFailedToLoad?.(error);
    }

    setIsAdLoaded(false);
  };

  // Don't render if ad unit ID is not available or AdMob is not ready
  if (!adUnitId || !isAdMobReady || !showBannerAd) {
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
