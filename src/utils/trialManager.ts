import AsyncStorage from '@react-native-async-storage/async-storage';
import { logEvent, recordError } from './crashlytics';

const TRIAL_START_KEY = 'trial_start_date';
const TRIAL_DURATION_DAYS = 3;
const TRIAL_USED_KEY = 'trial_used';
const FIRST_LAUNCH_KEY = 'first_app_launch';

export interface TrialStatus {
  isTrialActive: boolean;
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  isExpired: boolean;
  hasUsedTrial: boolean;
}

/**
 * Check if user has already used their free trial
 */
export const hasUsedTrial = async (): Promise<boolean> => {
  try {
    const trialUsed = await AsyncStorage.getItem(TRIAL_USED_KEY);
    return trialUsed === 'true';
  } catch (error) {
    console.error('Error checking trial usage:', error);
    recordError(
      error instanceof Error ? error : new Error('Failed to check trial usage')
    );
    return false;
  }
};

/**
 * Mark trial as used
 */
export const markTrialAsUsed = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(TRIAL_USED_KEY, 'true');
    logEvent('Trial: Marked as used');
  } catch (error) {
    console.error('Error marking trial as used:', error);
    recordError(
      error instanceof Error ? error : new Error('Failed to mark trial as used')
    );
  }
};

/**
 * Check if this is the first app launch
 */
export const isFirstLaunch = async (): Promise<boolean> => {
  try {
    const firstLaunch = await AsyncStorage.getItem(FIRST_LAUNCH_KEY);
    return firstLaunch === null;
  } catch (error) {
    console.error('Error checking first launch:', error);
    return false;
  }
};

/**
 * Mark app as launched
 */
export const markAppAsLaunched = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(FIRST_LAUNCH_KEY, 'true');
  } catch (error) {
    console.error('Error marking app as launched:', error);
  }
};

/**
 * Start the free trial
 */
export const startTrial = async (): Promise<void> => {
  try {
    const now = new Date();
    await AsyncStorage.setItem(TRIAL_START_KEY, now.toISOString());
    await markTrialAsUsed();
    logEvent('Trial: Started');
  } catch (error) {
    console.error('Error starting trial:', error);
    recordError(
      error instanceof Error ? error : new Error('Failed to start trial')
    );
  }
};

/**
 * Get trial start date
 */
export const getTrialStartDate = async (): Promise<Date | null> => {
  try {
    const startDateString = await AsyncStorage.getItem(TRIAL_START_KEY);
    if (!startDateString) return null;
    return new Date(startDateString);
  } catch (error) {
    console.error('Error getting trial start date:', error);
    recordError(
      error instanceof Error
        ? error
        : new Error('Failed to get trial start date')
    );
    return null;
  }
};

/**
 * Calculate time remaining in trial
 */
export const calculateTimeRemaining = (
  startDate: Date
): {
  days: number;
  hours: number;
  minutes: number;
  totalMinutes: number;
} => {
  const now = new Date();
  const trialEnd = new Date(startDate);
  trialEnd.setDate(trialEnd.getDate() + TRIAL_DURATION_DAYS);

  const diffMs = trialEnd.getTime() - now.getTime();
  const totalMinutes = Math.max(0, Math.floor(diffMs / (1000 * 60)));

  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;

  return { days, hours, minutes, totalMinutes };
};

/**
 * Get current trial status
 */
export const getTrialStatus = async (): Promise<TrialStatus> => {
  try {
    const hasUsed = await hasUsedTrial();
    const startDate = await getTrialStartDate();

    if (!hasUsed || !startDate) {
      return {
        isTrialActive: false,
        daysRemaining: 0,
        hoursRemaining: 0,
        minutesRemaining: 0,
        isExpired: false,
        hasUsedTrial: hasUsed,
      };
    }

    const timeRemaining = calculateTimeRemaining(startDate);
    const isExpired = timeRemaining.totalMinutes <= 0;

    return {
      isTrialActive: !isExpired,
      daysRemaining: timeRemaining.days,
      hoursRemaining: timeRemaining.hours,
      minutesRemaining: timeRemaining.minutes,
      isExpired,
      hasUsedTrial: hasUsed,
    };
  } catch (error) {
    console.error('Error getting trial status:', error);
    recordError(
      error instanceof Error ? error : new Error('Failed to get trial status')
    );
    return {
      isTrialActive: false,
      daysRemaining: 0,
      hoursRemaining: 0,
      minutesRemaining: 0,
      isExpired: false,
      hasUsedTrial: false,
    };
  }
};

/**
 * Check if user can start a trial
 */
export const canStartTrial = async (): Promise<boolean> => {
  const hasUsed = await hasUsedTrial();
  return !hasUsed;
};

/**
 * Format time remaining for display
 */
export const formatTimeRemaining = (status: TrialStatus): string => {
  if (!status.isTrialActive) {
    return status.hasUsedTrial ? 'Trial expired' : 'Trial available';
  }

  if (status.daysRemaining > 0) {
    return `${status.daysRemaining}d ${status.hoursRemaining}h ${status.minutesRemaining}m left`;
  } else if (status.hoursRemaining > 0) {
    return `${status.hoursRemaining}h ${status.minutesRemaining}m left`;
  } else {
    return `${status.minutesRemaining}m left`;
  }
};

/**
 * Clear all trial data (for testing or reset)
 */
export const clearTrialData = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(TRIAL_START_KEY);
    await AsyncStorage.removeItem(TRIAL_USED_KEY);
    await AsyncStorage.removeItem(FIRST_LAUNCH_KEY);
    console.log('All trial data cleared');
  } catch (error) {
    console.error('Failed to clear trial data:', error);
    throw error;
  }
};
