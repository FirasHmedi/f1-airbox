/**
 * AdMob Service
 * Handles AdMob initialization and ad management for Airbox app
 * Following react-native-google-mobile-ads v16 documentation:
 * https://docs.page/invertase/react-native-google-mobile-ads
 */

import mobileAds, { TestIds } from 'react-native-google-mobile-ads';

// AdMob configuration
const ADMOB_CONFIG = {
  // Production App IDs (configured in app.json)
  androidAppId: 'ca-app-pub-2567837825648976~2858014155', // Production App ID
  iosAppId: 'ca-app-pub-3940256099942544~1458002511', // Test App ID (update when you get iOS App ID)
};

// Production Ad Unit IDs
const PRODUCTION_AD_UNITS = {
  bannerAdUnitId: 'ca-app-pub-2567837825648976/2111908696', // Production banner ad unit ID
  interstitialAdUnitId: 'ca-app-pub-2567837825648976/2307349819', // Production interstitial ad unit ID
  rewardedAdUnitId: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', // Replace with your rewarded ad unit ID
};

// Screen-specific banner ad unit IDs
const SCREEN_BANNER_AD_UNITS: Record<string, string> = {
  Widgets: 'ca-app-pub-2567837825648976/3172321804', // Widgets screen banner ad unit ID
};

class AdMobService {
  private isInitialized = false;

  /**
   * Initialize AdMob
   * According to react-native-google-mobile-ads v16 best practices
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      // Initialize AdMob SDK
      // App IDs are configured in app.json, so no need to pass them here
      await mobileAds().initialize();
      this.isInitialized = true;
      if (__DEV__) {
        console.log('[AdMob] Successfully initialized');
      }
    } catch (error) {
      if (__DEV__) {
        console.error('[AdMob] Failed to initialize:', error);
      }
      // Don't throw - allow app to continue without ads
      this.isInitialized = false;
    }
  }

  /**
   * Get banner ad unit ID
   * Uses official TestIds.BANNER in development, production in production
   * Reference: https://docs.page/invertase/react-native-google-mobile-ads/getting-started#test-ads
   */
  getBannerAdUnitId(): string {
    if (__DEV__) {
      return TestIds.BANNER;
    }
    return PRODUCTION_AD_UNITS.bannerAdUnitId;
  }

  /**
   * Get banner ad unit ID for a specific screen
   * Uses screen-specific ID if available, otherwise falls back to default
   * Uses official TestIds.BANNER in development
   */
  getBannerAdUnitIdForScreen(screenName?: string): string {
    if (__DEV__) {
      return TestIds.BANNER;
    }
    if (screenName && SCREEN_BANNER_AD_UNITS[screenName]) {
      return SCREEN_BANNER_AD_UNITS[screenName];
    }
    return PRODUCTION_AD_UNITS.bannerAdUnitId;
  }

  /**
   * Get interstitial ad unit ID
   * Uses official TestIds.INTERSTITIAL in development, production in production
   * Reference: https://docs.page/invertase/react-native-google-mobile-ads/getting-started#test-ads
   */
  getInterstitialAdUnitId(): string {
    if (__DEV__) {
      return TestIds.INTERSTITIAL;
    }
    return PRODUCTION_AD_UNITS.interstitialAdUnitId;
  }

  /**
   * Get rewarded ad unit ID
   * Uses official TestIds.REWARDED in development, production in production
   * Reference: https://docs.page/invertase/react-native-google-mobile-ads/getting-started#test-ads
   */
  getRewardedAdUnitId(): string {
    if (__DEV__) {
      return TestIds.REWARDED;
    }
    return PRODUCTION_AD_UNITS.rewardedAdUnitId;
  }

  /**
   * Check if AdMob is initialized
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Get AdMob configuration
   */
  getConfig() {
    return {
      isInitialized: this.isInitialized,
      androidAppId: ADMOB_CONFIG.androidAppId,
      iosAppId: ADMOB_CONFIG.iosAppId,
      bannerAdUnitId: this.getBannerAdUnitId(),
      interstitialAdUnitId: this.getInterstitialAdUnitId(),
      rewardedAdUnitId: this.getRewardedAdUnitId(),
    };
  }
}

// Export singleton instance
export const adMobService = new AdMobService();
export default adMobService;
