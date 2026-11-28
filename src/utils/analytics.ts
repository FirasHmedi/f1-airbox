/**
 * Firebase Analytics Utilities
 * Screen tracking and user behavior analytics
 */

import * as firebaseAnalytics from '@react-native-firebase/analytics';
import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';

// Initialize analytics and ensure it's enabled only in production
const initializeAnalytics = async () => {
  try {
    if (__DEV__) {
      await firebaseAnalytics.setAnalyticsCollectionEnabled(
        firebaseAnalytics.getAnalytics(),
        false
      );
      console.log('📊 Analytics: Collection disabled in development mode');
    } else {
      await firebaseAnalytics.setAnalyticsCollectionEnabled(
        firebaseAnalytics.getAnalytics(),
        true
      );
      console.log('📊 Analytics: Collection enabled and initialized');
    }
  } catch (error) {
    console.error('❌ Analytics: Failed to initialize:', error);
  }
};

// Auto-initialize analytics when module loads
initializeAnalytics();

// Screen tracking events
export const logScreenView = async (
  screenName: string,
  screenClass?: string,
  user?: { id: string; name: string } | null
) => {
  try {
    if (__DEV__) {
      console.log(
        `📊 Analytics: Skipped in dev mode - logScreenView called - ${screenName}`
      );
      return;
    }

    console.log(`📊 Analytics: logScreenView called - ${screenName}`);
    await firebaseAnalytics.logScreenView(firebaseAnalytics.getAnalytics(), {
      screen_name: screenName,
      screen_class: screenClass || screenName,
    });

    // Also log to Firebase Realtime Database if user is provided
    if (user && user.id) {
      await logScreenViewToDatabase(screenName, 'screen_view', user);
    } else {
      console.log('📊 Analytics: No user provided for database logging');
    }
    console.log(
      `✅ Analytics: Screen view logged successfully - ${screenName}`
    );
  } catch (error) {
    console.error('❌ Analytics: Failed to log screen view:', error);
  }
};

// Tab switching events
export const logTabSwitch = async (
  screenName: string,
  tabName: string,
  user?: { id: string; name: string } | null
) => {
  try {
    if (__DEV__) {
      console.log(
        `📊 Analytics: Skipped in dev mode - logTabSwitch called - ${screenName} -> ${tabName}`
      );
      return;
    }

    console.log(
      `📊 Analytics: logTabSwitch called - ${screenName} -> ${tabName}`
    );
    await firebaseAnalytics.logEvent(
      firebaseAnalytics.getAnalytics(),
      'tab_switch',
      {
        screen_name: screenName,
        tab_name: tabName,
        timestamp: Date.now(),
      }
    );

    // Also log to Firebase Realtime Database if user is provided
    if (user && user.id) {
      await logScreenViewToDatabase(
        `${screenName}_${tabName}`,
        'tab_switch',
        user
      );
    } else {
      console.log('📊 Analytics: No user provided for database logging');
    }
    console.log(
      `✅ Analytics: Tab switch logged successfully - ${screenName} -> ${tabName}`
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
    if (__DEV__) {
      console.log(
        `📊 Analytics: Skipped in dev mode - logCustomEvent called - ${eventName}`,
        parameters
      );
      return;
    }

    await firebaseAnalytics.logEvent(
      firebaseAnalytics.getAnalytics(),
      eventName,
      {
        ...parameters,
        timestamp: Date.now(),
      }
    );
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
    if (__DEV__) {
      console.log(
        `📊 Analytics: Skipped in dev mode - logWidgetInteraction called - ${widgetType}: ${action}`
      );
      return;
    }

    await firebaseAnalytics.logEvent(
      firebaseAnalytics.getAnalytics(),
      'widget_interaction',
      {
        widget_type: widgetType,
        action: action,
        timestamp: Date.now(),
      }
    );
    console.log(
      `📊 Analytics: Widget interaction logged - ${widgetType}: ${action}`
    );
  } catch (error) {
    console.error('❌ Analytics: Failed to log widget interaction:', error);
  }
};

// Log widget added to games screen
export const logWidgetAdded = async (
  widgetType: 'driver1' | 'driver2' | 'team',
  widgetName: string,
  user?: { id: string; name: string } | null
) => {
  try {
    if (__DEV__) {
      console.log(
        `📊 Analytics: Skipped in dev mode - logWidgetAdded called - ${widgetType}: ${widgetName}`
      );
      return;
    }

    if (!user) {
      console.log('📊 Analytics: No user provided for widget added logging');
      return;
    }

    // Log to Firebase Analytics
    await firebaseAnalytics.logEvent(
      firebaseAnalytics.getAnalytics(),
      'widget_added',
      {
        widget_type: widgetType,
        widget_name: widgetName,
        timestamp: Date.now(),
      }
    );

    // Log to Firebase Realtime Database
    const uniqueKey = generateUniqueKey();
    const eventRef = ref(database, `analytics/${user.id}/${uniqueKey}`);

    const newEvent: AnalyticsEvent = {
      screenName: `widget_added_${widgetType}_${widgetName}`,
      dateTime: Date.now(),
    };

    await set(eventRef, newEvent);

    console.log(
      `📊 Analytics: Widget added logged - ${widgetType}: ${widgetName}`
    );
  } catch (error) {
    console.error('❌ Analytics: Failed to log widget added:', error);
  }
};

// Widget click tracking for analytics database
export const logWidgetClick = async (
  widgetType: string,
  page: string,
  user?: { id: string; name: string } | null
) => {
  try {
    if (__DEV__) {
      console.log(
        `📊 Analytics: Skipped in dev mode - logWidgetClick called - ${widgetType} on ${page}`
      );
      return;
    }

    if (!user) {
      return;
    }

    // Log to Firebase Analytics
    await firebaseAnalytics.logEvent(
      firebaseAnalytics.getAnalytics(),
      'widget_click',
      {
        widget_type: widgetType,
        page: page,
        timestamp: Date.now(),
      }
    );

    // Log to Firebase Realtime Database with random key
    const uniqueKey = generateUniqueKey();
    const eventRef = ref(database, `analytics/${user.id}/${uniqueKey}`);

    const newEvent: AnalyticsEvent = {
      screenName: `widget_${widgetType}_${page}`,
      dateTime: Date.now(),
    };

    await set(eventRef, newEvent);
  } catch (error) {
    console.error('❌ Analytics: Failed to log widget click:', error);
  }
};

// Game card click tracking for analytics database
export const logGameCardClick = async (
  gameId: string,
  screenName: string,
  user?: { id: string; name: string } | null
) => {
  try {
    if (!user) {
      return;
    }

    // Skip analytics in dev mode
    if (__DEV__) {
      return;
    }

    // Log to Firebase Analytics
    await firebaseAnalytics.logEvent(
      firebaseAnalytics.getAnalytics(),
      'game_card_click',
      {
        game_id: gameId,
        screen_name: screenName,
        timestamp: Date.now(),
      }
    );

    // Log to Firebase Realtime Database with random key
    const uniqueKey = generateUniqueKey();
    const eventRef = ref(database, `analytics/${user.id}/${uniqueKey}`);

    const newEvent: AnalyticsEvent = {
      screenName: `game_card_${gameId}_${screenName}`,
      dateTime: Date.now(),
    };

    await set(eventRef, newEvent);
  } catch (error) {
    console.error('❌ Analytics: Failed to log game card click:', error);
  }
};

export const logPremiumAction = async (action: string, success: boolean) => {
  try {
    if (__DEV__) {
      console.log(
        `📊 Analytics: Skipped in dev mode - logPremiumAction called - ${action}: ${success}`
      );
      return;
    }

    await firebaseAnalytics.logEvent(
      firebaseAnalytics.getAnalytics(),
      'premium_action',
      {
        action: action,
        success: success,
        timestamp: Date.now(),
      }
    );
    console.log(`📊 Analytics: Premium action logged - ${action}: ${success}`);
  } catch (error) {
    console.error('❌ Analytics: Failed to log premium action:', error);
  }
};

export const logAdInteraction = async (adType: string, action: string) => {
  try {
    if (__DEV__) {
      console.log(
        `📊 Analytics: Skipped in dev mode - logAdInteraction called - ${adType}: ${action}`
      );
      return;
    }

    await firebaseAnalytics.logEvent(
      firebaseAnalytics.getAnalytics(),
      'ad_interaction',
      {
        ad_type: adType,
        action: action,
        timestamp: Date.now(),
      }
    );
    console.log(`📊 Analytics: Ad interaction logged - ${adType}: ${action}`);
  } catch (error) {
    console.error('❌ Analytics: Failed to log ad interaction:', error);
  }
};

// User properties
export const setUserProperty = async (name: string, value: string) => {
  try {
    if (__DEV__) {
      console.log(
        `📊 Analytics: Skipped in dev mode - setUserProperty called - ${name}: ${value}`
      );
      return;
    }

    await firebaseAnalytics.setUserProperty(
      firebaseAnalytics.getAnalytics(),
      name,
      value
    );
    console.log(`📊 Analytics: User property set - ${name}: ${value}`);
  } catch (error) {
    console.error('❌ Analytics: Failed to set user property:', error);
  }
};

// User ID
export const setUserId = async (userId: string) => {
  try {
    if (__DEV__) {
      console.log(
        `📊 Analytics: Skipped in dev mode - setUserId called - ${userId}`
      );
      return;
    }

    await firebaseAnalytics.setUserId(firebaseAnalytics.getAnalytics(), userId);
    console.log(`📊 Analytics: User ID set - ${userId}`);
  } catch (error) {
    console.error('❌ Analytics: Failed to set user ID:', error);
  }
};

// Reset analytics data
export const resetAnalyticsData = async () => {
  try {
    if (__DEV__) {
      console.log(
        '📊 Analytics: Skipped in dev mode - resetAnalyticsData called'
      );
      return;
    }

    await firebaseAnalytics.resetAnalyticsData(
      firebaseAnalytics.getAnalytics()
    );
    console.log('📊 Analytics: Data reset');
  } catch (error) {
    console.error('❌ Analytics: Failed to reset data:', error);
  }
};

// Enable analytics (enabled only in production)
export const setAnalyticsCollectionEnabled = async () => {
  try {
    if (__DEV__) {
      await firebaseAnalytics.setAnalyticsCollectionEnabled(
        firebaseAnalytics.getAnalytics(),
        false
      );
      console.log('📊 Analytics: Collection disabled in development mode');
    } else {
      await firebaseAnalytics.setAnalyticsCollectionEnabled(
        firebaseAnalytics.getAnalytics(),
        true
      );
      console.log('📊 Analytics: Collection enabled in production');
    }
  } catch (error) {
    console.error('❌ Analytics: Failed to set collection enabled:', error);
  }
};

// Ensure analytics is enabled only in production on app startup
export const ensureAnalyticsEnabled = async () => {
  try {
    if (__DEV__) {
      await firebaseAnalytics.setAnalyticsCollectionEnabled(
        firebaseAnalytics.getAnalytics(),
        false
      );
      console.log(
        '📊 Analytics: Ensured analytics is disabled in development mode'
      );
    } else {
      await firebaseAnalytics.setAnalyticsCollectionEnabled(
        firebaseAnalytics.getAnalytics(),
        true
      );
      console.log('📊 Analytics: Ensured analytics is enabled in production');
    }
  } catch (error) {
    console.error('❌ Analytics: Failed to ensure analytics enabled:', error);
  }
};

// Firebase Realtime Database Analytics
interface AnalyticsEvent {
  screenName: string;
  dateTime: number;
}

interface UserAnalytics {
  [userId: string]: AnalyticsEvent[];
}

// Generate unique key using React Native compatible random string
const generateUniqueKey = (): string => {
  try {
    return Math.random().toString(36).substring(2, 7);
  } catch (error) {
    console.warn('📊 Analytics: Random generation failed, using timestamp');
    return Date.now().toString(36).substring(2, 7);
  }
};

// Log screen view/tab switch to Firebase Realtime Database
const logScreenViewToDatabase = async (
  screenName: string,
  eventType: 'screen_view' | 'tab_switch',
  user: { id: string; name: string } | null
) => {
  try {
    if (!user || !user.id) {
      console.log('📊 Analytics: Skipping database log - no user');
      return;
    }

    const uniqueKey = generateUniqueKey();
    const eventRef = ref(database, `analytics/${user.id}/${uniqueKey}`);

    const newEvent: AnalyticsEvent = {
      screenName: screenName,
      dateTime: Date.now(),
    };

    await set(eventRef, newEvent);
    console.log(`📊 Analytics: Database log successful - ${screenName}`);
  } catch (error) {
    console.error('❌ Analytics: Failed to log to database:', error);
  }
};

// Get analytics data for a specific user
export const getUserAnalytics = async (userId: string) => {
  try {
    const userAnalyticsRef = ref(database, `analytics/${userId}`);
    const snapshot = await get(userAnalyticsRef);

    if (snapshot.exists()) {
      const eventsData = snapshot.val();
      // Convert object with random keys to array of events
      return Object.values(eventsData) as AnalyticsEvent[];
    }
    return [];
  } catch (error) {
    console.error('❌ Analytics: Failed to get user analytics:', error);
    return [];
  }
};

// Get all analytics data
export const getAllAnalytics = async () => {
  try {
    const analyticsRef = ref(database, 'analytics');
    const snapshot = await get(analyticsRef);

    if (snapshot.exists()) {
      const allData = snapshot.val();
      const result: UserAnalytics = {};

      // Convert each user's events from object with random keys to array
      Object.keys(allData).forEach(userId => {
        const userEvents = allData[userId];
        result[userId] = Object.values(userEvents) as AnalyticsEvent[];
      });

      return result;
    }
    return {};
  } catch (error) {
    console.error('❌ Analytics: Failed to get all analytics:', error);
    return {};
  }
};
