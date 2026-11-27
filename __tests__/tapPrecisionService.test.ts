import './serviceMocks';
import {
  calculateScore,
  generateTargets,
} from '../src/services/tapPrecisionService';

describe('tapPrecisionService', () => {
  it('generates the requested number of targets inside the screen', () => {
    const targets = generateTargets(5, 400, 800);
    expect(targets).toHaveLength(5);
    for (const target of targets) {
      expect(target.size).toBe(40);
      expect(target.lifetime).toBe(3000);
      expect(target.x).toBeGreaterThanOrEqual(0);
      expect(target.x).toBeLessThanOrEqual(100);
      expect(target.y).toBeGreaterThanOrEqual(0);
      expect(target.y).toBeLessThanOrEqual(100);
    }
  });

  it('scores higher rounds and faster taps more', () => {
    expect(calculateScore(1, 0, 3000)).toBe(110);
    expect(calculateScore(1, 3000, 3000)).toBe(160);
    expect(calculateScore(5, 1500, 3000)).toBe(175);
    expect(calculateScore(2, 1000, 3000)).toBeGreaterThan(
      calculateScore(1, 1000, 3000)
    );
  });
});
