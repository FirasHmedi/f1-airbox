// Tap Precision Test Service - Tap targets before they disappear

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { getUserId } from './userIdService';

export interface Target {
  id: number;
  x: number; // Position X (percentage)
  y: number; // Position Y (percentage)
  size: number; // Size in pixels
  lifetime: number; // How long it stays (ms)
}

export const generateTargets = (
  numTargets: number,
  screenWidth: number,
  screenHeight: number
): Target[] => {
  const targets: Target[] = [];
  const size = 40; // Fixed size for all targets
  const lifetime = 3000; // 3 seconds
  const margin = 30;

  // Generate non-overlapping targets
  const usedPositions: { x: number; y: number }[] = [];

  for (let i = 0; i < numTargets; i++) {
    let attempts = 0;
    let x, y;
    let tooClose;

    do {
      x = margin + Math.random() * (screenWidth - 2 * margin - size);
      y = margin + Math.random() * (screenHeight - 2 * margin - size);

      // Check if too close to existing targets
      tooClose = usedPositions.some(pos => {
        const dx = Math.abs(pos.x - x);
        const dy = Math.abs(pos.y - y);
        return dx < size + 20 && dy < size + 20; // 20px minimum spacing
      });

      attempts++;
    } while (tooClose && attempts < 50);

    usedPositions.push({ x, y });

    targets.push({
      id: Date.now() + i,
      x: (x / screenWidth) * 100,
      y: (y / screenHeight) * 100,
      size,
      lifetime,
    });
  }

  return targets;
};

export const calculateScore = (
  round: number,
  timeLeft: number,
  targetLifetime: number
): number => {
  // Base score increases with round
  const baseScore = 100 + round * 10;

  // Bonus for quick tap (up to 50% bonus)
  const speedBonus = Math.floor((timeLeft / targetLifetime) * 50);

  return baseScore + speedBonus;
};

const USERS_PATH = 'games/tapPrecision/users';
const GAMES_ANALYTICS_PATH = 'games-analytics/tapPrecision/users';
const GLOBAL_BEST_PATH = 'games/tapPrecision/bestScore';

/**
 * Get the current global best score
 * @returns The best score, or null if no record exists
 */
export const getGlobalBestScore = async (): Promise<number | null> => {
  try {
    console.log('🎯 Fetching global best score from Firebase...');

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
    console.log(`🎯 Attempting to update global best score: ${score}`);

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
 * Save a Tap Precision attempt to the user's history
 * @param score The final score
 * @param round The round reached
 * @param started Whether the game was actually started (user interacted)
 * @returns True if the attempt was saved successfully
 */
export const saveTapPrecisionAttempt = async (
  score: number,
  round: number,
  started: boolean = false
): Promise<boolean> => {
  try {
    console.log(
      `🎯 Saving Tap Precision attempt: score=${score}, round=${round}, started: ${started}`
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
      round: round,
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
      `✅ Tap Precision attempt saved for user ${userId}: score=${score}, round=${round} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save Tap Precision attempt:', error);
    return false;
  }
};
