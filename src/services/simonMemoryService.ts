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
    activeColor: '#FF5252',
    normalColor: '#B71C1C',
  },
  blue: {
    color: 'blue',
    emoji: '🔵',
    activeColor: '#448AFF',
    normalColor: '#1565C0',
  },
  green: {
    color: 'green',
    emoji: '🟢',
    activeColor: '#69F0AE',
    normalColor: '#2E7D32',
  },
  yellow: {
    color: 'yellow',
    emoji: '🟡',
    activeColor: '#FFFF00',
    normalColor: '#F57F17',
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

/**
 * Save a Simon Memory attempt to the user's history
 * @param score The final score
 * @param round The round reached
 * @param sequenceLength The length of the sequence reached
 * @returns True if the attempt was saved successfully
 */
export const saveSimonMemoryAttempt = async (
  score: number,
  round: number,
  sequenceLength: number
): Promise<boolean> => {
  try {
    console.log(
      `🧠 Saving Simon Memory attempt: score=${score}, round=${round}, sequenceLength=${sequenceLength}`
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
      sequenceLength: sequenceLength,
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
      `✅ Simon Memory attempt saved for user ${userId}: score=${score}, round=${round} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save Simon Memory attempt:', error);
    return false;
  }
};
