/**
 * Local Storage Utilities
 * Handles persistent storage for user preferences
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { child, get, ref } from 'firebase/database';
import { database } from '../config/firebase';
import {
  getTotalGamePlaysFromContext,
  refreshLevelGlobal,
} from '../contexts/LevelContext';
import { getUserId } from '../services/userIdService';
import userService from '../services/userService';
import { DriverItem, UserSelections } from './types';

const STORAGE_KEYS = {
  USER_SELECTIONS: 'user_selections',
  GO_PRO_MODAL_SHOWN: 'go_pro_modal_shown',
  F1_START_GAME_BEST: 'f1_start_game_best_time',
  APP_LANGUAGE: 'app_language',
  BACKGROUND_MUSIC_ENABLED: 'background_music_enabled',
  GAME_SOUNDS_ENABLED: 'game_sounds_enabled',
  RATE_US_POPUP_SHOWN: 'rate_us_popup_shown',
} as const;

export const saveUserSelections = async (
  selections: UserSelections
): Promise<void> => {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEYS.USER_SELECTIONS,
      JSON.stringify(selections)
    );
  } catch (error) {
    console.error('Failed to save user selections:', error);
  }
};

export const getUserSelections = async (): Promise<UserSelections> => {
  try {
    const selectionsData = await AsyncStorage.getItem(
      STORAGE_KEYS.USER_SELECTIONS
    );
    return selectionsData ? JSON.parse(selectionsData) : {};
  } catch (error) {
    console.error('Failed to get user selections:', error);
    return {};
  }
};

export const clearUserSelections = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.USER_SELECTIONS);
  } catch (error) {
    console.error('Failed to clear user selections:', error);
  }
};

/**
 * Clear all localStorage data (AsyncStorage)
 * WARNING: This will remove all stored data including user preferences, game plays, etc.
 */
export const clearAllLocalStorage = async (): Promise<void> => {
  try {
    await AsyncStorage.clear();
  } catch (error) {
    console.error('Failed to clear all localStorage:', error);
    throw error;
  }
};

export const setGoProModalShown = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.GO_PRO_MODAL_SHOWN, 'true');
  } catch (error) {
    console.error('Failed to save Go Pro modal shown state:', error);
  }
};

export const getGoProModalShown = async (): Promise<boolean> => {
  try {
    const shown = await AsyncStorage.getItem(STORAGE_KEYS.GO_PRO_MODAL_SHOWN);
    return shown === 'true';
  } catch (error) {
    console.error('Failed to get Go Pro modal shown state:', error);
    return false;
  }
};

// Legacy functions for backward compatibility
export const saveSelectedDriver = async (driver: DriverItem): Promise<void> => {
  const selections = await getUserSelections();
  selections.driver1 = driver;
  await saveUserSelections(selections);
};

export const getSelectedDriver = async (): Promise<DriverItem | null> => {
  const selections = await getUserSelections();
  return selections.driver1 || null;
};

/**
 * Increment total game plays count
 * Firebase is the source of truth - only uses Firebase, no local storage
 * @returns The new total play count
 */
export const incrementTotalGamePlays = async (): Promise<number> => {
  try {
    // Get current count from context (fast) or fallback to Firebase
    let currentCount = getTotalGamePlaysFromContext();
    if (currentCount === null) {
      // Context not available, fetch from Firebase
      currentCount = await getTotalGamePlays();
    }

    const newCount = currentCount + 1;

    // Update Firebase (this is the critical operation that must complete)
    // Level is calculated inside updateTotalGamePlays, not passed
    await userService.updateTotalGamePlays(newCount);

    // Update level context immediately without blocking (fire-and-forget)
    // The screens will fetch fresh data when they come into focus
    refreshLevelGlobal(newCount).catch(() => {
      // Silently handle errors - screens will fetch on focus anyway
    });

    return newCount;
  } catch (error) {
    console.error('Failed to increment total game plays:', error);
    throw error;
  }
};

/**
 * Get total game plays count
 * Firebase is the source of truth - only reads from Firebase, no local storage fallback
 * @returns The total number of game plays
 */
export const getTotalGamePlays = async (): Promise<number> => {
  try {
    // Always read from Firebase (source of truth) - no local storage fallback
    // Fetch only the totalGamePlays field, not the entire user snapshot
    const userId = await getUserId();
    const dbRef = ref(database);
    const totalGamePlaysRef = child(dbRef, `users/${userId}/totalGamePlays`);
    const snapshot = await get(totalGamePlaysRef);

    if (snapshot.exists()) {
      const firebaseCount = snapshot.val() as number;

      // Validate that it's a number
      if (typeof firebaseCount === 'number' && !isNaN(firebaseCount)) {
        return firebaseCount;
      }
      return 0;
    }

    return 0;
  } catch (error) {
    console.error('Failed to get total game plays from Firebase:', error);
    // Return 0 if Firebase is unavailable - no local storage fallback
    return 0;
  }
};

/**
 * Reset total game plays count
 * Note: This only clears local storage if it exists, but Firebase is the source of truth
 * To actually reset, update Firebase directly
 */
export const resetTotalGamePlays = async (): Promise<void> => {
  // No-op: Firebase is the source of truth, no local storage to reset
};

/**
 * Save app language preference
 */
export const saveAppLanguage = async (language: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.APP_LANGUAGE, language);
  } catch (error) {
    console.error('Failed to save app language:', error);
  }
};

/**
 * Get saved app language preference
 */
export const getAppLanguage = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(STORAGE_KEYS.APP_LANGUAGE);
  } catch (error) {
    console.error('Failed to get app language:', error);
    return null;
  }
};

/**
 * Save background music enabled preference
 */
export const saveBackgroundMusicEnabled = async (
  enabled: boolean
): Promise<void> => {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEYS.BACKGROUND_MUSIC_ENABLED,
      enabled ? 'true' : 'false'
    );
  } catch (error) {
    console.error('Failed to save background music preference:', error);
  }
};

/**
 * Get background music enabled preference (defaults to true)
 */
export const getBackgroundMusicEnabled = async (): Promise<boolean> => {
  try {
    const enabled = await AsyncStorage.getItem(
      STORAGE_KEYS.BACKGROUND_MUSIC_ENABLED
    );
    // Default to true if not set
    return enabled === null ? true : enabled === 'true';
  } catch (error) {
    console.error('Failed to get background music preference:', error);
    return true; // Default to enabled
  }
};

/**
 * Save game sounds enabled preference
 */
export const saveGameSoundsEnabled = async (
  enabled: boolean
): Promise<void> => {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEYS.GAME_SOUNDS_ENABLED,
      enabled ? 'true' : 'false'
    );
  } catch (error) {
    console.error('Failed to save game sounds preference:', error);
  }
};

/**
 * Get game sounds enabled preference (defaults to true)
 */
export const getGameSoundsEnabled = async (): Promise<boolean> => {
  try {
    const enabled = await AsyncStorage.getItem(
      STORAGE_KEYS.GAME_SOUNDS_ENABLED
    );
    // Default to true if not set
    return enabled === null ? true : enabled === 'true';
  } catch (error) {
    console.error('Failed to get game sounds preference:', error);
    return true; // Default to enabled
  }
};

/**
 * Mark rate us popup as shown
 */
export const setRateUsPopupShown = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.RATE_US_POPUP_SHOWN, 'true');
  } catch (error) {
    console.error('Failed to save rate us popup shown state:', error);
  }
};

/**
 * Check if rate us popup has been shown
 */
export const getRateUsPopupShown = async (): Promise<boolean> => {
  try {
    const shown = await AsyncStorage.getItem(STORAGE_KEYS.RATE_US_POPUP_SHOWN);
    return shown === 'true';
  } catch (error) {
    console.error('Failed to get rate us popup shown state:', error);
    return false;
  }
};
