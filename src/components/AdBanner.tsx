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
  size = BannerAdSize.ANCHORED_ADAPTIVE_BANNER,
  style,
  onAdLoaded,
  onAdFailedToLoad,
}) => {
  const [, setIsAdLoaded] = useState(false);
  const [adUnitId, setAdUnitId] = useState('');

  useEffect(() => {
    // Don't load ads if they're disabled
    if (adMobService.getIsDisabled()) {
      console.log('🚫 Ads disabled - not loading banner ad');
      return;
    }

    // Initialize AdMob and wait for it to be ready before loading ads
    const initializeAndLoadAd = async () => {
      try {
        // Initialize AdMob if not already done
        if (!adMobService.isReady()) {
          await adMobService.initialize();
        }

        // Get the appropriate ad unit ID after initialization
        const unitId = adMobService.getBannerAdUnitId();
        setAdUnitId(unitId);
      } catch (error) {
        console.error('❌ Failed to initialize AdMob for banner ad:', error);
      }
    };

    initializeAndLoadAd();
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

  // Don't render if ads are disabled or ad unit ID is not available
  if (adMobService.getIsDisabled() || !adUnitId) {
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
