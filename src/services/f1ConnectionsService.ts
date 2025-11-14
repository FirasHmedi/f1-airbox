// F1 Connections Game - Connect two drivers through shared teams/championships (Six Degrees style)

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { getUserId } from './userIdService';

export interface ConnectionNode {
  driver: string;
  connection: string; // "Mercedes 2013-2016", "World Champion 2007", etc.
}

export interface ConnectionChain {
  nodes: ConnectionNode[];
}

// Pre-defined driver pairs for connection challenges
export interface ConnectionChallenge {
  startDriver: string;
  endDriver: string;
  minSteps: number; // Minimum steps to connect them
}

export const CONNECTION_CHALLENGES: ConnectionChallenge[] = [
  { startDriver: 'Ayrton Senna', endDriver: 'Max Verstappen', minSteps: 2 },
  { startDriver: 'Michael Schumacher', endDriver: 'Lando Norris', minSteps: 2 },
  { startDriver: 'Mika Hakkinen', endDriver: 'Charles Leclerc', minSteps: 3 },
  { startDriver: 'Fernando Alonso', endDriver: 'Oscar Piastri', minSteps: 2 },
  { startDriver: 'Kimi Raikkonen', endDriver: 'George Russell', minSteps: 2 },
  { startDriver: 'Sebastian Vettel', endDriver: 'Yuki Tsunoda', minSteps: 2 },
  { startDriver: 'Jenson Button', endDriver: 'Pierre Gasly', minSteps: 3 },
  { startDriver: 'Nico Rosberg', endDriver: 'Carlos Sainz', minSteps: 2 },
];

// Team connections database
export const TEAM_CONNECTIONS: { [key: string]: string[] } = {
  Ferrari: [
    'Michael Schumacher',
    'Rubens Barrichello',
    'Felipe Massa',
    'Kimi Raikkonen',
    'Fernando Alonso',
    'Sebastian Vettel',
    'Charles Leclerc',
    'Carlos Sainz',
    'Lewis Hamilton',
  ],
  Mercedes: [
    'Michael Schumacher',
    'Nico Rosberg',
    'Lewis Hamilton',
    'Valtteri Bottas',
    'George Russell',
    'Andrea Kimi Antonelli',
  ],
  'Red Bull': [
    'David Coulthard',
    'Mark Webber',
    'Sebastian Vettel',
    'Daniel Ricciardo',
    'Max Verstappen',
    'Pierre Gasly',
    'Alexander Albon',
    'Sergio Perez',
    'Yuki Tsunoda',
  ],
  McLaren: [
    'Mika Hakkinen',
    'David Coulthard',
    'Kimi Raikkonen',
    'Juan Pablo Montoya',
    'Fernando Alonso',
    'Lewis Hamilton',
    'Heikki Kovalainen',
    'Jenson Button',
    'Sergio Perez',
    'Kevin Magnussen',
    'Stoffel Vandoorne',
    'Carlos Sainz',
    'Lando Norris',
    'Daniel Ricciardo',
    'Oscar Piastri',
  ],
  Williams: [
    'Jacques Villeneuve',
    'Ralf Schumacher',
    'Juan Pablo Montoya',
    'Nico Rosberg',
    'Nico Hulkenberg',
    'Pastor Maldonado',
    'Valtteri Bottas',
    'Felipe Massa',
    'Lance Stroll',
    'George Russell',
    'Nicholas Latifi',
    'Alexander Albon',
    'Logan Sargeant',
    'Carlos Sainz',
    'Franco Colapinto',
  ],
  'Renault/Alpine': [
    'Fernando Alonso',
    'Giancarlo Fisichella',
    'Heikki Kovalainen',
    'Nico Hulkenberg',
    'Daniel Ricciardo',
    'Esteban Ocon',
    'Pierre Gasly',
    'Jack Doohan',
  ],
  'Toro Rosso/AlphaTauri': [
    'Sebastian Vettel',
    'Daniel Ricciardo',
    'Jean-Eric Vergne',
    'Carlos Sainz',
    'Max Verstappen',
    'Daniil Kvyat',
    'Pierre Gasly',
    'Brendon Hartley',
    'Yuki Tsunoda',
  ],
  'Aston Martin/Force India': [
    'Sergio Perez',
    'Nico Hulkenberg',
    'Esteban Ocon',
    'Lance Stroll',
    'Sebastian Vettel',
    'Fernando Alonso',
  ],
};

// Championship winners
export const CHAMPIONS: { [key: string]: number[] } = {
  'Michael Schumacher': [1994, 1995, 2000, 2001, 2002, 2003, 2004],
  'Lewis Hamilton': [2008, 2014, 2015, 2017, 2018, 2019, 2020],
  'Sebastian Vettel': [2010, 2011, 2012, 2013],
  'Fernando Alonso': [2005, 2006],
  'Kimi Raikkonen': [2007],
  'Jenson Button': [2009],
  'Nico Rosberg': [2016],
  'Max Verstappen': [2021, 2022, 2023],
  'Mika Hakkinen': [1998, 1999],
};

export const findConnection = (
  driver1: string,
  driver2: string
): string | null => {
  // Check if they share a team
  for (const [team, drivers] of Object.entries(TEAM_CONNECTIONS)) {
    if (drivers.includes(driver1) && drivers.includes(driver2)) {
      return `Both raced for ${team}`;
    }
  }

  // Check if both are champions
  if (CHAMPIONS[driver1] && CHAMPIONS[driver2]) {
    return 'Both World Champions';
  }

  return null;
};

export const getRandomChallenge = (): ConnectionChallenge => {
  const randomIndex = Math.floor(Math.random() * CONNECTION_CHALLENGES.length);
  return CONNECTION_CHALLENGES[randomIndex];
};

// Find shortest path between two drivers
export const findShortestPath = (start: string, end: string): string[] => {
  // Simplified BFS to find connection
  const queue: { driver: string; path: string[] }[] = [
    { driver: start, path: [start] },
  ];
  const visited = new Set<string>([start]);

  while (queue.length > 0) {
    const current = queue.shift()!;

    if (current.driver === end) {
      return current.path;
    }

    // Find connected drivers (teammates)
    for (const [team, drivers] of Object.entries(TEAM_CONNECTIONS)) {
      if (drivers.includes(current.driver)) {
        for (const teammate of drivers) {
          if (!visited.has(teammate)) {
            visited.add(teammate);
            queue.push({
              driver: teammate,
              path: [...current.path, teammate],
            });
          }
        }
      }
    }
  }

  return []; // No connection found
};

const USERS_PATH = 'games/connections/users';

/**
 * Save a connections attempt to the user's history
 * @param steps The number of steps used to connect
 * @param won Whether the player won
 * @returns True if the attempt was saved successfully
 */
export const saveConnectionsAttempt = async (
  steps: number,
  won: boolean
): Promise<boolean> => {
  try {
    console.log(`🔗 Saving connections attempt: ${steps} steps, won: ${won}`);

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
      steps: steps,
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
      `✅ Connections attempt saved for user ${userId}: ${steps} steps, won: ${won} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save connections attempt:', error);
    return false;
  }
};
