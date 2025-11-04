/**
 * AdMob Service
 * Handles AdMob initialization and ad management for Airbox app
 */

import mobileAds from 'react-native-google-mobile-ads';

// AdMob configuration
const ADMOB_CONFIG = {
  // Production App IDs
  androidAppId: 'ca-app-pub-2567837825648976~2858014155', // Production App ID
  iosAppId: 'ca-app-pub-3940256099942544~1458002511', // Test App ID (update when you get iOS App ID)

  // Test Ad Unit IDs (replace with your actual Ad Unit IDs when ready)
  testBannerAdUnitId: 'ca-app-pub-3940256099942544/6300978111',
  testInterstitialAdUnitId: 'ca-app-pub-3940256099942544/1033173712',
  testRewardedAdUnitId: 'ca-app-pub-3940256099942544/5224354917',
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
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      // Initialize AdMob
      await mobileAds().initialize();
      this.isInitialized = true;
    } catch (error) {
      if (__DEV__) {
        console.error('[AdMob] Failed to initialize:', error);
      }
      throw new Error('Failed to initialize AdMob');
    }
  }

  /**
   * Get banner ad unit ID
   * Uses test ad unit ID in development, production in production
   */
  getBannerAdUnitId(): string {
    if (__DEV__) {
      return ADMOB_CONFIG.testBannerAdUnitId;
    }
    return PRODUCTION_AD_UNITS.bannerAdUnitId;
  }

  /**
   * Get banner ad unit ID for a specific screen
   * Uses screen-specific ID if available, otherwise falls back to default
   * Uses test ad unit ID in development
   */
  getBannerAdUnitIdForScreen(screenName?: string): string {
    if (__DEV__) {
      return ADMOB_CONFIG.testBannerAdUnitId;
    }
    if (screenName && SCREEN_BANNER_AD_UNITS[screenName]) {
      return SCREEN_BANNER_AD_UNITS[screenName];
    }
    return PRODUCTION_AD_UNITS.bannerAdUnitId;
  }

  /**
   * Get interstitial ad unit ID
   * Uses test ad unit ID in development, production in production
   */
  getInterstitialAdUnitId(): string {
    if (__DEV__) {
      return ADMOB_CONFIG.testInterstitialAdUnitId;
    }
    return PRODUCTION_AD_UNITS.interstitialAdUnitId;
  }

  /**
   * Get rewarded ad unit ID
   */
  getRewardedAdUnitId(): string {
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
