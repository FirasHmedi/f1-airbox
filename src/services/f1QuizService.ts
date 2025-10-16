/**
 * F1 Quiz Service
 * Manages the global best score for the F1 Quiz Challenge
 */

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';

// Firebase path for the quiz game (using existing root games structure)
const FIREBASE_PATH = 'games/bestQuiz';

/**
 * Get the current global best quiz score
 * @returns The best score, or null if no record exists
 */
export const getGlobalBestScore = async (): Promise<number | null> => {
  try {
    console.log('🧠 Fetching global best quiz score from Firebase...');

    const bestScoreRef = ref(database, FIREBASE_PATH);
    const snapshot = await get(bestScoreRef);

    if (snapshot.exists()) {
      const bestScore = snapshot.val() as number;
      console.log(`✅ Global best quiz score: ${bestScore}`);
      return bestScore;
    } else {
      console.log('ℹ️ No global best quiz score found');
      return null;
    }
  } catch (error) {
    console.error('❌ Failed to get global best quiz score:', error);
    return null;
  }
};

/**
 * Update the global best quiz score if the new score is better
 * @param score The quiz score
 * @returns True if the global record was updated, false otherwise
 */
export const updateGlobalBestScore = async (
  score: number
): Promise<boolean> => {
  try {
    console.log(`🧠 Attempting to update global best quiz score: ${score}`);

    // First, get the current best score
    const currentBest = await getGlobalBestScore();

    // Only update if this score is better than the current best (or if no best exists)
    if (currentBest === null || score > currentBest) {
      const bestScoreRef = ref(database, FIREBASE_PATH);
      await set(bestScoreRef, score);

      console.log(`🎉 NEW GLOBAL QUIZ RECORD! Updated to ${score}`);
      return true;
    } else {
      console.log(
        `ℹ️ Score ${score} is not better than current best ${currentBest}`
      );
      return false;
    }
  } catch (error) {
    console.error('❌ Failed to update global best quiz score:', error);
    return false;
  }
};
