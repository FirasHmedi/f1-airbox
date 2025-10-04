import { Platform } from 'react-native';
import {
  androidSharedPreferences,
  getSubscriptionStatus,
  syncSubscriptionStatus,
} from './androidSharedPreferences';
import { recordError } from './crashlytics';

/**
 * Dedicated utility function to update widgets when subscription status changes
 * This function ensures proper synchronization between React Native and Android widgets
 *
 * @param isProUser - The new subscription status (true for Pro, false for Free)
 * @param context - Optional context for logging (e.g., 'purchase', 'restore', 'clear')
 */
export const updateWidgetsOnSubscriptionChange = async (
  isProUser: boolean,
  context: string = 'subscription_change'
): Promise<void> => {
  if (Platform.OS !== 'android') {
    console.log('📱 Widget updates only supported on Android');
    return;
  }

  try {
    console.log(
      `🔄 [${context}] Updating widgets for subscription change: ${
        isProUser ? 'Pro' : 'Free'
      }`
    );

    // Step 1: Update subscription status in SharedPreferences
    await syncSubscriptionStatus(isProUser);
    console.log(
      `✅ [${context}] Subscription status synced to SharedPreferences`
    );

    // Immediate widget update right after SharedPreferences update (like deactivation)
    const { NativeModules } = require('react-native');
    const { AndroidWidgetUpdater } = NativeModules;
    if (AndroidWidgetUpdater) {
      try {
        await AndroidWidgetUpdater.forceUpdateWidgetsOnSubscriptionChange();
        console.log(
          `✅ [${context}] Immediate widget update after SharedPreferences completed`
        );
      } catch (error) {
        console.warn(
          `❌ [${context}] Immediate widget update after SharedPreferences failed:`,
          error
        );
      }
    }

    // Step 2: Add a delay to ensure SharedPreferences are fully committed
    await new Promise<void>(resolve => setTimeout(resolve, 1000));
    console.log(`⏱️ [${context}] Waiting for SharedPreferences to commit...`);

    // Additional immediate update attempt (like deactivation does)
    if (AndroidWidgetUpdater) {
      try {
        await AndroidWidgetUpdater.forceUpdateWidgetsOnSubscriptionChange();
        console.log(`✅ [${context}] Immediate subscription update completed`);
      } catch (error) {
        console.warn(
          `❌ [${context}] Immediate subscription update failed:`,
          error
        );
      }
    }

    // Step 3: Verify the subscription status was properly synced
    const syncedStatus = await getSubscriptionStatus();
    console.log(
      `🔍 [${context}] Verification: Synced subscription status = ${syncedStatus}`
    );

    if (syncedStatus !== isProUser) {
      console.warn(
        `⚠️ [${context}] Subscription status verification failed, retrying...`
      );
      // Retry once more
      await syncSubscriptionStatus(isProUser);
      await new Promise<void>(resolve => setTimeout(resolve, 500));

      // Verify again
      const retryStatus = await getSubscriptionStatus();
      if (retryStatus !== isProUser) {
        console.error(
          `💥 [${context}] Failed to sync subscription status after retry`
        );
        throw new Error(
          'Failed to sync subscription status to SharedPreferences'
        );
      }
    }

    // Step 4: Set update flags for widgets to detect subscription changes
    const timestamp = Date.now().toString();
    await Promise.all([
      androidSharedPreferences.setString('immediate_widget_update', timestamp),
      androidSharedPreferences.setString(
        'widget_subscription_changed',
        timestamp
      ),
      androidSharedPreferences.setString('widget_force_refresh', timestamp),
      androidSharedPreferences.setString(
        'subscription_last_updated',
        timestamp
      ),
    ]);
    console.log(`🏷️ [${context}] Widget update flags set`);

    // Step 5: Trigger widget updates using multiple methods

    if (AndroidWidgetUpdater) {
      // Method 1: Subscription-specific update
      try {
        await AndroidWidgetUpdater.forceUpdateWidgetsOnSubscriptionChange();
        console.log(`✅ [${context}] Subscription change update completed`);
      } catch (error) {
        console.warn(
          `❌ [${context}] Subscription change update failed:`,
          error
        );
      }

      // Method 2: Force update all widgets
      try {
        await AndroidWidgetUpdater.forceUpdateAllWidgets();
        console.log(`✅ [${context}] Force update all widgets completed`);
      } catch (error) {
        console.warn(`❌ [${context}] Force update all widgets failed:`, error);
      }

      // Method 3: Send broadcast
      try {
        await AndroidWidgetUpdater.sendWidgetUpdateBroadcast();
        console.log(`✅ [${context}] Widget update broadcast sent`);
      } catch (error) {
        console.warn(`❌ [${context}] Widget update broadcast failed:`, error);
      }
    } else {
      console.warn(`⚠️ [${context}] AndroidWidgetUpdater module not available`);
    }

    // Method 4: Alternative approach
    try {
      const { forceUpdateWidgetsAlternative } = await import('./widgetUpdater');
      forceUpdateWidgetsAlternative();
      console.log(`✅ [${context}] Alternative widget update triggered`);
    } catch (error) {
      console.warn(`❌ [${context}] Alternative widget update failed:`, error);
    }

    // Method 5: Immediate aggressive update (copying deactivation success pattern)
    if (AndroidWidgetUpdater) {
      try {
        await Promise.all([
          AndroidWidgetUpdater.forceUpdateWidgetsOnSubscriptionChange(),
          AndroidWidgetUpdater.forceUpdateAllWidgets(),
          AndroidWidgetUpdater.sendWidgetUpdateBroadcast(),
        ]);
        console.log(`✅ [${context}] Aggressive immediate update completed`);
      } catch (error) {
        console.warn(
          `❌ [${context}] Aggressive immediate update failed:`,
          error
        );
      }
    }

    // Step 6: Schedule additional updates to ensure all widgets are updated
    const scheduleDelayedUpdate = (delay: number, description: string) => {
      setTimeout(async () => {
        try {
          if (AndroidWidgetUpdater) {
            await AndroidWidgetUpdater.forceUpdateWidgetsOnSubscriptionChange();
            console.log(`✅ [${context}] ${description} completed`);
          }
        } catch (error) {
          console.warn(`❌ [${context}] ${description} failed:`, error);
        }
      }, delay);
    };

    // Schedule multiple delayed updates
    scheduleDelayedUpdate(500, 'First delayed widget update');
    scheduleDelayedUpdate(1500, 'Second delayed widget update');
    scheduleDelayedUpdate(2500, 'Final delayed widget update');

    // Additional immediate updates (copying deactivation pattern)
    setTimeout(async () => {
      try {
        if (AndroidWidgetUpdater) {
          await AndroidWidgetUpdater.forceUpdateAllWidgets();
          console.log(`✅ [${context}] Additional immediate update completed`);
        }
      } catch (error) {
        console.warn(
          `❌ [${context}] Additional immediate update failed:`,
          error
        );
      }
    }, 100);

    setTimeout(async () => {
      try {
        if (AndroidWidgetUpdater) {
          await AndroidWidgetUpdater.sendWidgetUpdateBroadcast();
          console.log(`✅ [${context}] Additional broadcast update completed`);
        }
      } catch (error) {
        console.warn(
          `❌ [${context}] Additional broadcast update failed:`,
          error
        );
      }
    }, 200);

    console.log(
      `🎉 [${context}] Widget subscription update process completed for ${
        isProUser ? 'Pro' : 'Free'
      } user`
    );
  } catch (error) {
    console.error(
      `💥 [${context}] Failed to update widgets on subscription change:`,
      error
    );
    recordError(error instanceof Error ? error : new Error(String(error)));
    throw error; // Re-throw so calling code can handle the error
  }
};

/**
 * Simple wrapper function for updating widgets when Pro subscription is activated
 */
export const updateWidgetsForProActivation = async (): Promise<void> => {
  return updateWidgetsOnSubscriptionChange(true, 'pro_activation');
};

/**
 * Simple wrapper function for updating widgets when Pro subscription is deactivated
 */
export const updateWidgetsForProDeactivation = async (): Promise<void> => {
  return updateWidgetsOnSubscriptionChange(false, 'pro_deactivation');
};

/**
 * Function to force update all widgets regardless of subscription status
 * Useful for manual refresh or debugging
 */
export const forceUpdateAllWidgets = async (): Promise<void> => {
  if (Platform.OS !== 'android') {
    console.log('📱 Widget updates only supported on Android');
    return;
  }

  try {
    console.log('🔄 Force updating all widgets...');

    const { NativeModules } = require('react-native');
    const { AndroidWidgetUpdater } = NativeModules;

    if (AndroidWidgetUpdater) {
      await Promise.all([
        AndroidWidgetUpdater.forceUpdateAllWidgets(),
        AndroidWidgetUpdater.sendWidgetUpdateBroadcast(),
        AndroidWidgetUpdater.forceUpdateWidgetsOnSubscriptionChange(),
      ]);
      console.log('✅ Force update completed');
    } else {
      console.warn('⚠️ AndroidWidgetUpdater module not available');
    }
  } catch (error) {
    console.error('💥 Failed to force update widgets:', error);
    recordError(error instanceof Error ? error : new Error(String(error)));
  }
};

/**
 * Debug function to check current subscription status
 * Useful for troubleshooting widget issues
 */
export const debugSubscriptionStatus = async (): Promise<void> => {
  if (Platform.OS !== 'android') {
    console.log('📱 Subscription debugging only supported on Android');
    return;
  }

  try {
    console.log('🔍 Debugging subscription status...');

    // Check current status
    const currentStatus = await getSubscriptionStatus();
    console.log(
      `📊 Current subscription status: ${currentStatus ? 'Pro' : 'Free'}`
    );

    // Check SharedPreferences directly
    const prefs = await androidSharedPreferences.getBoolean('isProUser', false);
    console.log(`📊 SharedPreferences isProUser: ${prefs}`);

    // Check other flags
    const subscriptionChanged = await androidSharedPreferences.getString(
      'widget_subscription_changed',
      ''
    );
    const forceRefresh = await androidSharedPreferences.getString(
      'widget_force_refresh',
      ''
    );
    const immediateUpdate = await androidSharedPreferences.getString(
      'immediate_widget_update',
      ''
    );

    console.log(`📊 Widget flags:`);
    console.log(`   - subscription_changed: ${subscriptionChanged}`);
    console.log(`   - force_refresh: ${forceRefresh}`);
    console.log(`   - immediate_update: ${immediateUpdate}`);

    // Force update widgets to see current state
    await forceUpdateAllWidgets();
  } catch (error) {
    console.error('💥 Failed to debug subscription status:', error);
    recordError(error instanceof Error ? error : new Error(String(error)));
  }
};
