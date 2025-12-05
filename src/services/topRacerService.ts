/**
 * Top Racer Service
 * Manages the global best score and user attempts for the Top Racer Game
 */

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { getUserId } from './userIdService';

// Firebase paths for the top racer game
const GLOBAL_BEST_PATH = 'games/topRacer/bestScore';
const USERS_PATH = 'games/topRacer/users';
const GAMES_ANALYTICS_PATH = 'games-analytics/topRacer/users';

/**
 * Get the current global best score
 * @returns The best score, or null if no record exists
 */
export const getGlobalBestScore = async (): Promise<number | null> => {
  try {
    console.log('🏎️ Fetching global best score from Firebase...');

    const bestScoreRef = ref(database, GLOBAL_BEST_PATH);
    const snapshot = await get(bestScoreRef);

    if (snapshot.exists()) {
      const bestScore = snapshot.val() as number;
      console.log(`✅ Global best score: ${bestScore}`);
      return bestScore;
    } else {
      console.log('ℹ️ No global best score found');
      return null;
    }
  } catch (error) {
    console.error('❌ Failed to get global best score:', error);
    return null;
  }
};

/**
 * Update the global best score if the new score is better
 * @param score The score to check
 * @returns True if the global record was updated, false otherwise
 */
export const updateGlobalBestScore = async (
  score: number
): Promise<boolean> => {
  try {
    console.log(`🏎️ Attempting to update global best score: ${score}`);

    // First, get the current best score
    const currentBest = await getGlobalBestScore();

    // Only update if this score is better than the current best (or if no best exists)
    if (currentBest === null || score > currentBest) {
      const bestScoreRef = ref(database, GLOBAL_BEST_PATH);
      await set(bestScoreRef, score);

      console.log(`🎉 NEW GLOBAL RECORD! Updated to ${score}`);
      return true;
    } else {
      console.log(
        `ℹ️ Score ${score} is not better than current best ${currentBest}`
      );
      return false;
    }
  } catch (error) {
    console.error('❌ Failed to update global best score:', error);
    return false;
  }
};

/**
 * Save a race score to the user's history
 * @param score The final score
 * @param started Whether the game was actually started (user interacted)
 * @returns True if the score was saved successfully
 */
export const saveRaceScore = async (
  score: number,
  started: boolean = false
): Promise<boolean> => {
  try {
    console.log(`🏎️ Saving race score: ${score}, started: ${started}`);

    const userId = await getUserId();

    // Use new path if started=true, otherwise use old path
    const basePath = started ? GAMES_ANALYTICS_PATH : USERS_PATH;
    const userScoresRef = ref(database, `${basePath}/${userId}`);

    // Get existing scores
    const snapshot = await get(userScoresRef);
    let scores = [];

    if (snapshot.exists()) {
      scores = snapshot.val() || [];
    }

    // Add new score to array
    const newScore: any = {
      score: score,
      timestamp: Date.now(),
    };

    // Only include started field if it's true
    if (started) {
      newScore.started = true;
    }

    scores.push(newScore);

    // Keep only last 50 scores to avoid database bloat
    if (scores.length > 50) {
      scores = scores.slice(-50);
    }

    // Save updated array
    await set(userScoresRef, scores);

    // Increment total game plays only at end of game (not at start)
    if (!started) {
      incrementTotalGamePlays().catch(() => {
        // Silently handle errors
      });
    }

    console.log(
      `✅ Race score saved for user ${userId}: ${score} (attempt #${scores.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save race score:', error);
    return false;
  }
};

/**
 * Get all race scores for the current user
 * @returns Array of scores or null if failed
 */
export const getUserRaceScores = async (): Promise<any[] | null> => {
  try {
    const userId = await getUserId();
    const userScoresRef = ref(database, `${USERS_PATH}/${userId}`);
    const snapshot = await get(userScoresRef);

    if (snapshot.exists()) {
      const scores = snapshot.val() || [];
      // Sort by score (highest first)
      return scores.sort((a: any, b: any) => b.score - a.score);
    }
    return [];
  } catch (error) {
    console.error('❌ Failed to get user race scores:', error);
    return null;
  }
};
