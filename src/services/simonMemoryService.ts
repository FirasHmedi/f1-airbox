// Simon Memory Game Service - Classic memory sequence game

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { getUserId } from './userIdService';

export type SimonColor = 'red' | 'blue' | 'green' | 'yellow';

export interface SimonButton {
  color: SimonColor;
  emoji: string;
  activeColor: string;
  normalColor: string;
}

export const SIMON_BUTTONS: { [key in SimonColor]: SimonButton } = {
  red: {
    color: 'red',
    emoji: '🔴',
    activeColor: '#FF4D4D',
    normalColor: '#1a1a1a',
  },
  blue: {
    color: 'blue',
    emoji: '🔵',
    activeColor: '#FF4D4D',
    normalColor: '#1a1a1a',
  },
  green: {
    color: 'green',
    emoji: '🟢',
    activeColor: '#FF4D4D',
    normalColor: '#1a1a1a',
  },
  yellow: {
    color: 'yellow',
    emoji: '🟡',
    activeColor: '#FF4D4D',
    normalColor: '#1a1a1a',
  },
};

export const generateSequence = (length: number): SimonColor[] => {
  const colors: SimonColor[] = ['red', 'blue', 'green', 'yellow'];
  const sequence: SimonColor[] = [];

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * colors.length);
    sequence.push(colors[randomIndex]);
  }

  return sequence;
};

export const checkSequence = (
  userSequence: SimonColor[],
  correctSequence: SimonColor[]
): boolean => {
  if (userSequence.length !== correctSequence.length) return false;
  return userSequence.every((color, index) => color === correctSequence[index]);
};

const USERS_PATH = 'games/simonMemory/users';
const GAMES_ANALYTICS_PATH = 'games-analytics/simonMemory/users';
const GLOBAL_BEST_PATH = 'games/simonMemory/bestScore';

/**
 * Get the current global best score
 * @returns The best score, or null if no record exists
 */
export const getGlobalBestScore = async (): Promise<number | null> => {
  try {
    console.log('🧠 Fetching global best score from Firebase...');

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
    console.log(`🧠 Attempting to update global best score: ${score}`);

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
 * Save a Simon Memory attempt to the user's history
 * @param score The final score
 * @param round The round reached
 * @param sequenceLength The length of the sequence reached
 * @param started Whether the game was actually started (user interacted)
 * @returns True if the attempt was saved successfully
 */
export const saveSimonMemoryAttempt = async (
  score: number,
  round: number,
  sequenceLength: number,
  started: boolean = false
): Promise<boolean> => {
  try {
    console.log(
      `🧠 Saving Simon Memory attempt: score=${score}, round=${round}, sequenceLength=${sequenceLength}, started: ${started}`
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
      sequenceLength: sequenceLength,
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
      `✅ Simon Memory attempt saved for user ${userId}: score=${score}, round=${round} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save Simon Memory attempt:', error);
    return false;
  }
};
