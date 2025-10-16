/**
 * F1 Start Game Service
 * Manages the global best score for the F1 Start Reaction Game
 */

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';

// Firebase path for the game (using existing root games structure)
const FIREBASE_PATH = 'games/bestStart';

/**
 * Get the current global best reaction time
 * @returns The best time in milliseconds, or null if no record exists
 */
export const getGlobalBestTime = async (): Promise<number | null> => {
  try {
    console.log('🏁 Fetching global best time from Firebase...');

    const bestTimeRef = ref(database, FIREBASE_PATH);
    const snapshot = await get(bestTimeRef);

    if (snapshot.exists()) {
      const bestTime = snapshot.val() as number;
      console.log(`✅ Global best time: ${bestTime}ms`);
      return bestTime;
    } else {
      console.log('ℹ️ No global best time found');
      return null;
    }
  } catch (error) {
    console.error('❌ Failed to get global best time:', error);
    return null;
  }
};

/**
 * Update the global best reaction time if the new time is better
 * @param time The reaction time in milliseconds
 * @returns True if the global record was updated, false otherwise
 */
export const updateGlobalBestTime = async (time: number): Promise<boolean> => {
  try {
    console.log(`🏁 Attempting to update global best time: ${time}ms`);

    // First, get the current best time
    const currentBest = await getGlobalBestTime();

    // Only update if this time is better than the current best (or if no best exists)
    if (currentBest === null || time < currentBest) {
      const bestTimeRef = ref(database, FIREBASE_PATH);
      await set(bestTimeRef, time);

      console.log(`🎉 NEW GLOBAL RECORD! Updated to ${time}ms`);
      return true;
    } else {
      console.log(
        `ℹ️ Time ${time}ms is not better than current best ${currentBest}ms`
      );
      return false;
    }
  } catch (error) {
    console.error('❌ Failed to update global best time:', error);
    return false;
  }
};
