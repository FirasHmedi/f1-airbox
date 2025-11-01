/**
 * Ad Rewarded Component
 * Handles rewarded ads using AdMob
 */

import React, { useEffect, useRef, useState } from 'react';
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
  const unsubscribeRef = useRef<(() => void)[]>([]);

  useEffect(() => {
    // Initialize AdMob and wait for it to be ready before loading ads
    const initializeAndLoadAd = async () => {
      try {
        // Initialize AdMob if not already done
        if (!adMobService.isReady()) {
          await adMobService.initialize();
        }

        // Create rewarded ad after initialization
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

        const unsubscribeError = ad.addAdEventListener(
          AdEventType.ERROR,
          error => {
            console.error('❌ Rewarded ad error:', error);
            setIsLoaded(false);
            onAdFailedToLoad?.(error);
          }
        );

        const unsubscribeOpened = ad.addAdEventListener(
          AdEventType.OPENED,
          () => {
            console.log('📱 Rewarded ad opened');
            onAdOpened?.();
          }
        );

        const unsubscribeClosed = ad.addAdEventListener(
          AdEventType.CLOSED,
          () => {
            console.log('❌ Rewarded ad closed');
            setIsLoaded(false);
            onAdClosed?.();
          }
        );

        const unsubscribeRewarded = ad.addAdEventListener(
          RewardedAdEventType.EARNED_REWARD,
          reward => {
            console.log('🎉 Rewarded ad earned reward:', reward);
            onRewarded?.(reward);
          }
        );

        // Store unsubscribe functions
        unsubscribeRef.current = [
          unsubscribeLoaded,
          unsubscribeError,
          unsubscribeOpened,
          unsubscribeClosed,
          unsubscribeRewarded,
        ];

        setRewardedAd(ad);

        // Load the ad
        ad.load();
      } catch (error) {
        console.error('❌ Failed to initialize AdMob for rewarded ad:', error);
      }
    };

    initializeAndLoadAd();

    // Cleanup function for useEffect
    return () => {
      unsubscribeRef.current.forEach(unsubscribe => unsubscribe());
      unsubscribeRef.current = [];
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

  // Note: showAd and loadAd methods are not exposed via ref
  // If you need to call them, use the onAdLoaded callback or store a reference to the component

  return null; // This component doesn't render anything
};

export default AdRewarded;
