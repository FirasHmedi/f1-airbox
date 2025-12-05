// F1 Bingo Game Service - Match driver criteria in a bingo grid

import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { incrementTotalGamePlays } from '../utils/storage';
import { F1_DRIVERS, F1Driver } from './f1DriverleService';
import { getUserId } from './userIdService';

export interface BingoCriterion {
  id: string;
  label: string;
  shortLabel: string;
  emoji: string;
  checkMatch: (driver: F1Driver) => boolean;
}

// All possible bingo criteria
export const BINGO_CRITERIA: BingoCriterion[] = [
  // === Teams ===
  {
    id: 'ferrari',
    label: 'Raced for Ferrari',
    shortLabel: 'FERRARI',
    emoji: '🔴',
    checkMatch: driver =>
      driver.team === 'Ferrari' ||
      [
        'Michael Schumacher',
        'Felipe Massa',
        'Kimi Raikkonen',
        'Fernando Alonso',
        'Charles Leclerc',
        'Carlos Sainz',
        'Lewis Hamilton',
        'Sebastian Vettel',
        'Rubens Barrichello',
        'Eddie Irvine',
      ].includes(driver.name),
  },
  {
    id: 'mercedes',
    label: 'Raced for Mercedes',
    shortLabel: 'MERCEDES',
    emoji: '⚫',
    checkMatch: driver =>
      driver.team === 'Mercedes' ||
      [
        'Lewis Hamilton',
        'Nico Rosberg',
        'Valtteri Bottas',
        'George Russell',
        'Andrea Kimi Antonelli',
        'Michael Schumacher',
      ].includes(driver.name),
  },
  {
    id: 'redbull',
    label: 'Raced for Red Bull',
    shortLabel: 'RED BULL',
    emoji: '🔵',
    checkMatch: driver =>
      driver.team === 'Red Bull' ||
      [
        'Max Verstappen',
        'Yuki Tsunoda',
        'Sergio Perez',
        'Sebastian Vettel',
        'Daniel Ricciardo',
        'Mark Webber',
        'David Coulthard',
        'Alexander Albon',
        'Pierre Gasly',
      ].includes(driver.name),
  },
  {
    id: 'mclaren',
    label: 'Raced for McLaren',
    shortLabel: 'MCLAREN',
    emoji: '🟠',
    checkMatch: driver =>
      driver.team === 'McLaren' ||
      [
        'Lando Norris',
        'Oscar Piastri',
        'Lewis Hamilton',
        'Jenson Button',
        'Fernando Alonso',
        'Kimi Raikkonen',
        'Mika Hakkinen',
        'David Coulthard',
        'Carlos Sainz',
        'Daniel Ricciardo',
        'Kevin Magnussen',
        'Stoffel Vandoorne',
      ].includes(driver.name),
  },
  {
    id: 'williams',
    label: 'Raced for Williams',
    shortLabel: 'WILLIAMS',
    emoji: '💙',
    checkMatch: driver =>
      driver.team === 'Williams' ||
      [
        'Alexander Albon',
        'Carlos Sainz',
        'Franco Colapinto',
        'Logan Sargeant',
        'Nicholas Latifi',
        'George Russell',
        'Lance Stroll',
        'Felipe Massa',
        'Nico Rosberg',
        'Jacques Villeneuve',
        'Ralf Schumacher',
        'Juan Pablo Montoya',
        'Pastor Maldonado',
      ].includes(driver.name),
  },
  {
    id: 'alpine',
    label: 'Raced for Alpine/Renault',
    shortLabel: 'ALPINE',
    emoji: '💙',
    checkMatch: driver =>
      driver.team === 'Alpine' ||
      driver.team === 'Renault' ||
      [
        'Pierre Gasly',
        'Jack Doohan',
        'Esteban Ocon',
        'Fernando Alonso',
        'Nico Hulkenberg',
        'Jolyon Palmer',
        'Kevin Magnussen',
        'Vitaly Petrov',
        'Robert Kubica',
        'Carlos Sainz',
        'Daniel Ricciardo',
      ].includes(driver.name),
  },

  // === Nationalities ===
  {
    id: 'british',
    label: 'British Driver',
    shortLabel: 'GBR 🇬🇧',
    emoji: '🇬🇧',
    checkMatch: driver => driver.nationality === 'British',
  },
  {
    id: 'german',
    label: 'German Driver',
    shortLabel: 'GER 🇩🇪',
    emoji: '🇩🇪',
    checkMatch: driver => driver.nationality === 'German',
  },
  {
    id: 'french',
    label: 'French Driver',
    shortLabel: 'FRA 🇫🇷',
    emoji: '🇫🇷',
    checkMatch: driver => driver.nationality === 'French',
  },
  {
    id: 'spanish',
    label: 'Spanish Driver',
    shortLabel: 'ESP 🇪🇸',
    emoji: '🇪🇸',
    checkMatch: driver => driver.nationality === 'Spanish',
  },
  {
    id: 'dutch',
    label: 'Dutch Driver',
    shortLabel: 'NED 🇳🇱',
    emoji: '🇳🇱',
    checkMatch: driver => driver.nationality === 'Dutch',
  },
  {
    id: 'finnish',
    label: 'Finnish Driver',
    shortLabel: 'FIN 🇫🇮',
    emoji: '🇫🇮',
    checkMatch: driver => driver.nationality === 'Finnish',
  },
  {
    id: 'brazilian',
    label: 'Brazilian Driver',
    shortLabel: 'BRA 🇧🇷',
    emoji: '🇧🇷',
    checkMatch: driver => driver.nationality === 'Brazilian',
  },
  {
    id: 'australian',
    label: 'Australian Driver',
    shortLabel: 'AUS 🇦🇺',
    emoji: '🇦🇺',
    checkMatch: driver => driver.nationality === 'Australian',
  },

  // === Debut Era ===
  {
    id: 'debut_90s',
    label: 'Debuted in 1990s',
    shortLabel: '90s DEBUT',
    emoji: '📅',
    checkMatch: driver => driver.debutYear >= 1990 && driver.debutYear < 2000,
  },
  {
    id: 'debut_2000s',
    label: 'Debuted in 2000s',
    shortLabel: '2000s DEBUT',
    emoji: '📅',
    checkMatch: driver => driver.debutYear >= 2000 && driver.debutYear < 2010,
  },
  {
    id: 'debut_2010s',
    label: 'Debuted in 2010s',
    shortLabel: '2010s DEBUT',
    emoji: '📅',
    checkMatch: driver => driver.debutYear >= 2010 && driver.debutYear < 2020,
  },
  {
    id: 'debut_2020s',
    label: 'Debuted in 2020s',
    shortLabel: '2020s DEBUT',
    emoji: '📅',
    checkMatch: driver => driver.debutYear >= 2020,
  },

  // === Age/Career ===
  {
    id: 'young_talent',
    label: 'Debuted as Teenager',
    shortLabel: 'TEEN DEBUT',
    emoji: '🔥',
    checkMatch: driver => {
      const debutAge = driver.debutYear - driver.birthYear;
      return debutAge < 20;
    },
  },
  {
    id: 'active_2024',
    label: 'Racing in 2024/2025',
    shortLabel: 'ACTIVE NOW',
    emoji: '🏎️',
    checkMatch: driver =>
      driver.debutYear >= 2015 &&
      [
        'Max Verstappen',
        'Lewis Hamilton',
        'Charles Leclerc',
        'Lando Norris',
        'Oscar Piastri',
        'George Russell',
        'Carlos Sainz',
        'Sergio Perez',
        'Fernando Alonso',
        'Lance Stroll',
        'Pierre Gasly',
        'Esteban Ocon',
        'Alexander Albon',
        'Yuki Tsunoda',
        'Valtteri Bottas',
        'Zhou Guanyu',
        'Kevin Magnussen',
        'Nico Hulkenberg',
        'Daniel Ricciardo',
        'Liam Lawson',
        'Oliver Bearman',
        'Franco Colapinto',
        'Andrea Kimi Antonelli',
        'Jack Doohan',
        'Gabriel Bortoleto',
        'Isack Hadjar',
      ].includes(driver.name),
  },

  // === Teammates (2024/2025 Current + Historical) ===
  {
    id: 'teammate_hamilton',
    label: 'Teammate of Hamilton',
    shortLabel: 'WITH HAMILTON',
    emoji: '👥',
    checkMatch: driver =>
      [
        'Charles Leclerc',
        'Valtteri Bottas',
        'Nico Rosberg',
        'Jenson Button',
        'Heikki Kovalainen',
        'Fernando Alonso',
        'George Russell',
      ].includes(driver.name),
  },
  {
    id: 'teammate_verstappen',
    label: 'Teammate of Verstappen',
    shortLabel: 'WITH VERSTAPPEN',
    emoji: '👥',
    checkMatch: driver =>
      [
        'Yuki Tsunoda',
        'Sergio Perez',
        'Alexander Albon',
        'Pierre Gasly',
        'Daniel Ricciardo',
        'Carlos Sainz',
        'Daniil Kvyat',
      ].includes(driver.name),
  },
  {
    id: 'teammate_alonso',
    label: 'Teammate of Alonso',
    shortLabel: 'WITH ALONSO',
    emoji: '👥',
    checkMatch: driver =>
      [
        'Lance Stroll',
        'Lewis Hamilton',
        'Jenson Button',
        'Felipe Massa',
        'Kimi Raikkonen',
        'Giancarlo Fisichella',
        'Nelson Piquet Jr',
        'Stoffel Vandoorne',
        'Esteban Ocon',
        'Pierre Gasly',
      ].includes(driver.name),
  },
  {
    id: 'teammate_norris',
    label: 'Teammate of Norris',
    shortLabel: 'WITH NORRIS',
    emoji: '👥',
    checkMatch: driver =>
      ['Oscar Piastri', 'Carlos Sainz', 'Daniel Ricciardo'].includes(
        driver.name
      ),
  },
  {
    id: 'teammate_leclerc',
    label: 'Teammate of Leclerc',
    shortLabel: 'WITH LECLERC',
    emoji: '👥',
    checkMatch: driver =>
      [
        'Lewis Hamilton',
        'Carlos Sainz',
        'Sebastian Vettel',
        'Marcus Ericsson',
        'Kimi Raikkonen',
      ].includes(driver.name),
  },
  {
    id: 'teammate_russell',
    label: 'Teammate of Russell',
    shortLabel: 'WITH RUSSELL',
    emoji: '👥',
    checkMatch: driver =>
      [
        'Andrea Kimi Antonelli',
        'Lewis Hamilton',
        'Valtteri Bottas',
        'Nicholas Latifi',
        'Robert Kubica',
      ].includes(driver.name),
  },
  {
    id: 'teammate_sainz',
    label: 'Teammate of Sainz',
    shortLabel: 'WITH SAINZ',
    emoji: '👥',
    checkMatch: driver =>
      [
        'Alexander Albon',
        'Charles Leclerc',
        'Lando Norris',
        'Max Verstappen',
        'Nico Hulkenberg',
        'Daniil Kvyat',
      ].includes(driver.name),
  },

  // === Multiple Teams ===
  {
    id: 'multi_team',
    label: 'Raced for 3+ Teams',
    shortLabel: '3+ TEAMS',
    emoji: '🔄',
    checkMatch: driver =>
      [
        'Fernando Alonso',
        'Sebastian Vettel',
        'Kimi Raikkonen',
        'Daniel Ricciardo',
        'Carlos Sainz',
        'Sergio Perez',
        'Nico Hulkenberg',
        'Kevin Magnussen',
        'Pierre Gasly',
      ].includes(driver.name),
  },

  // === Special Categories ===
  {
    id: 'world_champion',
    label: 'World Champion',
    shortLabel: 'CHAMPION',
    emoji: '🏆',
    checkMatch: driver =>
      [
        'Michael Schumacher',
        'Lewis Hamilton',
        'Sebastian Vettel',
        'Fernando Alonso',
        'Kimi Raikkonen',
        'Jenson Button',
        'Nico Rosberg',
        'Max Verstappen',
        'Mika Hakkinen',
      ].includes(driver.name),
  },
  {
    id: 'multi_champion',
    label: '2+ Championships',
    shortLabel: 'MULTI CHAMP',
    emoji: '👑',
    checkMatch: driver =>
      [
        'Michael Schumacher',
        'Lewis Hamilton',
        'Sebastian Vettel',
        'Fernando Alonso',
        'Max Verstappen',
        'Mika Hakkinen',
      ].includes(driver.name),
  },
  {
    id: 'race_winner',
    label: 'Grand Prix Winner',
    shortLabel: 'RACE WINNER',
    emoji: '🥇',
    checkMatch: driver =>
      [
        'Michael Schumacher',
        'Lewis Hamilton',
        'Sebastian Vettel',
        'Max Verstappen',
        'Fernando Alonso',
        'Kimi Raikkonen',
        'Nico Rosberg',
        'Jenson Button',
        'Felipe Massa',
        'Daniel Ricciardo',
        'Valtteri Bottas',
        'Mark Webber',
        'Charles Leclerc',
        'Carlos Sainz',
        'Lando Norris',
        'Oscar Piastri',
        'George Russell',
        'Sergio Perez',
        'Pierre Gasly',
        'Esteban Ocon',
      ].includes(driver.name),
  },
  {
    id: 'podium_master',
    label: '30+ Podiums',
    shortLabel: '30+ PODIUMS',
    emoji: '🥈',
    checkMatch: driver =>
      [
        'Michael Schumacher',
        'Lewis Hamilton',
        'Sebastian Vettel',
        'Fernando Alonso',
        'Max Verstappen',
        'Kimi Raikkonen',
        'Nico Rosberg',
        'Valtteri Bottas',
        'Felipe Massa',
        'Mark Webber',
        'Jenson Button',
        'Daniel Ricciardo',
        'Charles Leclerc',
      ].includes(driver.name),
  },
  {
    id: 'pole_master',
    label: '10+ Pole Positions',
    shortLabel: '10+ POLES',
    emoji: '⚡',
    checkMatch: driver =>
      [
        'Lewis Hamilton',
        'Michael Schumacher',
        'Sebastian Vettel',
        'Max Verstappen',
        'Ayrton Senna',
        'Fernando Alonso',
        'Nico Rosberg',
        'Kimi Raikkonen',
        'Felipe Massa',
        'Charles Leclerc',
      ].includes(driver.name),
  },

  // === Born in specific decades ===
  {
    id: 'born_80s',
    label: 'Born in 1980s',
    shortLabel: 'BORN 80s',
    emoji: '🎂',
    checkMatch: driver => driver.birthYear >= 1980 && driver.birthYear < 1990,
  },
  {
    id: 'born_90s',
    label: 'Born in 1990s',
    shortLabel: 'BORN 90s',
    emoji: '🎂',
    checkMatch: driver => driver.birthYear >= 1990 && driver.birthYear < 2000,
  },
  {
    id: 'born_2000s',
    label: 'Born in 2000s',
    shortLabel: 'BORN 2000s',
    emoji: '🎂',
    checkMatch: driver => driver.birthYear >= 2000,
  },
];

// Get random driver for the bingo challenge - ensure they match enough criteria
export const getRandomBingoDriver = (): F1Driver => {
  // Use well-known drivers with many characteristics
  const famousDrivers = F1_DRIVERS.filter(d =>
    [
      'Lewis Hamilton',
      'Max Verstappen',
      'Sebastian Vettel',
      'Fernando Alonso',
      'Kimi Raikkonen',
      'Michael Schumacher',
      'Nico Rosberg',
      'Daniel Ricciardo',
      'Valtteri Bottas',
      'Charles Leclerc',
      'Carlos Sainz',
      'Lando Norris',
      'Sergio Perez',
      'George Russell',
      'Oscar Piastri',
      'Jenson Button',
      'Felipe Massa',
      'Mark Webber',
      'Rubens Barrichello',
      'David Coulthard',
      'Mika Hakkinen',
      'Pierre Gasly',
      'Esteban Ocon',
      'Lance Stroll',
      'Alexander Albon',
      'Yuki Tsunoda',
      'Kevin Magnussen',
      'Nico Hulkenberg',
      'Ralf Schumacher',
      'Giancarlo Fisichella',
    ].includes(d.name)
  );

  const randomIndex = Math.floor(Math.random() * famousDrivers.length);
  return famousDrivers[randomIndex];
};

// Generate random bingo grid (3x3 = 9 criteria)
// Ensures at least 15 drivers from the pool can match the shown criteria
export const generateBingoGrid = (): BingoCriterion[] => {
  let grid: BingoCriterion[] = [];
  let attempts = 0;

  // Keep trying until we get a good grid where at least 15 drivers can match criteria
  while (attempts < 10) {
    const shuffled = [...BINGO_CRITERIA].sort(() => 0.5 - Math.random());
    const candidateGrid = shuffled.slice(0, 9);

    // Check how many drivers match at least one criterion
    const driversWithMatches = new Set<string>();
    candidateGrid.forEach(criterion => {
      F1_DRIVERS.forEach(driver => {
        if (criterion.checkMatch(driver)) {
          driversWithMatches.add(driver.name);
        }
      });
    });

    // If at least 15 unique drivers can match, use this grid
    if (driversWithMatches.size >= 15) {
      grid = candidateGrid;
      break;
    }

    attempts++;
  }

  // Fallback if no good grid found (shouldn't happen with our criteria)
  if (grid.length === 0) {
    const shuffled = [...BINGO_CRITERIA].sort(() => 0.5 - Math.random());
    grid = shuffled.slice(0, 9);
  }

  return grid;
};

// Check how many criteria a driver matches
export const getMatchingCriteria = (
  driver: F1Driver,
  grid: BingoCriterion[]
): string[] => {
  return grid.filter(criterion => criterion.checkMatch(driver)).map(c => c.id);
};

// Check for bingo (3 in a row - horizontal, vertical, or diagonal)
export const checkForBingo = (
  selectedIds: string[],
  grid: BingoCriterion[]
): boolean => {
  const gridIds = grid.map(c => c.id);

  // Create 3x3 matrix
  const matrix: boolean[][] = [];
  for (let i = 0; i < 3; i++) {
    matrix[i] = [];
    for (let j = 0; j < 3; j++) {
      const index = i * 3 + j;
      matrix[i][j] = selectedIds.includes(gridIds[index]);
    }
  }

  // Check rows
  for (let i = 0; i < 3; i++) {
    if (matrix[i].every(cell => cell)) return true;
  }

  // Check columns
  for (let j = 0; j < 3; j++) {
    if (matrix.every(row => row[j])) return true;
  }

  // Check diagonals
  if (matrix[0][0] && matrix[1][1] && matrix[2][2]) return true;
  if (matrix[0][2] && matrix[1][1] && matrix[2][0]) return true;

  return false;
};

// Calculate score based on matches
export const calculateScore = (matchCount: number, isWin: boolean): number => {
  let score = matchCount * 100;
  if (isWin) score += 500; // Bonus for bingo
  return score;
};

const USERS_PATH = 'games/bingo/users';
const GAMES_ANALYTICS_PATH = 'games-analytics/bingo/users';

/**
 * Save a bingo attempt to the user's history
 * @param matchCount The number of criteria matched
 * @param isWin Whether the player got bingo
 * @param started Whether the game was actually started (user interacted)
 * @returns True if the attempt was saved successfully
 */
export const saveBingoAttempt = async (
  matchCount: number,
  isWin: boolean,
  started: boolean = false
): Promise<boolean> => {
  try {
    console.log(
      `🎯 Saving bingo attempt: ${matchCount} matches, won: ${isWin}, started: ${started}`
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
      matchCount: matchCount,
      isWin: isWin,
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
      `✅ Bingo attempt saved for user ${userId}: ${matchCount} matches, won: ${isWin} (attempt #${attempts.length})`
    );
    return true;
  } catch (error) {
    console.error('❌ Failed to save bingo attempt:', error);
    return false;
  }
};
