// Pattern Memory Service - 5x5 grid pattern memory game

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { getUserId } from './userIdService';

export interface PatternCell {
  row: number;
  col: number;
  active: boolean;
}

export const generatePattern = (numActive: number): boolean[][] => {
  // Create 5x5 grid
  const grid: boolean[][] = Array(5)
    .fill(null)
    .map(() => Array(5).fill(false));

  // Randomly activate cells
  const positions: { row: number; col: number }[] = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      positions.push({ row: r, col: c });
    }
  }

  // Shuffle and pick numActive positions
  const shuffled = positions.sort(() => 0.5 - Math.random());
  for (let i = 0; i < numActive && i < shuffled.length; i++) {
    const { row, col } = shuffled[i];
    grid[row][col] = true;
  }

  return grid;
};

export const comparePatterns = (
  userPattern: boolean[][],
  correctPattern: boolean[][]
): boolean => {
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (userPattern[r][c] !== correctPattern[r][c]) {
        return false;
      }
    }
  }
  return true;
};

export const countCorrectCells = (
  userPattern: boolean[][],
  correctPattern: boolean[][]
): number => {
  let correct = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (userPattern[r][c] === correctPattern[r][c]) {
        correct++;
      }
    }
  }
  return correct;
};

const USERS_PATH = 'games/patternMemory/users';
const GLOBAL_BEST_PATH = 'games/patternMemory/bestScore';

/**
 * Get the current global best score
 * @returns The best score, or null if no record exists
 */
export const getGlobalBestScore = async (): Promise<number | null> => {
  try {
    console.log('🧩 Fetching global best score from Firebase...');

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
    console.log(`🧩 Attempting to update global best score: ${score}`);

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
 * Save a Pattern Memory attempt to the user's history
 * @param score The final score
 * @param round The round reached
 * @param numActive The number of active cells reached
 * @param completed Whether the player completed all 25 cells
 * @returns True if the attempt was saved successfully
 */
export const savePatternMemoryAttempt = async (
  score: number,
  round: number,
  numActive: number,
  completed: boolean
): Promise<boolean> => {
  try {
    console.log(
      `🧩 Saving Pattern Memory attempt: score=${score}, round=${round}, numActive=${numActive}, completed=${completed}`
    );

    const userId = await getUserId();
    const userAttemptsRef = ref(database, `${USERS_PATH}/${userId}`);

    // Get existing attempts
    const snapshot = await get(userAttemptsRef);
    let attempts = [];

    if (snapshot.exists()) {
      attempts = snapshot.val() || [];
    }

    // Add new attempt to array
    const newAttempt = {
      score: score,
      round: round,
      numActive: numActive,
      completed: completed,
      timestamp: Date.now(),
    };

    attempts.push(newAttempt);

    // Save updated array
    await set(userAttemptsRef, attempts);

    // Increment total game plays (fire-and-forget to avoid blocking UI)
    incrementTotalGamePlays().catch(() => {
      // Silently handle errors
    });

    console.log(
      `✅ Pattern Memory attempt saved for user ${userId}: score=${score}, round=${round} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save Pattern Memory attempt:', error);
    return false;
  }
};
