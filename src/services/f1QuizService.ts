/**
 * F1 Quiz Service
 * Manages user attempts for the F1 Quiz Challenge
 */

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { getUserId } from './userIdService';

// Firebase path for the quiz game
const USERS_PATH = 'games/quiz/users';
const GAMES_ANALYTICS_PATH = 'games-analytics/quiz/users';

/**
 * Save a quiz attempt to the user's history
 * @param score The quiz score (X/10)
 * @param totalQuestions The total number of questions (always 10)
 * @param started Whether the game was actually started (user interacted)
 * @returns True if the attempt was saved successfully
 */
export const saveQuizAttempt = async (
  score: number,
  totalQuestions: number = 10,
  started: boolean = false
): Promise<boolean> => {
  try {
    console.log(
      `🧠 Saving quiz attempt: ${score}/${totalQuestions}, started: ${started}`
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
      `✅ Quiz attempt saved for user ${userId}: ${score}/${totalQuestions} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save quiz attempt:', error);
    return false;
  }
};

/**
 * Get all quiz attempts for the current user
 * @returns Array of attempts or null if failed
 */
export const getUserQuizAttempts = async (): Promise<any[] | null> => {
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
    console.error('❌ Failed to get user quiz attempts:', error);
    return null;
  }
};
