// F1 Hot/Cold Guessing Game Service - Guess the number with temperature feedback

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { getUserId } from './userIdService';

export interface HotColdQuestion {
  id: number;
  question: string;
  answer: number;
  category: 'stats' | 'speed' | 'year' | 'distance' | 'time' | 'age';
  unit: string; // 'wins', 'km/h', 'year', 'km', 'seconds', 'years old'
  hint?: string;
  minRange: number;
  maxRange: number;
}

export const HOT_COLD_QUESTIONS: HotColdQuestion[] = [
  // === Championship & Wins Stats ===
  {
    id: 1,
    question: 'How many World Championships did Michael Schumacher win?',
    answer: 7,
    category: 'stats',
    unit: 'championships',
    hint: 'Most championships until Hamilton',
    minRange: 1,
    maxRange: 10,
  },
  {
    id: 2,
    question: 'How many Grand Prix wins does Lewis Hamilton have?',
    answer: 105,
    category: 'stats',
    unit: 'wins',
    hint: 'Over 100 wins',
    minRange: 50,
    maxRange: 120,
  },
  {
    id: 3,
    question: 'How many races did Sebastian Vettel win?',
    answer: 53,
    category: 'stats',
    unit: 'wins',
    hint: 'Won 4 championships with Red Bull',
    minRange: 30,
    maxRange: 70,
  },
  {
    id: 4,
    question: 'How many Grand Prix did Ayrton Senna win?',
    answer: 41,
    category: 'stats',
    unit: 'wins',
    hint: 'McLaren legend',
    minRange: 20,
    maxRange: 60,
  },
  {
    id: 5,
    question: 'How many races did Alain Prost win?',
    answer: 51,
    category: 'stats',
    unit: 'wins',
    hint: 'The Professor',
    minRange: 30,
    maxRange: 70,
  },
  {
    id: 6,
    question: 'How many pole positions does Lewis Hamilton have?',
    answer: 104,
    category: 'stats',
    unit: 'poles',
    hint: 'Record holder',
    minRange: 70,
    maxRange: 120,
  },
  {
    id: 7,
    question: 'How many championships did Juan Manuel Fangio win?',
    answer: 5,
    category: 'stats',
    unit: 'championships',
    hint: '1950s legend',
    minRange: 1,
    maxRange: 10,
  },
  {
    id: 8,
    question: 'How many races did Kimi Raikkonen win?',
    answer: 21,
    category: 'stats',
    unit: 'wins',
    hint: 'The Iceman',
    minRange: 10,
    maxRange: 40,
  },
  {
    id: 9,
    question: 'How many races did Fernando Alonso win?',
    answer: 32,
    category: 'stats',
    unit: 'wins',
    hint: '2-time champion',
    minRange: 20,
    maxRange: 50,
  },
  {
    id: 10,
    question: 'How many races did Max Verstappen win in 2023?',
    answer: 19,
    category: 'stats',
    unit: 'wins',
    hint: 'Dominant season',
    minRange: 10,
    maxRange: 23,
  },

  // === Years & Historical Events ===
  {
    id: 11,
    question: 'What year did Lewis Hamilton win his first championship?',
    answer: 2008,
    category: 'year',
    unit: 'year',
    hint: 'Last corner drama with Glock',
    minRange: 2000,
    maxRange: 2015,
  },
  {
    id: 12,
    question: 'What year did Ayrton Senna tragically pass away?',
    answer: 1994,
    category: 'year',
    unit: 'year',
    hint: 'Imola tragedy',
    minRange: 1985,
    maxRange: 2000,
  },
  {
    id: 13,
    question: 'What year did Max Verstappen make his F1 debut?',
    answer: 2015,
    category: 'year',
    unit: 'year',
    hint: 'Youngest ever starter',
    minRange: 2010,
    maxRange: 2020,
  },
  {
    id: 14,
    question: 'What year did Michael Schumacher retire (first time)?',
    answer: 2006,
    category: 'year',
    unit: 'year',
    hint: 'After Ferrari dominance',
    minRange: 2000,
    maxRange: 2012,
  },
  {
    id: 15,
    question: 'When was the first Formula 1 World Championship?',
    answer: 1950,
    category: 'year',
    unit: 'year',
    hint: 'Start of F1 as we know it',
    minRange: 1940,
    maxRange: 1960,
  },
  {
    id: 16,
    question:
      "What year did Ferrari win their last Constructors' Championship?",
    answer: 2008,
    category: 'year',
    unit: 'year',
    hint: 'Long drought since then',
    minRange: 2000,
    maxRange: 2015,
  },
  {
    id: 17,
    question: 'What year did Red Bull win their first championship?',
    answer: 2010,
    category: 'year',
    unit: 'year',
    hint: "Vettel's first title",
    minRange: 2005,
    maxRange: 2015,
  },
  {
    id: 18,
    question: 'What year was the Monaco Grand Prix first held?',
    answer: 1929,
    category: 'year',
    unit: 'year',
    hint: 'Pre-war era',
    minRange: 1900,
    maxRange: 1950,
  },
  {
    id: 19,
    question: 'What year did Mercedes return to F1?',
    answer: 2010,
    category: 'year',
    unit: 'year',
    hint: 'Bought Brawn GP',
    minRange: 2005,
    maxRange: 2015,
  },
  {
    id: 20,
    question: 'What year did DRS (Drag Reduction System) debut in F1?',
    answer: 2011,
    category: 'year',
    unit: 'year',
    hint: 'Overtaking aid',
    minRange: 2005,
    maxRange: 2015,
  },

  // === Top Speeds ===
  {
    id: 21,
    question: 'What is the top speed record in F1 (km/h)?',
    answer: 372,
    category: 'speed',
    unit: 'km/h',
    hint: 'Valtteri Bottas at Mexico 2016',
    minRange: 300,
    maxRange: 400,
  },
  {
    id: 22,
    question: 'Average top speed at Monza (km/h)?',
    answer: 360,
    category: 'speed',
    unit: 'km/h',
    hint: 'Temple of Speed',
    minRange: 320,
    maxRange: 380,
  },
  {
    id: 23,
    question: 'Minimum weight of current F1 car (kg)?',
    answer: 798,
    category: 'stats',
    unit: 'kg',
    hint: 'Including driver',
    minRange: 700,
    maxRange: 900,
  },
  {
    id: 24,
    question: 'How much horsepower does a modern F1 engine produce?',
    answer: 1000,
    category: 'stats',
    unit: 'hp',
    hint: 'Around 1000 hp',
    minRange: 800,
    maxRange: 1200,
  },
  {
    id: 25,
    question: 'Top speed at Monaco (km/h)?',
    answer: 290,
    category: 'speed',
    unit: 'km/h',
    hint: 'Slowest circuit',
    minRange: 250,
    maxRange: 330,
  },

  // === Circuit Lengths & Laps ===
  {
    id: 26,
    question: 'How long is the Monaco circuit (km)?',
    answer: 3,
    category: 'distance',
    unit: 'km',
    hint: 'Shortest circuit',
    minRange: 2,
    maxRange: 5,
  },
  {
    id: 27,
    question: 'How long is the Spa-Francorchamps circuit (km)?',
    answer: 7,
    category: 'distance',
    unit: 'km',
    hint: 'Longest circuit',
    minRange: 5,
    maxRange: 10,
  },
  {
    id: 28,
    question: 'How many laps is the Monaco Grand Prix?',
    answer: 78,
    category: 'stats',
    unit: 'laps',
    hint: 'Many laps due to short circuit',
    minRange: 50,
    maxRange: 90,
  },
  {
    id: 29,
    question: 'How many laps is the Belgian Grand Prix at Spa?',
    answer: 44,
    category: 'stats',
    unit: 'laps',
    hint: 'Fewer laps due to long circuit',
    minRange: 30,
    maxRange: 60,
  },
  {
    id: 30,
    question: 'How many corners does Suzuka have?',
    answer: 18,
    category: 'stats',
    unit: 'corners',
    hint: 'Technical circuit',
    minRange: 10,
    maxRange: 25,
  },

  // === Age & Career Stats ===
  {
    id: 31,
    question: 'How old was Max Verstappen when he made his F1 debut?',
    answer: 17,
    category: 'age',
    unit: 'years old',
    hint: 'Youngest ever',
    minRange: 16,
    maxRange: 25,
  },
  {
    id: 32,
    question: 'How old was Fernando Alonso when he became youngest champion?',
    answer: 24,
    category: 'age',
    unit: 'years old',
    hint: "Beat Vettel's later record",
    minRange: 20,
    maxRange: 30,
  },
  {
    id: 33,
    question: 'How old was Lewis Hamilton in 2024?',
    answer: 39,
    category: 'age',
    unit: 'years old',
    hint: 'Still competitive',
    minRange: 30,
    maxRange: 45,
  },
  {
    id: 34,
    question: 'How many seasons did Kimi Raikkonen race in F1?',
    answer: 19,
    category: 'stats',
    unit: 'seasons',
    hint: 'Had a 2-year break',
    minRange: 10,
    maxRange: 25,
  },
  {
    id: 35,
    question: 'How many teams did Fernando Alonso drive for?',
    answer: 5,
    category: 'stats',
    unit: 'teams',
    hint: 'Minardi, Renault, McLaren, Ferrari, Alpine/Aston',
    minRange: 3,
    maxRange: 8,
  },

  // === Pit Stops & Race Strategy ===
  {
    id: 36,
    question: 'What is the fastest pit stop record (seconds)?',
    answer: 2,
    category: 'time',
    unit: 'seconds',
    hint: 'Red Bull 2019',
    minRange: 1,
    maxRange: 5,
  },
  {
    id: 37,
    question: 'How many pit crew members work on the car during a stop?',
    answer: 20,
    category: 'stats',
    unit: 'people',
    hint: 'Around 20',
    minRange: 10,
    maxRange: 30,
  },
  {
    id: 38,
    question: 'Maximum fuel capacity in modern F1 cars (kg)?',
    answer: 110,
    category: 'stats',
    unit: 'kg',
    hint: 'Hybrid era regulation',
    minRange: 80,
    maxRange: 150,
  },
  {
    id: 39,
    question: 'How many gears does a modern F1 car have?',
    answer: 8,
    category: 'stats',
    unit: 'gears',
    hint: 'Plus reverse',
    minRange: 6,
    maxRange: 10,
  },
  {
    id: 40,
    question: 'Maximum engine RPM allowed in modern F1?',
    answer: 15000,
    category: 'stats',
    unit: 'RPM',
    hint: 'Regulated',
    minRange: 10000,
    maxRange: 20000,
  },

  // === More Historical & Records ===
  {
    id: 41,
    question: 'How many races are typically in a modern F1 season?',
    answer: 23,
    category: 'stats',
    unit: 'races',
    hint: 'Record number',
    minRange: 15,
    maxRange: 30,
  },
  {
    id: 42,
    question: 'How many points for a race win?',
    answer: 25,
    category: 'stats',
    unit: 'points',
    hint: 'Current system',
    minRange: 15,
    maxRange: 35,
  },
  {
    id: 43,
    question: 'How many constructors are currently in F1 (2024)?',
    answer: 10,
    category: 'stats',
    unit: 'teams',
    hint: 'Standard grid size',
    minRange: 8,
    maxRange: 15,
  },
  {
    id: 44,
    question: 'How many drivers typically start each race?',
    answer: 20,
    category: 'stats',
    unit: 'drivers',
    hint: 'Two per team',
    minRange: 15,
    maxRange: 26,
  },
  {
    id: 45,
    question: 'How many World Championships did Ferrari win?',
    answer: 16,
    category: 'stats',
    unit: 'championships',
    hint: 'Most successful constructor',
    minRange: 10,
    maxRange: 25,
  },
  {
    id: 46,
    question:
      'How many consecutive championships did Red Bull win (2010-2013)?',
    answer: 4,
    category: 'stats',
    unit: 'championships',
    hint: 'Vettel era',
    minRange: 2,
    maxRange: 6,
  },
  {
    id: 47,
    question: 'How many races did Rubens Barrichello compete in?',
    answer: 326,
    category: 'stats',
    unit: 'races',
    hint: 'Record for most race starts',
    minRange: 250,
    maxRange: 400,
  },
  {
    id: 48,
    question: 'How many podiums did Michael Schumacher achieve?',
    answer: 155,
    category: 'stats',
    unit: 'podiums',
    hint: 'Record holder',
    minRange: 100,
    maxRange: 200,
  },
  {
    id: 49,
    question: 'How many fastest laps did Michael Schumacher set?',
    answer: 77,
    category: 'stats',
    unit: 'fastest laps',
    hint: 'Most ever',
    minRange: 50,
    maxRange: 100,
  },
  {
    id: 50,
    question: 'How many races did Nico Rosberg win in 2016?',
    answer: 9,
    category: 'stats',
    unit: 'wins',
    hint: 'Championship year before retirement',
    minRange: 5,
    maxRange: 15,
  },
  {
    id: 51,
    question: "How many constructors' championships has McLaren won?",
    answer: 8,
    category: 'stats',
    unit: 'championships',
    hint: 'Historic team',
    minRange: 5,
    maxRange: 15,
  },
  {
    id: 52,
    question: 'How many consecutive wins did Sebastian Vettel achieve in 2013?',
    answer: 9,
    category: 'stats',
    unit: 'consecutive wins',
    hint: 'End of season dominance',
    minRange: 5,
    maxRange: 15,
  },
  {
    id: 53,
    question:
      'What lap did Max Verstappen overtake Lewis Hamilton in Abu Dhabi 2021?',
    answer: 58,
    category: 'stats',
    unit: 'lap number',
    hint: 'Controversial championship decider',
    minRange: 45,
    maxRange: 60,
  },
  {
    id: 54,
    question: 'How many race wins did Mercedes achieve in 2016?',
    answer: 19,
    category: 'stats',
    unit: 'wins',
    hint: 'Dominated the season',
    minRange: 15,
    maxRange: 22,
  },
  {
    id: 55,
    question: 'How many points did Max Verstappen score in 2023?',
    answer: 575,
    category: 'stats',
    unit: 'points',
    hint: 'Record-breaking season',
    minRange: 450,
    maxRange: 650,
  },
];

export type TemperatureLevel = 'cold' | 'warm' | 'fire';

export const getTemperatureLevel = (
  guess: number,
  answer: number,
  range: number
): TemperatureLevel => {
  const difference = Math.abs(guess - answer);
  const percentDiff = (difference / range) * 100;

  if (percentDiff === 0) return 'fire'; // Exact match
  if (percentDiff <= 10) return 'fire'; // Within 10%
  if (percentDiff <= 30) return 'warm'; // Within 30%
  return 'cold'; // More than 30% off
};

export const getTemperatureColor = (level: TemperatureLevel): string => {
  switch (level) {
    case 'fire':
      return '#FF0000'; // Red/Fire
    case 'warm':
      return '#FFA500'; // Orange
    case 'cold':
      return '#3498DB'; // Blue
  }
};

export const getTemperatureEmoji = (level: TemperatureLevel): string => {
  switch (level) {
    case 'fire':
      return '🔥';
    case 'warm':
      return '🌡️';
    case 'cold':
      return '🧊';
  }
};

export const getTemperatureText = (level: TemperatureLevel): string => {
  switch (level) {
    case 'fire':
      return 'ON FIRE!';
    case 'warm':
      return 'WARM';
    case 'cold':
      return 'COLD';
  }
};

export const getRandomQuestion = (): HotColdQuestion => {
  const randomIndex = Math.floor(Math.random() * HOT_COLD_QUESTIONS.length);
  return HOT_COLD_QUESTIONS[randomIndex];
};

export const getDirectionHint = (guess: number, answer: number): string => {
  if (guess === answer) return 'Perfect!';
  return guess < answer ? '↑ Higher!' : '↓ Lower!';
};

const USERS_PATH = 'games/hotcold/users';
const GAMES_ANALYTICS_PATH = 'games-analytics/hotcold/users';

/**
 * Save a hot/cold attempt to the user's history
 * @param guesses The number of guesses used
 * @param won Whether the player won
 * @param started Whether the game was actually started (user interacted)
 * @returns True if the attempt was saved successfully
 */
export const saveHotColdAttempt = async (
  guesses: number,
  won: boolean,
  started: boolean = false
): Promise<boolean> => {
  try {
    console.log(
      `🌡️ Saving hot/cold attempt: ${guesses} guesses, won: ${won}, started: ${started}`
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
      guesses: guesses,
      won: won,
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
      `✅ Hot/cold attempt saved for user ${userId}: ${guesses} guesses, won: ${won} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save hot/cold attempt:', error);
    return false;
  }
};
