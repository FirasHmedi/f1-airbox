/**
 * Ad Banner Component
 * Displays banner ads using AdMob
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { adMobService } from '../services/adMobService';
import { logAdInteraction } from '../utils/analytics';

interface AdBannerProps {
  size?: BannerAdSize;
  style?: any;
  onAdLoaded?: () => void;
  onAdFailedToLoad?: (error: any) => void;
}

const AdBanner: React.FC<AdBannerProps> = ({
  size = BannerAdSize.ADAPTIVE_BANNER,
  style,
  onAdLoaded,
  onAdFailedToLoad,
}) => {
  const [isAdLoaded, setIsAdLoaded] = useState(false);
  const [adUnitId, setAdUnitId] = useState('');

  useEffect(() => {
    // Initialize AdMob if not already done
    if (!adMobService.isReady()) {
      adMobService.initialize().catch(console.error);
    }

    // Get the appropriate ad unit ID
    const unitId = adMobService.getBannerAdUnitId();
    setAdUnitId(unitId);
  }, []);

  const handleAdLoaded = () => {
    console.log('✅ Banner ad loaded successfully');
    setIsAdLoaded(true);
    logAdInteraction('banner', 'loaded');
    onAdLoaded?.();
  };

  const handleAdFailedToLoad = (error: any) => {
    console.error('❌ Banner ad failed to load:', error);
    setIsAdLoaded(false);
    logAdInteraction('banner', 'failed_to_load');
    onAdFailedToLoad?.(error);
  };

  // Don't render if ad unit ID is not available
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
