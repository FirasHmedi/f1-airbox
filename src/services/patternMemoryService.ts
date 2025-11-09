// Pattern Memory Service - 4x4 grid pattern memory game

export interface PatternCell {
  row: number;
  col: number;
  active: boolean;
}

export const generatePattern = (numActive: number): boolean[][] => {
  // Create 4x4 grid
  const grid: boolean[][] = Array(4)
    .fill(null)
    .map(() => Array(4).fill(false));

  // Randomly activate cells
  const positions: { row: number; col: number }[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      positions.push({ row: r, col: c });
    }
  }

  // Shuffle and pick numActive positions
  const shuffled = positions.sort(() => 0.5 - Math.random());
  for (let i = 0; i < numActive && i < shuffled.length; i++) {
    const { row, col } = shuffled[i];
    grid[row][col] = true;
  }

  return grid;
};

export const comparePatterns = (
  userPattern: boolean[][],
  correctPattern: boolean[][]
): boolean => {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (userPattern[r][c] !== correctPattern[r][c]) {
        return false;
      }
    }
  }
  return true;
};

export const countCorrectCells = (
  userPattern: boolean[][],
  correctPattern: boolean[][]
): number => {
  let correct = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (userPattern[r][c] === correctPattern[r][c]) {
        correct++;
      }
    }
  }
  return correct;
};
