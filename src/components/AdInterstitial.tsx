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
  isLoaded: boolean;
}

const AdInterstitial = forwardRef<AdInterstitialRef, AdInterstitialProps>(
  ({ onAdLoaded, onAdFailedToLoad, onAdClosed, onAdOpened }, ref) => {
    const { showInterstitialAd } = useAd();
    const [interstitialAd, setInterstitialAd] = useState<InterstitialAd | null>(
      null
    );
    const [isLoaded, setIsLoaded] = useState(false);
    // Use ref to track current loaded state for closure access
    const isLoadedRef = useRef(false);
    const interstitialAdRef = useRef<InterstitialAd | null>(null);

    useEffect(() => {
      // Initialize AdMob if not already done
      if (!adMobService.isReady()) {
        adMobService.initialize().catch(console.error);
      }

      // Create interstitial ad
      const adUnitId = adMobService.getInterstitialAdUnitId();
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
          // These are expected and shouldn't be logged
          // Error can come in different formats from react-native-google-mobile-ads:
          // - error.code === 'error-code-no-fill'
          // - NativeError with message containing the code
          // - error.message contains 'no ad was returned' or 'lack of ad inventory'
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

          if (!isNoFillError) {
            // Only handle real errors, not "no fill" which is normal
            onAdFailedToLoad?.(error);
          }
          // For "no fill" errors, silently handle - don't log or call callbacks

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
    }, [showInterstitialAd]);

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
    useImperativeHandle(ref, () => ({
      showAd,
      loadAd,
      isLoaded,
    }));

    return null; // This component doesn't render anything
  }
);

AdInterstitial.displayName = 'AdInterstitial';

export default AdInterstitial;
