/**
 * Screen Banner Ad Component
 * Reusable banner ad component for screens
 */

import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useBannerAd } from '../hooks/useBannerAd';
import { adMobService } from '../services/adMobService';
import AdBanner from './AdBanner';

interface ScreenBannerAdProps {
  screenName?: string;
  style?: any;
}

const ScreenBannerAd: React.FC<ScreenBannerAdProps> = ({
  screenName,
  style,
}) => {
  const { shouldShowBanner } = useBannerAd();
  const [isAdLoaded, setIsAdLoaded] = useState(false);

  if (!shouldShowBanner) {
    return null;
  }

  // Get screen-specific ad unit ID
  const adUnitId = adMobService.getBannerAdUnitIdForScreen(screenName);

  // Only show container when ad is loaded
  if (!isAdLoaded) {
    // Render AdBanner without container so it can load, but don't show container
    return (
      <AdBanner
        adUnitId={adUnitId}
        style={styles.bannerAd}
        onAdLoaded={() => setIsAdLoaded(true)}
        onAdFailedToLoad={() => setIsAdLoaded(false)}
      />
    );
  }

  // Show container only when ad is loaded
  return (
    <View style={[styles.bannerAdContainer, style]}>
      <AdBanner
        adUnitId={adUnitId}
        style={styles.bannerAd}
        onAdLoaded={() => setIsAdLoaded(true)}
        onAdFailedToLoad={() => setIsAdLoaded(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  bannerAdContainer: {
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#2a2a2a',
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  bannerAd: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ScreenBannerAd;
