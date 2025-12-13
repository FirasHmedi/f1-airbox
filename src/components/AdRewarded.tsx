/**
 * Ad Rewarded Component
 * Handles rewarded ads using AdMob
 * Following react-native-google-mobile-ads v16 documentation
 */

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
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

export interface AdRewardedRef {
  showAd: () => Promise<boolean>;
  loadAd: () => void;
  getIsLoaded: () => boolean;
  isLoaded: boolean; // Keep for backwards compatibility but may be stale
}

const AdRewarded = forwardRef<AdRewardedRef, AdRewardedProps>(
  (
    { onAdLoaded, onAdFailedToLoad, onAdClosed, onAdOpened, onRewarded },
    ref
  ) => {
    const [, setRewardedAd] = useState<RewardedAd | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    // Use ref to track current loaded state for closure access
    const isLoadedRef = useRef(false);
    const rewardedAdRef = useRef<RewardedAd | null>(null);
    // Store callbacks in refs to avoid recreating the effect
    const callbacksRef = useRef({
      onAdLoaded,
      onAdFailedToLoad,
      onAdClosed,
      onAdOpened,
      onRewarded,
    });

    // Update callbacks ref when they change
    useEffect(() => {
      callbacksRef.current = {
        onAdLoaded,
        onAdFailedToLoad,
        onAdClosed,
        onAdOpened,
        onRewarded,
      };
    }, [onAdLoaded, onAdFailedToLoad, onAdClosed, onAdOpened, onRewarded]);

    useEffect(() => {
      let unsubscribeLoaded: (() => void) | null = null;
      let unsubscribeError: (() => void) | null = null;
      let unsubscribeOpened: (() => void) | null = null;
      let unsubscribeClosed: (() => void) | null = null;
      let unsubscribeRewarded: (() => void) | null = null;

      const initializeAndLoad = async () => {
        // Initialize AdMob if not already done
        if (!adMobService.isReady()) {
          try {
            await adMobService.initialize();
            // Wait a bit after initialization before loading ad
            await new Promise<void>(resolve => {
              setTimeout(() => resolve(), 1000);
            });
          } catch (error) {
            console.error('[AdRewarded] Failed to initialize AdMob:', error);
            return;
          }
        }

        // Get the rewarded ad unit ID
        const adUnitId = adMobService.getRewardedAdUnitId();

        if (!adUnitId || adUnitId.includes('XXXX')) {
          console.error('[AdRewarded] Invalid ad unit ID:', adUnitId);
          callbacksRef.current.onAdFailedToLoad?.(
            new Error('Invalid ad unit ID')
          );
          return;
        }

        // Create rewarded ad
        const ad = RewardedAd.createForAdRequest(adUnitId, {
          requestNonPersonalizedAdsOnly: false,
        });

        // Set up event listeners
        unsubscribeLoaded = ad.addAdEventListener(
          RewardedAdEventType.LOADED,
          () => {
            setIsLoaded(true);
            isLoadedRef.current = true;
            callbacksRef.current.onAdLoaded?.();
          }
        );

        unsubscribeError = ad.addAdEventListener(AdEventType.ERROR, error => {
          // Check if this is a "no fill" error (normal - no ads available)
          const errorString = JSON.stringify(error || {});
          const errorMessage =
            error?.message || error?.toString() || errorString || '';
          const errorAny = error as any;
          const errorCode = errorAny?.code || errorAny?.nativeErrorCode || '';

          const isNoFillError =
            errorCode === 'error-code-no-fill' ||
            errorCode === 'googleMobileAds/error-code-no-fill' ||
            errorCode === 'no-fill' ||
            errorMessage.includes('error-code-no-fill') ||
            errorMessage.includes('googleMobileAds/error-code-no-fill') ||
            errorMessage.includes('no ad was returned') ||
            errorMessage.includes('lack of ad inventory') ||
            errorString.includes('error-code-no-fill');

          if (isNoFillError) {
            // Try to reload after a delay if no fill
            setTimeout(() => {
              if (rewardedAdRef.current && !isLoadedRef.current) {
                rewardedAdRef.current.load();
              }
            }, 5000);
          } else {
            callbacksRef.current.onAdFailedToLoad?.(error);
          }

          setIsLoaded(false);
          isLoadedRef.current = false;
        });

        unsubscribeOpened = ad.addAdEventListener(AdEventType.OPENED, () => {
          callbacksRef.current.onAdOpened?.();
        });

        unsubscribeClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
          setIsLoaded(false);
          isLoadedRef.current = false;
          callbacksRef.current.onAdClosed?.();
        });

        unsubscribeRewarded = ad.addAdEventListener(
          RewardedAdEventType.EARNED_REWARD,
          reward => {
            callbacksRef.current.onRewarded?.(reward);
          }
        );

        setRewardedAd(ad);
        rewardedAdRef.current = ad;
        isLoadedRef.current = false;

        // Load the ad
        ad.load();
      };

      // Initialize and load asynchronously
      initializeAndLoad();

      // Cleanup function
      return () => {
        unsubscribeLoaded?.();
        unsubscribeError?.();
        unsubscribeOpened?.();
        unsubscribeClosed?.();
        unsubscribeRewarded?.();
        rewardedAdRef.current = null;
        isLoadedRef.current = false;
      };
       
    }, []); // Only run once on mount, callbacks are stable via refs

    /**
     * Show the rewarded ad
     */
    const showAd = async (): Promise<boolean> => {
      const currentAd = rewardedAdRef.current;
      const currentIsLoaded = isLoadedRef.current;

      if (!currentAd || !currentIsLoaded) {
        // Try to load if ad exists but not loaded
        if (currentAd && !currentIsLoaded) {
          currentAd.load();
        }
        return false;
      }

      try {
        await currentAd.show();
        return true;
      } catch (error) {
        return false;
      }
    };

    /**
     * Load a new rewarded ad
     */
    const loadAd = (): void => {
      const currentAd = rewardedAdRef.current;
      if (currentAd) {
        isLoadedRef.current = false;
        setIsLoaded(false);
        currentAd.load();
      }
    };

    // Expose methods through ref
    useImperativeHandle(
      ref,
      () => ({
        showAd,
        loadAd,
        getIsLoaded: () => isLoadedRef.current,
        isLoaded: isLoadedRef.current, // May be stale but kept for compatibility
      }),
      [showAd, loadAd, isLoaded]
    );

    return null; // This component doesn't render anything
  }
);

AdRewarded.displayName = 'AdRewarded';

export default AdRewarded;
