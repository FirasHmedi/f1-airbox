/**
 * Firebase Analytics Utilities
 * Screen tracking and user behavior analytics
 */

import analytics from '@react-native-firebase/analytics';

// Initialize analytics and ensure it's always enabled
const initializeAnalytics = async () => {
  try {
    await analytics().setAnalyticsCollectionEnabled(true);
    console.log('📊 Analytics: Collection enabled and initialized');
  } catch (error) {
    console.error('❌ Analytics: Failed to initialize:', error);
  }
};

// Auto-initialize analytics when module loads
initializeAnalytics();

// Screen tracking events
export const logScreenView = async (
  screenName: string,
  screenClass?: string
) => {
  try {
    await analytics().logScreenView({
      screen_name: screenName,
      screen_class: screenClass || screenName,
    });
    console.log(`📊 Analytics: Screen view logged - ${screenName}`);
  } catch (error) {
    console.error('❌ Analytics: Failed to log screen view:', error);
  }
};

// Tab switching events
export const logTabSwitch = async (screenName: string, tabName: string) => {
  try {
    await analytics().logEvent('tab_switch', {
      screen_name: screenName,
      tab_name: tabName,
      timestamp: Date.now(),
    });
    console.log(
      `📊 Analytics: Tab switch logged - ${screenName} -> ${tabName}`
    );
  } catch (error) {
    console.error('❌ Analytics: Failed to log tab switch:', error);
  }
};

// Custom events
export const logCustomEvent = async (
  eventName: string,
  parameters?: { [key: string]: any }
) => {
  try {
    await analytics().logEvent(eventName, {
      ...parameters,
      timestamp: Date.now(),
    });
    console.log(`📊 Analytics: Custom event logged - ${eventName}`, parameters);
  } catch (error) {
    console.error('❌ Analytics: Failed to log custom event:', error);
  }
};

// App-specific events
export const logWidgetInteraction = async (
  widgetType: string,
  action: string
) => {
  try {
    await analytics().logEvent('widget_interaction', {
      widget_type: widgetType,
      action: action,
      timestamp: Date.now(),
    });
    console.log(
      `📊 Analytics: Widget interaction logged - ${widgetType}: ${action}`
    );
  } catch (error) {
    console.error('❌ Analytics: Failed to log widget interaction:', error);
  }
};

export const logPremiumAction = async (action: string, success: boolean) => {
  try {
    await analytics().logEvent('premium_action', {
      action: action,
      success: success,
      timestamp: Date.now(),
    });
    console.log(`📊 Analytics: Premium action logged - ${action}: ${success}`);
  } catch (error) {
    console.error('❌ Analytics: Failed to log premium action:', error);
  }
};

export const logAdInteraction = async (adType: string, action: string) => {
  try {
    await analytics().logEvent('ad_interaction', {
      ad_type: adType,
      action: action,
      timestamp: Date.now(),
    });
    console.log(`📊 Analytics: Ad interaction logged - ${adType}: ${action}`);
  } catch (error) {
    console.error('❌ Analytics: Failed to log ad interaction:', error);
  }
};

// User properties
export const setUserProperty = async (name: string, value: string) => {
  try {
    await analytics().setUserProperty(name, value);
    console.log(`📊 Analytics: User property set - ${name}: ${value}`);
  } catch (error) {
    console.error('❌ Analytics: Failed to set user property:', error);
  }
};

// User ID
export const setUserId = async (userId: string) => {
  try {
    await analytics().setUserId(userId);
    console.log(`📊 Analytics: User ID set - ${userId}`);
  } catch (error) {
    console.error('❌ Analytics: Failed to set user ID:', error);
  }
};

// Reset analytics data
export const resetAnalyticsData = async () => {
  try {
    await analytics().resetAnalyticsData();
    console.log('📊 Analytics: Data reset');
  } catch (error) {
    console.error('❌ Analytics: Failed to reset data:', error);
  }
};

// Enable analytics (always enabled)
export const setAnalyticsCollectionEnabled = async (
  enabled: boolean = true
) => {
  try {
    await analytics().setAnalyticsCollectionEnabled(true); // Always force enabled
    console.log('📊 Analytics: Collection enabled (always active)');
  } catch (error) {
    console.error('❌ Analytics: Failed to set collection enabled:', error);
  }
};

// Ensure analytics is always enabled on app startup
export const ensureAnalyticsEnabled = async () => {
  try {
    await analytics().setAnalyticsCollectionEnabled(true);
    console.log('📊 Analytics: Ensured analytics is always enabled');
  } catch (error) {
    console.error('❌ Analytics: Failed to ensure analytics enabled:', error);
  }
};
