/**
 * Ad Rewarded Component
 * Handles rewarded ads using AdMob
 */

import React, { useEffect, useState } from 'react';
import {
  AdEventType,
  RewardedAd,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';
import { adMobService } from '../services/adMobService';

interface AdRewardedProps {
  onAdLoaded?: () => void;
  onAdFailedToLoad?: (error: any) => void;
  onAdClosed?: () => void;
  onAdOpened?: () => void;
  onRewarded?: (reward: { type: string; amount: number }) => void;
}

const AdRewarded: React.FC<AdRewardedProps> = ({
  onAdLoaded,
  onAdFailedToLoad,
  onAdClosed,
  onAdOpened,
  onRewarded,
}) => {
  const [rewardedAd, setRewardedAd] = useState<RewardedAd | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Initialize AdMob if not already done
    if (!adMobService.isReady()) {
      adMobService.initialize().catch(console.error);
    }

    // Create rewarded ad
    const adUnitId = adMobService.getRewardedAdUnitId();
    const ad = RewardedAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: false,
    });

    // Set up event listeners
    const unsubscribeLoaded = ad.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => {
        console.log('✅ Rewarded ad loaded');
        setIsLoaded(true);
        onAdLoaded?.();
      }
    );

    const unsubscribeError = ad.addAdEventListener(AdEventType.ERROR, error => {
      console.error('❌ Rewarded ad error:', error);
      setIsLoaded(false);
      onAdFailedToLoad?.(error);
    });

    const unsubscribeOpened = ad.addAdEventListener(AdEventType.OPENED, () => {
      console.log('📱 Rewarded ad opened');
      onAdOpened?.();
    });

    const unsubscribeClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      console.log('❌ Rewarded ad closed');
      setIsLoaded(false);
      onAdClosed?.();
    });

    const unsubscribeRewarded = ad.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      reward => {
        console.log('🎉 Rewarded ad earned reward:', reward);
        onRewarded?.(reward);
      }
    );

    setRewardedAd(ad);

    // Load the ad
    ad.load();

    // Cleanup function
    return () => {
      unsubscribeLoaded();
      unsubscribeError();
      unsubscribeOpened();
      unsubscribeClosed();
      unsubscribeRewarded();
    };
  }, []);

  /**
   * Show the rewarded ad
   */
  const showAd = async (): Promise<boolean> => {
    if (!rewardedAd || !isLoaded) {
      console.log('⚠️ Rewarded ad not ready');
      return false;
    }

    try {
      await rewardedAd.show();
      return true;
    } catch (error) {
      console.error('❌ Failed to show rewarded ad:', error);
      return false;
    }
  };

  /**
   * Load a new rewarded ad
   */
  const loadAd = (): void => {
    if (rewardedAd) {
      rewardedAd.load();
    }
  };

  // Expose methods through ref
  React.useImperativeHandle(
    React.forwardRef(() => null),
    () => ({
      showAd,
      loadAd,
      isLoaded,
    })
  );

  return null; // This component doesn't render anything
};

export default AdRewarded;
