/**
 * Local Storage Utilities
 * Handles persistent storage for user preferences
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { DriverItem, UserSelections } from './types';

const STORAGE_KEYS = {
  USER_SELECTIONS: 'user_selections',
  GO_PRO_MODAL_SHOWN: 'go_pro_modal_shown',
  F1_START_GAME_BEST: 'f1_start_game_best_time',
  TOTAL_GAME_PLAYS: 'total_game_plays',
  APP_LANGUAGE: 'app_language',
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
    console.log('All localStorage data cleared successfully');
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
 * Firebase is the source of truth - updates Firebase first, then syncs to local storage
 * @returns The new total play count
 */
export const incrementTotalGamePlays = async (): Promise<number> => {
  try {
    // Get current count from Firebase (source of truth)
    const currentCount = await getTotalGamePlays();
    const newCount = currentCount + 1;

    // Calculate new level
    const { calculateLevel } = await import('../utils/levelUtils');
    const levelInfo = calculateLevel(newCount);

    // Update Firebase first (source of truth)
    try {
      const userService = (await import('../services/userService')).default;
      await userService.updateLevelAndGamePlays(levelInfo.level, newCount);
      console.log(`🎮 Total game plays incremented in Firebase: ${newCount}`);

      // Sync to local storage after successful Firebase update
      try {
        await AsyncStorage.setItem(
          STORAGE_KEYS.TOTAL_GAME_PLAYS,
          newCount.toString()
        );
      } catch (localError) {
        console.warn(
          'Failed to sync to local storage (non-critical):',
          localError
        );
        // Continue even if local storage sync fails
      }
    } catch (firebaseError) {
      console.error('Failed to update Firebase (critical):', firebaseError);
      // If Firebase fails, try to save locally as fallback
      try {
        await AsyncStorage.setItem(
          STORAGE_KEYS.TOTAL_GAME_PLAYS,
          newCount.toString()
        );
        console.warn('Saved to local storage as fallback');
      } catch (localError) {
        console.error('Failed to save to local storage fallback:', localError);
      }
      throw firebaseError; // Re-throw to indicate failure
    }

    // Refresh level context if available
    try {
      const { refreshLevelGlobal } = await import('../contexts/LevelContext');
      await refreshLevelGlobal();
    } catch (importError) {
      // LevelContext might not be loaded yet, that's okay
    }

    return newCount;
  } catch (error) {
    console.error('Failed to increment total game plays:', error);
    return 0;
  }
};

/**
 * Get total game plays count
 * Firebase is the source of truth - reads from Firebase first, falls back to local storage
 * @returns The total number of game plays
 */
export const getTotalGamePlays = async (): Promise<number> => {
  try {
    // Try to get from Firebase first (source of truth)
    try {
      const userService = (await import('../services/userService')).default;
      const currentUser = userService.getCurrentUser();

      if (currentUser && currentUser.totalGamePlays !== undefined) {
        const firebaseCount = currentUser.totalGamePlays;
        // Sync to local storage for faster future reads
        try {
          await AsyncStorage.setItem(
            STORAGE_KEYS.TOTAL_GAME_PLAYS,
            firebaseCount.toString()
          );
        } catch (syncError) {
          // Non-critical - continue even if sync fails
        }
        return firebaseCount;
      }

      // If user not loaded yet, try to load from Firebase
      if (!currentUser) {
        const { getUserId } = await import('../services/userIdService');
        const { ref, get } = await import('firebase/database');
        const { database } = await import('../config/firebase');

        const userId = await getUserId();
        const userRef = ref(database, `users/${userId}`);
        const snapshot = await get(userRef);

        if (snapshot.exists()) {
          const userData = snapshot.val() as any;
          if (userData.totalGamePlays !== undefined) {
            const firebaseCount = userData.totalGamePlays;
            // Sync to local storage
            try {
              await AsyncStorage.setItem(
                STORAGE_KEYS.TOTAL_GAME_PLAYS,
                firebaseCount.toString()
              );
            } catch (syncError) {
              // Non-critical
            }
            return firebaseCount;
          }
        }
      }
    } catch (firebaseError) {
      console.warn(
        'Failed to get from Firebase, falling back to local storage:',
        firebaseError
      );
      // Fall through to local storage fallback
    }

    // Fallback to local storage if Firebase is unavailable
    try {
      const count = await AsyncStorage.getItem(STORAGE_KEYS.TOTAL_GAME_PLAYS);
      return count ? parseInt(count, 10) : 0;
    } catch (localError) {
      console.error('Failed to get from local storage:', localError);
      return 0;
    }
  } catch (error) {
    console.error('Failed to get total game plays:', error);
    return 0;
  }
};

/**
 * Reset total game plays count
 */
export const resetTotalGamePlays = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.TOTAL_GAME_PLAYS);
  } catch (error) {
    console.error('Failed to reset total game plays:', error);
  }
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
