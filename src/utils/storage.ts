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
 * @returns The new total play count
 */
export const incrementTotalGamePlays = async (): Promise<number> => {
  try {
    const currentCount = await getTotalGamePlays();
    const newCount = currentCount + 1;
    await AsyncStorage.setItem(
      STORAGE_KEYS.TOTAL_GAME_PLAYS,
      newCount.toString()
    );
    console.log(`🎮 Total game plays incremented: ${newCount}`);
    return newCount;
  } catch (error) {
    console.error('Failed to increment total game plays:', error);
    return 0;
  }
};

/**
 * Get total game plays count
 * @returns The total number of game plays
 */
export const getTotalGamePlays = async (): Promise<number> => {
  try {
    const count = await AsyncStorage.getItem(STORAGE_KEYS.TOTAL_GAME_PLAYS);
    return count ? parseInt(count, 10) : 0;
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
