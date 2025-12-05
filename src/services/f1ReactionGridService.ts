/**
 * F1 Reaction Grid Service
 * Manages user attempts for the F1 Reaction Grid game
 */

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { getUserId } from './userIdService';

// Firebase path for the reaction grid game
const USERS_PATH = 'games/reactionGrid/users';
const GAMES_ANALYTICS_PATH = 'games-analytics/reactionGrid/users';
const GLOBAL_BEST_PATH = 'games/reactionGrid/globalBest';

/**
 * Save a reaction grid attempt to the user's history
 * @param score The game score
 * @param started Whether the game was actually started (user interacted)
 * @returns True if the attempt was saved successfully
 */
export const saveReactionGridAttempt = async (
  score: number,
  started: boolean = false
): Promise<boolean> => {
  try {
    console.log(
      `⚡ Saving reaction grid attempt: ${score}, started: ${started}`
    );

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
      score: score,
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
      `✅ Reaction grid attempt saved for user ${userId}: ${score} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save reaction grid attempt:', error);
    return false;
  }
};

/**
 * Get all reaction grid attempts for the current user
 * @returns Array of attempts or null if failed
 */
export const getUserReactionGridAttempts = async (): Promise<any[] | null> => {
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
    console.error('❌ Failed to get user reaction grid attempts:', error);
    return null;
  }
};

/**
 * Get the global best score for the reaction grid game
 * @returns The global best score or null if not found
 */
export const getGlobalBestScore = async (): Promise<number | null> => {
  try {
    const globalBestRef = ref(database, GLOBAL_BEST_PATH);
    const snapshot = await get(globalBestRef);

    if (snapshot.exists()) {
      return snapshot.val();
    }
    return null;
  } catch (error) {
    console.error('❌ Failed to get global best score:', error);
    return null;
  }
};

/**
 * Update the global best score if the new score is better
 * @param score The new score to compare
 * @returns True if the global best was updated
 */
export const updateGlobalBestScore = async (
  score: number
): Promise<boolean> => {
  try {
    const globalBestRef = ref(database, GLOBAL_BEST_PATH);
    const snapshot = await get(globalBestRef);

    const currentBest = snapshot.exists() ? snapshot.val() : null;

    // Only update if this score is better than the current global best
    if (currentBest === null || score > currentBest) {
      await set(globalBestRef, score);
      console.log(`✅ New global best score: ${score}`);
      return true;
    }

    return false;
  } catch (error) {
    console.error('❌ Failed to update global best score:', error);
    return false;
  }
};
