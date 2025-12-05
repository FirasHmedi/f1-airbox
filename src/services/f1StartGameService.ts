/**
 * F1 Start Game Service
 * Manages the global best score and user attempts for the F1 Start Reaction Game
 */

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { getUserId } from './userIdService';

// Firebase paths for the start game
const GLOBAL_BEST_PATH = 'games/raceStart/bestStart';
const USERS_PATH = 'games/raceStart/users';
const GAMES_ANALYTICS_PATH = 'games-analytics/raceStart/users';

/**
 * Get the current global best reaction time
 * @returns The best time in milliseconds, or null if no record exists
 */
export const getGlobalBestTime = async (): Promise<number | null> => {
  try {
    console.log('🏁 Fetching global best reaction time from Firebase...');

    const bestTimeRef = ref(database, GLOBAL_BEST_PATH);
    const snapshot = await get(bestTimeRef);

    if (snapshot.exists()) {
      const bestTime = snapshot.val() as number;
      console.log(`✅ Global best reaction time: ${bestTime}ms`);
      return bestTime;
    } else {
      console.log('ℹ️ No global best reaction time found');
      return null;
    }
  } catch (error) {
    console.error('❌ Failed to get global best reaction time:', error);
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
    console.log(`🏁 Attempting to update global best reaction time: ${time}ms`);

    // First, get the current best time
    const currentBest = await getGlobalBestTime();

    // Only update if this time is better than the current best (or if no best exists)
    if (currentBest === null || time < currentBest) {
      const bestTimeRef = ref(database, GLOBAL_BEST_PATH);
      await set(bestTimeRef, time);

      console.log(`🎉 NEW GLOBAL REACTION RECORD! Updated to ${time}ms`);
      return true;
    } else {
      console.log(
        `ℹ️ Time ${time}ms is not better than current best ${currentBest}ms`
      );
      return false;
    }
  } catch (error) {
    console.error('❌ Failed to update global best reaction time:', error);
    return false;
  }
};

/**
 * Save a reaction attempt to the user's history
 * @param time The reaction time in milliseconds
 * @param started Whether the game was actually started (user interacted)
 * @returns True if the attempt was saved successfully
 */
export const saveReactionAttempt = async (
  time: number,
  started: boolean = false
): Promise<boolean> => {
  try {
    console.log(`🏁 Saving reaction attempt: ${time}ms, started: ${started}`);

    const userId = await getUserId();

    // Use new path if started=true, otherwise use old path
    const basePath = started ? GAMES_ANALYTICS_PATH : USERS_PATH;
    const userAttemptsRef = ref(database, `${basePath}/${userId}`);

    // Get existing attempts
    const snapshot = await get(userAttemptsRef);
    let attempts = [];

    if (snapshot.exists()) {
      attempts = snapshot.val() || [];
    }

    // Add new attempt to array
    const newAttempt: any = {
      time: time,
      timestamp: Date.now(),
    };

    // Only include started field if it's true
    if (started) {
      newAttempt.started = true;
    }

    attempts.push(newAttempt);

    // Save updated array
    await set(userAttemptsRef, attempts);

    // Increment total game plays only at end of game (not at start)
    if (!started) {
      incrementTotalGamePlays().catch(() => {
        // Silently handle errors
      });
    }

    console.log(
      `✅ Reaction attempt saved for user ${userId}: ${time}ms (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save reaction attempt:', error);
    return false;
  }
};

/**
 * Get all attempts for the current user
 * @returns Array of attempts or null if failed
 */
export const getUserReactionAttempts = async (): Promise<any[] | null> => {
  try {
    const userId = await getUserId();
    const userAttemptsRef = ref(database, `${USERS_PATH}/${userId}`);
    const snapshot = await get(userAttemptsRef);

    if (snapshot.exists()) {
      const attempts = snapshot.val() || [];
      // Sort by timestamp (newest first)
      return attempts.sort((a: any, b: any) => b.timestamp - a.timestamp);
    }
    return [];
  } catch (error) {
    console.error('❌ Failed to get user reaction attempts:', error);
    return null;
  }
};
