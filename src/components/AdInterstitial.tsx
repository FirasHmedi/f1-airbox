/**
 * Ad Interstitial Component
 * Handles interstitial ads using AdMob
 */

import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { AdEventType, InterstitialAd } from 'react-native-google-mobile-ads';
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
    const [interstitialAd, setInterstitialAd] = useState<InterstitialAd | null>(
      null
    );
    const [isLoaded, setIsLoaded] = useState(false);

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
          console.log('✅ Interstitial ad loaded successfully');
          setIsLoaded(true);
          onAdLoaded?.();
        }
      );

      const unsubscribeError = ad.addAdEventListener(
        AdEventType.ERROR,
        error => {
          console.error('❌ Interstitial ad error:', error);
          setIsLoaded(false);
          onAdFailedToLoad?.(error);
        }
      );

      const unsubscribeOpened = ad.addAdEventListener(
        AdEventType.OPENED,
        () => {
          console.log('📱 Interstitial ad opened');
          onAdOpened?.();
        }
      );

      const unsubscribeClosed = ad.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          console.log('❌ Interstitial ad closed');
          setIsLoaded(false);
          onAdClosed?.();
        }
      );

      setInterstitialAd(ad);

      // Load the ad
      ad.load();

      // Cleanup function
      return () => {
        unsubscribeLoaded();
        unsubscribeError();
        unsubscribeOpened();
        unsubscribeClosed();
      };
    }, []);

    /**
     * Show the interstitial ad
     */
    const showAd = async (): Promise<boolean> => {
      console.log('🔍 AdInterstitial showAd called:', {
        hasAd: !!interstitialAd,
        isLoaded,
        adUnitId: adMobService.getInterstitialAdUnitId(),
      });

      if (!interstitialAd || !isLoaded) {
        console.log(
          '⚠️ Interstitial ad not ready - hasAd:',
          !!interstitialAd,
          'isLoaded:',
          isLoaded
        );
        return false;
      }

      try {
        console.log('🚀 Showing interstitial ad...');
        await interstitialAd.show();
        console.log('✅ Interstitial ad shown successfully');
        return true;
      } catch (error) {
        console.error('❌ Failed to show interstitial ad:', error);
        return false;
      }
    };

    /**
     * Load a new interstitial ad
     */
    const loadAd = (): void => {
      if (interstitialAd) {
        console.log('🔄 Loading new interstitial ad...');
        interstitialAd.load();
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
