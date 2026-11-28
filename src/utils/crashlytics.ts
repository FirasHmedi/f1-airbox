/**
 * Firebase Crashlytics Utilities
 * Production crash reporting and analytics
 */

import {
  getCrashlytics,
  log,
  recordError as crashlyticsRecordError,
  setAttribute,
  setUserId,
} from '@react-native-firebase/crashlytics';

export const setUserIdentifier = (userId: string) => {
  setUserId(getCrashlytics(), userId);
};

export const setCustomKey = (key: string, value: string | number | boolean) => {
  setAttribute(getCrashlytics(), key, String(value));
};

export const logEvent = (message: string) => {
  log(getCrashlytics(), message);
};

export const recordError = (error: Error) => {
  crashlyticsRecordError(getCrashlytics(), error);
};
