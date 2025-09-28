import { Platform } from 'react-native';

// Interface for Android SharedPreferences operations
interface AndroidSharedPreferences {
  setBoolean(key: string, value: boolean): Promise<void>;
  getBoolean(key: string, defaultValue: boolean): Promise<boolean>;
  setString(key: string, value: string): Promise<void>;
  getString(key: string, defaultValue: string): Promise<string>;
}

// Native module for Android SharedPreferences
const AndroidSharedPreferencesModule =
  Platform.OS === 'android'
    ? require('react-native').NativeModules.AndroidSharedPreferences
    : null;

class AndroidSharedPreferencesService implements AndroidSharedPreferences {
  async setBoolean(key: string, value: boolean): Promise<void> {
    if (Platform.OS !== 'android' || !AndroidSharedPreferencesModule) {
      console.warn('AndroidSharedPreferences not available on this platform');
      return;
    }

    try {
      await AndroidSharedPreferencesModule.setBoolean(key, value);
    } catch (error) {
      console.error(
        'Failed to set boolean in Android SharedPreferences:',
        error
      );
    }
  }

  async getBoolean(key: string, defaultValue: boolean): Promise<boolean> {
    if (Platform.OS !== 'android' || !AndroidSharedPreferencesModule) {
      return defaultValue;
    }

    try {
      return await AndroidSharedPreferencesModule.getBoolean(key, defaultValue);
    } catch (error) {
      console.error(
        'Failed to get boolean from Android SharedPreferences:',
        error
      );
      return defaultValue;
    }
  }

  async setString(key: string, value: string): Promise<void> {
    if (Platform.OS !== 'android' || !AndroidSharedPreferencesModule) {
      console.warn('AndroidSharedPreferences not available on this platform');
      return;
    }

    try {
      await AndroidSharedPreferencesModule.setString(key, value);
    } catch (error) {
      console.error(
        'Failed to set string in Android SharedPreferences:',
        error
      );
    }
  }

  async getString(key: string, defaultValue: string): Promise<string> {
    if (Platform.OS !== 'android' || !AndroidSharedPreferencesModule) {
      return defaultValue;
    }

    try {
      return await AndroidSharedPreferencesModule.getString(key, defaultValue);
    } catch (error) {
      console.error(
        'Failed to get string from Android SharedPreferences:',
        error
      );
      return defaultValue;
    }
  }
}

// Export singleton instance
export const androidSharedPreferences = new AndroidSharedPreferencesService();

// Helper functions for subscription status
export const syncSubscriptionStatus = async (
  isProUser: boolean
): Promise<void> => {
  try {
    await androidSharedPreferences.setBoolean('isProUser', isProUser);
    // Set a timestamp to force widget updates
    await androidSharedPreferences.setString(
      'subscription_last_updated',
      Date.now().toString()
    );
    // Set a special flag that widgets check on every update
    await androidSharedPreferences.setString(
      'widget_subscription_changed',
      Date.now().toString()
    );
    console.log(
      `Subscription status synced to Android: ${isProUser ? 'Pro' : 'Free'}`
    );
  } catch (error) {
    console.error('Failed to sync subscription status to Android:', error);
  }
};

export const getSubscriptionStatus = async (): Promise<boolean> => {
  try {
    return await androidSharedPreferences.getBoolean('isProUser', false);
  } catch (error) {
    console.error('Failed to get subscription status from Android:', error);
    return false;
  }
};
