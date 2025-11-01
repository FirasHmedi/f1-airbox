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

class AdMobService {
  private isInitialized = false;
  private isTestMode = __DEV__; // Use test mode in development (still show ads but with test ads)
  private isDisabled = false; // Allow ads in development mode

  /**
   * Initialize AdMob
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('✅ AdMob already initialized');
      return;
    }

    try {
      console.log('🚀 Initializing AdMob...');

      // Initialize AdMob
      await mobileAds().initialize();

      this.isInitialized = true;
      console.log('✅ AdMob initialized successfully');

      // Log current configuration
      console.log('📱 AdMob Configuration:', {
        isTestMode: this.isTestMode,
        androidAppId: ADMOB_CONFIG.androidAppId,
        iosAppId: ADMOB_CONFIG.iosAppId,
        bannerAdUnitId: this.getBannerAdUnitId(),
        interstitialAdUnitId: this.getInterstitialAdUnitId(),
        rewardedAdUnitId: this.getRewardedAdUnitId(),
      });
    } catch (error) {
      console.error('❌ Failed to initialize AdMob:', error);
      throw new Error('Failed to initialize AdMob');
    }
  }

  /**
   * Get banner ad unit ID
   */
  getBannerAdUnitId(): string {
    const adUnitId = this.isTestMode
      ? ADMOB_CONFIG.testBannerAdUnitId
      : PRODUCTION_AD_UNITS.bannerAdUnitId;

    console.log('🎯 Banner Ad Unit ID:', {
      isTestMode: this.isTestMode,
      __DEV__: __DEV__,
      adUnitId: adUnitId,
    });

    return adUnitId;
  }

  /**
   * Get interstitial ad unit ID
   */
  getInterstitialAdUnitId(): string {
    const adUnitId = this.isTestMode
      ? ADMOB_CONFIG.testInterstitialAdUnitId
      : PRODUCTION_AD_UNITS.interstitialAdUnitId;

    console.log('🎯 Interstitial Ad Unit ID:', {
      isTestMode: this.isTestMode,
      __DEV__: __DEV__,
      adUnitId: adUnitId,
    });

    return adUnitId;
  }

  /**
   * Get rewarded ad unit ID
   */
  getRewardedAdUnitId(): string {
    return this.isTestMode
      ? ADMOB_CONFIG.testRewardedAdUnitId
      : PRODUCTION_AD_UNITS.rewardedAdUnitId;
  }

  /**
   * Check if AdMob is initialized
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Check if in test mode
   */
  getIsTestMode(): boolean {
    return this.isTestMode;
  }

  /**
   * Check if ads are disabled
   */
  getIsDisabled(): boolean {
    return this.isDisabled;
  }

  /**
   * Set test mode (for debugging)
   */
  setTestMode(testMode: boolean): void {
    this.isTestMode = testMode;
    console.log('🔧 AdMob test mode set to:', testMode);
  }

  /**
   * Force production mode (for testing production ads in debug)
   */
  forceProductionMode(): void {
    this.isTestMode = false;
    console.log('🚀 AdMob forced to production mode');
  }

  /**
   * Get AdMob configuration
   */
  getConfig() {
    return {
      isInitialized: this.isInitialized,
      isTestMode: this.isTestMode,
      isDisabled: this.isDisabled,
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
