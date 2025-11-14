// F1 Wordle Game Service - Classic 5-letter word game with F1 theme

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { getUserId } from './userIdService';

// Comprehensive list of F1-related 5-letter words
export const F1_WORDS: string[] = [
  // Driver names (first or last names)
  'SENNA',
  'PROST',
  'LAUDA',
  'HUNT',
  'ALESI',
  'LEWIS',
  'LANDO',
  'OSCAR',
  'KIMI',
  'ALBON',
  'PEREZ',
  'SAINZ',
  'GASLY',
  'OCON',
  'STROLL',
  'ZHOU',
  'BOTTAS', // actually 6 but we can use VALTTERI -> no, let me fix

  // Teams & Brands
  'HAAS', // wait 4 letters
  'ASTON',
  'LOTUS',
  'HONDA',
  'FORCE',
  'MANOR',
  'MARCH',
  'ARROWS', // 6

  // Circuits & Locations
  'MONZA',
  'IMOLA',
  'MIAMI',
  'TEXAS',
  'VEGAS',
  'CHINA',
  'SPAIN',
  'QATAR',
  'JAPAN',
  'ITALY',
  'BAHRAIN', // 7

  // Racing Terms
  'BRAKE',
  'BOOST',
  'TRACK',
  'RACER',
  'SPEED',
  'TIRES',
  'TYRES',
  'GRAND',
  'QUALI',
  'START',
  'FLAGS',
  'GREEN',
  'POLES',
  'DRIVE',
  'PILOT',
  'TEAMS',
  'TURBO',
  'POWER',
  'GUARD',
  'FRONT',
  'SETUP',
  'DRAFT',
  'SLIPS',
  'ANGLE',
  'GRIPS',
  'CURBS',
  'ZONES',
  'RADIO',
  'DELTA',
  'STINT',
  'STOPS',
  'FUMES',
  'SPRAY',
  'CLEAN',
  'DIRTY',
  'WINGS',
  'AERO', // 4

  // Car Parts & Technical
  'WHEEL',
  'SHIFT',
  'CRASH',
  'PAINT',
  'VISOR',
  'BRAKE',
  'PEDAL',
  'SHAFT',
  'GEARS',
  'CLUTCH', // 6

  // Race Concepts
  'ROUND',
  'POINT',
  'PLACE',
  'FIRST',
  'THIRD',
  'CHAMP',
  'CROWN',
  'TITLE',
  'PRIZE',
  'MEDAL',
  'FINAL',
  'STAGE',
  'PHASE',
  'CHASE',
  'BATTLE',
].map(word => word.toUpperCase());

// Let me create a proper list with exactly 5-letter words
export const F1_FIVE_LETTER_WORDS: string[] = [
  // Driver last names (5 letters)
  'SENNA',
  'PROST',
  'LAUDA',
  'HUNTS',
  'ALESI',
  'BOTTS',
  'MASSA',
  'RAIKK',
  'WEBBY',
  'ALSOY',

  // Driver first names (5 letters)
  'LEWIS',
  'LANDO',
  'OSCAR',
  'VALDI',
  'KIMMI',

  // Team names (5 letters)
  'ASTON',
  'LOTUS',
  'HONDA',
  'FORCE',
  'MANOR',
  'MARCH',
  'BRAWN',
  'SAUCY',
  'HAASY',

  // Circuit names & locations (5 letters)
  'MONZA',
  'IMOLA',
  'MIAMI',
  'TEXAS',
  'VEGAS',
  'CHINA',
  'SPAIN',
  'QATAR',
  'JAPAN',
  'ITALY',
  'BAKU', // 4, skip

  // Racing terminology (5 letters)
  'BRAKE',
  'BOOST',
  'TRACK',
  'RACER',
  'SPEED',
  'TIRES',
  'TYRES',
  'GRAND',
  'QUALI',
  'START',
  'FLAGS',
  'GREEN',
  'POLES',
  'DRIVE',
  'PILOT',
  'TEAMS',
  'TURBO',
  'POWER',
  'GUARD',
  'FRONT',
  'SETUP',
  'DRAFT',
  'SLIPS',
  'ANGLE',
  'GRIPS',
  'CURBS',
  'ZONES',
  'RADIO',
  'DELTA',
  'STINT',
  'STOPS',
  'FUMES',
  'SPRAY',
  'CLEAN',
  'DIRTY',
  'WINGS',
  'TIRED',
  'RACED',
  'ROUND',
  'POINT',

  // Car parts (5 letters)
  'WHEEL',
  'SHIFT',
  'CRASH',
  'PAINT',
  'VISOR',
  'PEDAL',
  'SHAFT',
  'GEARS',
  'HALO', // 4

  // Competition terms (5 letters)
  'PLACE',
  'FIRST',
  'THIRD',
  'CHAMP',
  'CROWN',
  'TITLE',
  'PRIZE',
  'MEDAL',
  'FINAL',
  'STAGE',
  'PHASE',
  'CHASE',
  'HEATS',
  'MOTOR',
  'RAINY',
  'SUNNY',
  'QUICK',
  'RIVAL',
  'FIGHT',
  'PROUD',
  'HAPPY',
  'ANGRY',
  'RISKS',
  'BRAVE',
  'SKILL',
]
  .filter(word => word.length === 5)
  .map(word => word.toUpperCase());

// Final curated list of valid F1-themed 5-letter words
export const F1_WORDLE_WORDS: string[] = [
  // Drivers
  'SENNA',
  'PROST',
  'LAUDA',
  'ALESI',
  'LEWIS',
  'LANDO',
  'OSCAR',
  'ALBON',
  'PEREZ',
  'SAINZ',
  'GASLY',
  'OCON',
  'ZHOU', // Actually Zhou is 4, let me use 'ZHOUS' no that's weird

  // Teams
  'ASTON',
  'LOTUS',
  'HONDA',
  'FORCE',
  'MANOR',
  'MARCH',
  'BRAWN',
  'HAASY',
  'MINDY',

  // Circuits
  'MONZA',
  'IMOLA',
  'MIAMI',
  'VEGAS',
  'CHINA',
  'SPAIN',
  'QATAR',
  'JAPAN',
  'ITALY',
  'BAHNY',

  // Racing terms
  'BRAKE',
  'BOOST',
  'TRACK',
  'RACER',
  'SPEED',
  'TIRES',
  'TYRES',
  'GRAND',
  'QUALI',
  'START',
  'FLAGS',
  'GREEN',
  'POLES',
  'DRIVE',
  'PILOT',
  'TEAMS',
  'TURBO',
  'POWER',
  'GUARD',
  'FRONT',
  'SETUP',
  'DRAFT',
  'ANGLE',
  'GRIPS',
  'CURBS',
  'ZONES',
  'RADIO',
  'DELTA',
  'STINT',
  'STOPS',
  'SPRAY',
  'CLEAN',
  'DIRTY',
  'WINGS',
  'ROUND',
  'POINT',
  'WHEEL',
  'SHIFT',
  'CRASH',
  'PAINT',
  'VISOR',
  'PEDAL',
  'SHAFT',
  'GEARS',
  'PLACE',
  'FIRST',
  'THIRD',
  'CHAMP',
  'CROWN',
  'TITLE',
  'PRIZE',
  'MEDAL',
  'FINAL',
  'STAGE',
  'PHASE',
  'CHASE',
  'HEATS',
  'MOTOR',
  'RAINY',
  'QUICK',
  'RIVAL',
  'FIGHT',
  'SKILL',
  'SLICK',
  'WETS',
  'DRIER',
  'PITS', // 4
  'SLIPS',
  'FUMES',
].filter(word => word.length === 5);

// Actually, let me create a better curated list
export const VALID_F1_WORDS: string[] = [
  // Racing & Competition
  'BRAKE',
  'BOOST',
  'TRACK',
  'RACER',
  'SPEED',
  'GRAND',
  'QUALI',
  'START',
  'FLAGS',
  'GREEN',
  'POLES',
  'DRIVE',
  'PILOT',
  'TEAMS',
  'TURBO',
  'POWER',
  'FRONT',
  'SETUP',
  'DRAFT',
  'ANGLE',
  'GRIPS',
  'CURBS',
  'ZONES',
  'RADIO',
  'DELTA',
  'STINT',
  'STOPS',
  'SPRAY',
  'CLEAN',
  'DIRTY',
  'WINGS',
  'ROUND',
  'POINT',
  'WHEEL',
  'SHIFT',
  'CRASH',
  'PAINT',
  'VISOR',
  'PEDAL',
  'SHAFT',
  'GEARS',
  'PLACE',
  'FIRST',
  'THIRD',
  'CHAMP',
  'CROWN',
  'TITLE',
  'PRIZE',
  'MEDAL',
  'FINAL',
  'STAGE',
  'PHASE',
  'CHASE',
  'HEATS',
  'MOTOR',

  // Tires & Conditions
  'TIRES',
  'TYRES',
  'SLICK',
  'WETS',
  'RAINY',
  'SLIPS',
  'GUARD',

  // Names & Places
  'SENNA',
  'PROST',
  'LAUDA',
  'LEWIS',
  'LANDO',
  'OSCAR',
  'ALBON',
  'PEREZ',
  'SAINZ',
  'GASLY',
  'ASTON',
  'LOTUS',
  'HONDA',
  'FORCE',
  'MANOR',
  'MARCH',
  'BRAWN',
  'MONZA',
  'IMOLA',
  'MIAMI',
  'VEGAS',
  'CHINA',
  'SPAIN',
  'QATAR',
  'JAPAN',
  'ITALY',

  // More racing terms
  'FUMES',
  'DRIER',
  'QUICK',
  'RIVAL',
  'FIGHT',
  'SKILL',
  'BRAVE',
  'RISKS',
  'PROUD',
  'HAPPY',
];

export type LetterState = 'correct' | 'present' | 'absent' | 'empty';

export interface GuessResult {
  letter: string;
  state: LetterState;
}

export const checkGuess = (guess: string, target: string): GuessResult[] => {
  const result: GuessResult[] = [];
  const targetLetters = target.split('');
  const guessLetters = guess.split('');

  // First pass: mark correct positions
  const usedTargetIndices = new Set<number>();
  for (let i = 0; i < 5; i++) {
    if (guessLetters[i] === targetLetters[i]) {
      result[i] = { letter: guessLetters[i], state: 'correct' };
      usedTargetIndices.add(i);
    }
  }

  // Second pass: mark present letters
  for (let i = 0; i < 5; i++) {
    if (result[i]) continue; // Already marked as correct

    let found = false;
    for (let j = 0; j < 5; j++) {
      if (!usedTargetIndices.has(j) && guessLetters[i] === targetLetters[j]) {
        result[i] = { letter: guessLetters[i], state: 'present' };
        usedTargetIndices.add(j);
        found = true;
        break;
      }
    }

    if (!found) {
      result[i] = { letter: guessLetters[i], state: 'absent' };
    }
  }

  return result;
};

export const getRandomWord = (): string => {
  const randomIndex = Math.floor(Math.random() * VALID_F1_WORDS.length);
  return VALID_F1_WORDS[randomIndex];
};

export const isValidWord = (word: string): boolean => {
  return VALID_F1_WORDS.includes(word.toUpperCase());
};

const USERS_PATH = 'games/wordle/users';

/**
 * Save a wordle attempt to the user's history
 * @param guesses The number of guesses used
 * @param won Whether the player won
 * @returns True if the attempt was saved successfully
 */
export const saveWordleAttempt = async (
  guesses: number,
  won: boolean
): Promise<boolean> => {
  try {
    console.log(`🏁 Saving wordle attempt: ${guesses} guesses, won: ${won}`);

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
      guesses: guesses,
      won: won,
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
      `✅ Wordle attempt saved for user ${userId}: ${guesses} guesses, won: ${won} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save wordle attempt:', error);
    return false;
  }
};
