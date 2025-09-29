import {
  fetchRaceScheduleFromFirebase,
  fetchWidgetsDriversFromFirebase,
  fetchWidgetsTeamsFromFirebase,
} from '../services/firebaseService';
import {
  ConstructorStanding,
  DriverStanding,
  RaceSchedule,
} from '../utils/types';

export async function fetchRaceSchedule(): Promise<RaceSchedule | null> {
  try {
    console.log('🏁 Fetching race schedule from Firebase...');
    const raceSchedule = await fetchRaceScheduleFromFirebase();

    if (!raceSchedule) {
      throw new Error('No race schedule found');
    }

    console.log(
      `✅ Successfully fetched race schedule for ${raceSchedule.track_name}`
    );
    return raceSchedule;
  } catch (error) {
    console.error('Failed to fetch race schedule:', error);
    throw error;
  }
}

export async function fetchWidgetsDrivers(): Promise<DriverStanding[]> {
  try {
    console.log('🏎️ Fetching widgets drivers from Firebase...');
    const drivers = await fetchWidgetsDriversFromFirebase();

    if (!drivers || drivers.length === 0) {
      throw new Error('No drivers found');
    }

    console.log(
      `✅ Successfully fetched ${drivers.length} drivers from widgets`
    );
    return drivers;
  } catch (error) {
    console.error('Failed to fetch widgets drivers:', error);
    throw error;
  }
}

export async function fetchWidgetsTeams(): Promise<ConstructorStanding[]> {
  try {
    console.log('🏎️ Fetching widgets teams from Firebase...');
    const teams = await fetchWidgetsTeamsFromFirebase();

    if (!teams || teams.length === 0) {
      throw new Error('No teams found');
    }

    console.log(`✅ Successfully fetched ${teams.length} teams from widgets`);
    return teams;
  } catch (error) {
    console.error('Failed to fetch widgets teams:', error);
    throw error;
  }
}
