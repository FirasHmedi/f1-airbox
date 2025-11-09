// Tap Precision Test Service - Tap targets before they disappear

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
