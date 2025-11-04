/**
 * Ad Interstitial Component
 * Handles interstitial ads using AdMob
 */

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { AdEventType, InterstitialAd } from 'react-native-google-mobile-ads';
import { useAd } from '../contexts/AdContext';
import { adMobService } from '../services/adMobService';

interface AdInterstitialProps {
  onAdLoaded?: () => void;
  onAdFailedToLoad?: (error: any) => void;
  onAdClosed?: () => void;
  onAdOpened?: () => void;
}

export interface AdInterstitialRef {
  showAd: () => Promise<boolean>;
  loadAd: () => void;
  getIsLoaded: () => boolean;
  isLoaded: boolean; // Keep for backwards compatibility but may be stale
}

const AdInterstitial = forwardRef<AdInterstitialRef, AdInterstitialProps>(
  ({ onAdLoaded, onAdFailedToLoad, onAdClosed, onAdOpened }, ref) => {
    const { showInterstitialAd } = useAd();
    const [, setInterstitialAd] = useState<InterstitialAd | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    // Use ref to track current loaded state for closure access
    const isLoadedRef = useRef(false);
    const interstitialAdRef = useRef<InterstitialAd | null>(null);

    useEffect(() => {
      // Initialize AdMob if not already done
      if (!adMobService.isReady()) {
        adMobService.initialize().catch(() => {});
      }

      // Get the production ad unit ID
      const adUnitId = adMobService.getInterstitialAdUnitId();

      // Create interstitial ad
      const ad = InterstitialAd.createForAdRequest(adUnitId, {
        requestNonPersonalizedAdsOnly: false,
      });

      // Set up event listeners
      const unsubscribeLoaded = ad.addAdEventListener(
        AdEventType.LOADED,
        () => {
          setIsLoaded(true);
          isLoadedRef.current = true;
          onAdLoaded?.();
        }
      );

      const unsubscribeError = ad.addAdEventListener(
        AdEventType.ERROR,
        error => {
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

          // Only handle real errors, not "no fill" which is normal
          if (!isNoFillError) {
            onAdFailedToLoad?.(error);
          }

          setIsLoaded(false);
          isLoadedRef.current = false;
        }
      );

      const unsubscribeOpened = ad.addAdEventListener(
        AdEventType.OPENED,
        () => {
          onAdOpened?.();
        }
      );

      const unsubscribeClosed = ad.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          setIsLoaded(false);
          isLoadedRef.current = false;
          onAdClosed?.();
        }
      );

      setInterstitialAd(ad);
      interstitialAdRef.current = ad;
      isLoadedRef.current = false;

      // Load the ad
      ad.load();

      // Cleanup function
      return () => {
        unsubscribeLoaded();
        unsubscribeError();
        unsubscribeOpened();
        unsubscribeClosed();
        interstitialAdRef.current = null;
        isLoadedRef.current = false;
      };
    }, [
      showInterstitialAd,
      onAdLoaded,
      onAdFailedToLoad,
      onAdClosed,
      onAdOpened,
    ]);

    /**
     * Show the interstitial ad
     */
    const showAd = async (): Promise<boolean> => {
      const currentAd = interstitialAdRef.current;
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
     * Load a new interstitial ad
     */
    const loadAd = (): void => {
      const currentAd = interstitialAdRef.current;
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

AdInterstitial.displayName = 'AdInterstitial';

export default AdInterstitial;
