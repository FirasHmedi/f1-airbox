// F1 Higher or Lower Game - Compare driver statistics

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { getUserId } from './userIdService';

export interface DriverStats {
  name: string;
  flag: string;
  raceWins: number;
  championships: number;
  podiums: number;
  poles: number;
  raceStarts: number;
}

export const DRIVER_STATS: DriverStats[] = [
  {
    name: 'Lewis Hamilton',
    flag: '🇬🇧',
    raceWins: 105,
    championships: 7,
    podiums: 201,
    poles: 104,
    raceStarts: 345,
  },
  {
    name: 'Michael Schumacher',
    flag: '🇩🇪',
    raceWins: 91,
    championships: 7,
    podiums: 155,
    poles: 68,
    raceStarts: 308,
  },
  {
    name: 'Max Verstappen',
    flag: '🇳🇱',
    raceWins: 62,
    championships: 3,
    podiums: 107,
    poles: 40,
    raceStarts: 197,
  },
  {
    name: 'Sebastian Vettel',
    flag: '🇩🇪',
    raceWins: 53,
    championships: 4,
    podiums: 122,
    poles: 57,
    raceStarts: 299,
  },
  {
    name: 'Alain Prost',
    flag: '🇫🇷',
    raceWins: 51,
    championships: 4,
    podiums: 106,
    poles: 33,
    raceStarts: 202,
  },
  {
    name: 'Ayrton Senna',
    flag: '🇧🇷',
    raceWins: 41,
    championships: 3,
    podiums: 80,
    poles: 65,
    raceStarts: 161,
  },
  {
    name: 'Fernando Alonso',
    flag: '🇪🇸',
    raceWins: 32,
    championships: 2,
    podiums: 106,
    poles: 22,
    raceStarts: 393,
  },
  {
    name: 'Nigel Mansell',
    flag: '🇬🇧',
    raceWins: 31,
    championships: 1,
    podiums: 59,
    poles: 32,
    raceStarts: 187,
  },
  {
    name: 'Niki Lauda',
    flag: '🇦🇹',
    raceWins: 25,
    championships: 3,
    podiums: 54,
    poles: 24,
    raceStarts: 177,
  },
  {
    name: 'Kimi Raikkonen',
    flag: '🇫🇮',
    raceWins: 21,
    championships: 1,
    podiums: 103,
    poles: 18,
    raceStarts: 353,
  },
  {
    name: 'Nico Rosberg',
    flag: '🇩🇪',
    raceWins: 23,
    championships: 1,
    podiums: 57,
    poles: 30,
    raceStarts: 206,
  },
  {
    name: 'Jenson Button',
    flag: '🇬🇧',
    raceWins: 15,
    championships: 1,
    podiums: 50,
    poles: 8,
    raceStarts: 309,
  },
  {
    name: 'Charles Leclerc',
    flag: '🇲🇨',
    raceWins: 7,
    championships: 0,
    podiums: 38,
    poles: 26,
    raceStarts: 144,
  },
  {
    name: 'Lando Norris',
    flag: '🇬🇧',
    raceWins: 5,
    championships: 0,
    podiums: 23,
    poles: 5,
    raceStarts: 122,
  },
  {
    name: 'Carlos Sainz',
    flag: '🇪🇸',
    raceWins: 4,
    championships: 0,
    podiums: 26,
    poles: 6,
    raceStarts: 201,
  },
  {
    name: 'Daniel Ricciardo',
    flag: '🇦🇺',
    raceWins: 8,
    championships: 0,
    podiums: 32,
    poles: 3,
    raceStarts: 257,
  },
  {
    name: 'Valtteri Bottas',
    flag: '🇫🇮',
    raceWins: 10,
    championships: 0,
    podiums: 67,
    poles: 20,
    raceStarts: 240,
  },
  {
    name: 'Felipe Massa',
    flag: '🇧🇷',
    raceWins: 11,
    championships: 0,
    podiums: 41,
    poles: 16,
    raceStarts: 272,
  },
  {
    name: 'Rubens Barrichello',
    flag: '🇧🇷',
    raceWins: 11,
    championships: 0,
    podiums: 68,
    poles: 14,
    raceStarts: 326,
  },
  {
    name: 'Mark Webber',
    flag: '🇦🇺',
    raceWins: 9,
    championships: 0,
    podiums: 42,
    poles: 13,
    raceStarts: 217,
  },
  {
    name: 'David Coulthard',
    flag: '🇬🇧',
    raceWins: 13,
    championships: 0,
    podiums: 62,
    poles: 12,
    raceStarts: 247,
  },
  {
    name: 'Sergio Perez',
    flag: '🇲🇽',
    raceWins: 6,
    championships: 0,
    podiums: 39,
    poles: 3,
    raceStarts: 278,
  },
  {
    name: 'George Russell',
    flag: '🇬🇧',
    raceWins: 2,
    championships: 0,
    podiums: 13,
    poles: 3,
    raceStarts: 120,
  },
  {
    name: 'Oscar Piastri',
    flag: '🇦🇺',
    raceWins: 2,
    championships: 0,
    podiums: 10,
    poles: 1,
    raceStarts: 45,
  },
  {
    name: 'Pierre Gasly',
    flag: '🇫🇷',
    raceWins: 1,
    championships: 0,
    podiums: 4,
    poles: 0,
    raceStarts: 145,
  },
  {
    name: 'Esteban Ocon',
    flag: '🇫🇷',
    raceWins: 1,
    championships: 0,
    podiums: 3,
    poles: 0,
    raceStarts: 146,
  },
];

export type StatCategory =
  | 'raceWins'
  | 'championships'
  | 'podiums'
  | 'poles'
  | 'raceStarts';

export const STAT_LABELS: { [key in StatCategory]: string } = {
  raceWins: 'Race Wins',
  championships: 'Championships',
  podiums: 'Podiums',
  poles: 'Pole Positions',
  raceStarts: 'Race Starts',
};

export const getRandomDriverPair = (): [DriverStats, DriverStats] => {
  const shuffled = [...DRIVER_STATS].sort(() => 0.5 - Math.random());
  return [shuffled[0], shuffled[1]];
};

export const getRandomStatCategory = (): StatCategory => {
  const categories: StatCategory[] = [
    'raceWins',
    'championships',
    'podiums',
    'poles',
    'raceStarts',
  ];
  const randomIndex = Math.floor(Math.random() * categories.length);
  return categories[randomIndex];
};

export const compareStats = (
  driver1: DriverStats,
  driver2: DriverStats,
  category: StatCategory,
  guess: 'higher' | 'lower'
): boolean => {
  const stat1 = driver1[category];
  const stat2 = driver2[category];

  if (guess === 'higher') {
    return stat2 > stat1;
  } else {
    return stat2 < stat1;
  }
};

const USERS_PATH = 'games/higherlower/users';
const GAMES_ANALYTICS_PATH = 'games-analytics/higherlower/users';

/**
 * Save a higher/lower attempt to the user's history
 * @param score The final score (number of correct guesses)
 * @param started Whether the game was actually started (user interacted)
 * @returns True if the attempt was saved successfully
 */
export const saveHigherLowerAttempt = async (
  score: number,
  started: boolean = false
): Promise<boolean> => {
  try {
    console.log(
      `⬆️⬇️ Saving higher/lower attempt: score ${score}, started: ${started}`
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
      `✅ Higher/lower attempt saved for user ${userId}: score ${score} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save higher/lower attempt:', error);
    return false;
  }
};
