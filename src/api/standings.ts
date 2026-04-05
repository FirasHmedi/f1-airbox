import {
  fetchConstructorStandingsFromFirebase,
  fetchDriverStandingsFromFirebase,
  fetchRaceResultsFromFirebase,
} from '../services/firebaseService';
import {
  ConstructorStanding,
  DriverStanding,
  RaceResult,
} from '../utils/types';

export async function fetchDriverStandings(): Promise<DriverStanding[]> {
  try {
    console.log('🏎️ Fetching driver standings from Firebase...');
    const standings = await fetchDriverStandingsFromFirebase();

    if (standings.length === 0) {
      throw new Error('No driver standings found');
    }

    console.log(`✅ Successfully fetched ${standings.length} driver standings`);
    return standings;
  } catch (error) {
    console.error('Failed to fetch driver standings:', error);
    throw error;
  }
}

export async function fetchConstructorStandings(): Promise<
  ConstructorStanding[]
> {
  try {
    console.log('🏎️ Fetching constructor standings from Firebase...');
    const standings = await fetchConstructorStandingsFromFirebase();

    if (standings.length === 0) {
      throw new Error('No constructor standings found');
    }

    console.log(
      `✅ Successfully fetched ${standings.length} constructor standings`
    );
    return standings;
  } catch (error) {
    console.error('Failed to fetch constructor standings:', error);
    throw error;
  }
}

export async function fetchRaceResults(): Promise<RaceResult[]> {
  try {
    console.log('🏁 Fetching race results from Firebase...');
    const raceResults = await fetchRaceResultsFromFirebase();

    if (raceResults.length === 0) {
      throw new Error('No race results found');
    }

    console.log(`✅ Successfully fetched ${raceResults.length} race results`);
    console.log(
      '🏆 Sample results:',
      raceResults
        .slice(0, 3)
        .map(r => `${r.country}: ${r.winningDriver} (${r.team})`)
    );

    return raceResults;
  } catch (error) {
    console.error('Failed to fetch race results from Firebase:', error);
    throw error;
  }
}
