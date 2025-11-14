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
  const size = 50; // Fixed size for all targets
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

/**
 * Save a Tap Precision attempt to the user's history
 * @param score The final score
 * @param round The round reached
 * @returns True if the attempt was saved successfully
 */
export const saveTapPrecisionAttempt = async (
  score: number,
  round: number
): Promise<boolean> => {
  try {
    console.log(
      `🎯 Saving Tap Precision attempt: score=${score}, round=${round}`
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
      `✅ Tap Precision attempt saved for user ${userId}: score=${score}, round=${round} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save Tap Precision attempt:', error);
    return false;
  }
};
