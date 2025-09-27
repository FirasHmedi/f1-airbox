/**
 * Firebase Crashlytics Utilities
 * Production crash reporting and analytics
 */

import crashlytics from '@react-native-firebase/crashlytics';

export const setUserIdentifier = (userId: string) => {
  crashlytics().setUserId(userId);
};

export const setCustomKey = (key: string, value: string | number | boolean) => {
  crashlytics().setAttribute(key, String(value));
};

export const logEvent = (message: string) => {
  crashlytics().log(message);
};

export const recordError = (error: Error) => {
  crashlytics().recordError(error);
};
