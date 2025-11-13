/**
 * Level Utilities
 * Calculates user level and progress based on total game plays
 */

export interface LevelInfo {
  level: number;
  progress: number; // 0 to 1
  gamesForCurrentLevel: number;
  gamesForNextLevel: number;
  gamesPlayed: number;
}

/**
 * Calculate level based on game plays
 * Level progression:
 * - 0 games = Level 1
 * - 1 game = Level 2
 * - 3 games = Level 3
 * - 10 games = Level 4
 * - After that, each 10 games = +1 level
 */
export const calculateLevel = (gamesPlayed: number): LevelInfo => {
  let level: number;
  let gamesForCurrentLevel: number;
  let gamesForNextLevel: number;
  let progress: number;

  if (gamesPlayed === 0) {
    level = 1;
    gamesForCurrentLevel = 0;
    gamesForNextLevel = 1;
    progress = 0;
  } else if (gamesPlayed === 1) {
    level = 2;
    gamesForCurrentLevel = 1;
    gamesForNextLevel = 3;
    progress = 0; // Just reached Level 2
  } else if (gamesPlayed === 2) {
    level = 2;
    gamesForCurrentLevel = 1;
    gamesForNextLevel = 3;
    progress = (gamesPlayed - 1) / (3 - 1); // 1/2 = 0.5
  } else if (gamesPlayed === 3) {
    level = 3;
    gamesForCurrentLevel = 3;
    gamesForNextLevel = 10;
    progress = 0; // Just reached Level 3
  } else if (gamesPlayed < 10) {
    level = 3;
    gamesForCurrentLevel = 3;
    gamesForNextLevel = 10;
    progress = (gamesPlayed - 3) / (10 - 3);
  } else {
    // Level 4 and above: each 10 games = +1 level
    level = 4 + Math.floor((gamesPlayed - 10) / 10);
    gamesForCurrentLevel = 10 + (level - 4) * 10;
    gamesForNextLevel = gamesForCurrentLevel + 10;
    progress = (gamesPlayed - gamesForCurrentLevel) / 10;
  }

  // Clamp progress between 0 and 1
  progress = Math.max(0, Math.min(1, progress));

  return {
    level,
    progress,
    gamesForCurrentLevel,
    gamesForNextLevel,
    gamesPlayed,
  };
};
