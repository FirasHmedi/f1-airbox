import './serviceMocks';
import {
  SIMON_BUTTONS,
  checkSequence,
  generateSequence,
} from '../src/services/simonMemoryService';

describe('simonMemoryService', () => {
  it('generates a sequence of valid colors', () => {
    const sequence = generateSequence(20);
    expect(sequence).toHaveLength(20);
    for (const color of sequence) {
      expect(Object.keys(SIMON_BUTTONS)).toContain(color);
    }
  });

  it('checks sequences exactly', () => {
    expect(checkSequence(['red', 'blue'], ['red', 'blue'])).toBe(true);
    expect(checkSequence(['red', 'green'], ['red', 'blue'])).toBe(false);
    expect(checkSequence(['red'], ['red', 'blue'])).toBe(false);
    expect(checkSequence([], [])).toBe(true);
  });
});
