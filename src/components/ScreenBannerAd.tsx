/**
 * Screen Banner Ad Component
 * Reusable banner ad component for screens
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useBannerAd } from '../hooks/useBannerAd';
import AdBanner from './AdBanner';

interface ScreenBannerAdProps {
  screenName?: string;
  style?: any;
}

const ScreenBannerAd: React.FC<ScreenBannerAdProps> = ({
  screenName = 'Screen',
  style,
}) => {
  const { shouldShowBanner } = useBannerAd();

  if (!shouldShowBanner) {
    return null;
  }

  return (
    <View style={[styles.bannerAdContainer, style]}>
      <AdBanner
        style={styles.bannerAd}
        onAdLoaded={() => console.log(`✅ ${screenName} banner ad loaded`)}
        onAdFailedToLoad={error =>
          console.log(`❌ ${screenName} banner ad failed:`, error)
        }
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
