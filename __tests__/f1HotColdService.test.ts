import './serviceMocks';
import {
  HOT_COLD_QUESTIONS,
  getDirectionHint,
  getTemperatureLevel,
} from '../src/services/f1HotColdService';

describe('f1HotColdService', () => {
  it('maps the distance to the answer to a temperature', () => {
    expect(getTemperatureLevel(50, 50, 100)).toBe('fire');
    expect(getTemperatureLevel(60, 50, 100)).toBe('fire');
    expect(getTemperatureLevel(75, 50, 100)).toBe('warm');
    expect(getTemperatureLevel(90, 50, 100)).toBe('cold');
  });

  it('points the player in the right direction', () => {
    expect(getDirectionHint(10, 10)).toBe('Perfect!');
    expect(getDirectionHint(5, 10)).toBe('↑ Higher!');
    expect(getDirectionHint(15, 10)).toBe('↓ Lower!');
  });

  it('has unique ids and answers within each question range', () => {
    const ids = new Set(HOT_COLD_QUESTIONS.map(q => q.id));
    expect(ids.size).toBe(HOT_COLD_QUESTIONS.length);
    for (const q of HOT_COLD_QUESTIONS) {
      expect(q.minRange).toBeLessThanOrEqual(q.answer);
      expect(q.maxRange).toBeGreaterThanOrEqual(q.answer);
    }
  });
});
