import './serviceMocks';
import {
  F1_DRIVERS,
  F1Driver,
  compareDrivers,
  getDriversByDifficulty,
  searchDrivers,
} from '../src/services/f1DriverleService';

const driver = (overrides: Partial<F1Driver>): F1Driver => ({
  name: 'Test Driver',
  team: 'Ferrari',
  nationality: 'German',
  flag: '',
  birthYear: 1990,
  debutYear: 2010,
  ...overrides,
});

describe('f1DriverleService', () => {
  it('reports exact matches when comparing a driver with itself', () => {
    const d = driver({});
    expect(compareDrivers(d, d)).toEqual({
      teamMatch: 'exact',
      nationalityMatch: 'exact',
      ageComparison: 'exact',
      debutComparison: 'exact',
    });
  });

  it('gives direction hints for age and debut', () => {
    const guess = driver({ birthYear: 1995, debutYear: 2015, team: 'McLaren' });
    const target = driver({ birthYear: 1985, debutYear: 2005 });
    expect(compareDrivers(guess, target)).toEqual({
      teamMatch: 'none',
      nationalityMatch: 'exact',
      ageComparison: 'higher',
      debutComparison: 'earlier',
    });
  });

  it('splits drivers into easy and hard pools without overlap', () => {
    const easy = getDriversByDifficulty('easy');
    const hard = getDriversByDifficulty('hard');
    expect(easy.length).toBeGreaterThan(0);
    expect(easy.length + hard.length).toBe(F1_DRIVERS.length);
  });

  it('searches by name, case-insensitively, at most 10 results', () => {
    expect(searchDrivers('hamilton').map(d => d.name)).toContain(
      'Lewis Hamilton'
    );
    expect(searchDrivers('a').length).toBeLessThanOrEqual(10);
  });
});
