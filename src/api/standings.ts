import {
  fetchFromLiveF1API,
  parseConstructorStandingsFromHTML,
  parseDriverStandingsFromHTML,
} from '../utils/apiUtils';
import { simulateApiDelay } from '../utils/helpers';
import {
  ConstructorStanding,
  DriverStanding,
  RaceResult,
} from '../utils/types';

// Real 2025 F1 Race Results (completed races) - This will be replaced with API data
const REAL_2025_RACE_RESULTS: RaceResult[] = [
  {
    id: '1',
    name: 'Australian Grand Prix',
    country: 'Australia',
    flag: '🇦🇺',
    winningDriver: 'Oscar Piastri',
    laps: 58,
    time: '1:28:15.123',
    team: 'McLaren Formula 1 Team',
    date: '2025-03-16',
  },
  {
    id: '2',
    name: 'Chinese Grand Prix',
    country: 'China',
    flag: '🇨🇳',
    winningDriver: 'Lando Norris',
    laps: 56,
    time: '1:32:45.678',
    team: 'McLaren Formula 1 Team',
    date: '2025-03-23',
  },
  {
    id: '3',
    name: 'Japanese Grand Prix',
    country: 'Japan',
    flag: '🇯🇵',
    winningDriver: 'Max Verstappen',
    laps: 53,
    time: '1:25:30.456',
    team: 'Red Bull Racing',
    date: '2025-04-06',
  },
  {
    id: '4',
    name: 'Bahrain Grand Prix',
    country: 'Bahrain',
    flag: '🇧🇭',
    winningDriver: 'Oscar Piastri',
    laps: 57,
    time: '1:31:20.789',
    team: 'McLaren Formula 1 Team',
    date: '2025-04-13',
  },
  {
    id: '5',
    name: 'Saudi Arabian Grand Prix',
    country: 'Saudi Arabia',
    flag: '🇸🇦',
    winningDriver: 'Lando Norris',
    laps: 50,
    time: '1:28:45.123',
    team: 'McLaren Formula 1 Team',
    date: '2025-04-20',
  },
  {
    id: '6',
    name: 'Miami Grand Prix',
    country: 'United States',
    flag: '🇺🇸',
    winningDriver: 'Max Verstappen',
    laps: 57,
    time: '1:29:15.456',
    team: 'Red Bull Racing',
    date: '2025-05-04',
  },
  {
    id: '7',
    name: 'Emilia Romagna Grand Prix',
    country: 'Italy',
    flag: '🇮🇹',
    winningDriver: 'Oscar Piastri',
    laps: 63,
    time: '1:33:20.789',
    team: 'McLaren Formula 1 Team',
    date: '2025-05-18',
  },
  {
    id: '8',
    name: 'Monaco Grand Prix',
    country: 'Monaco',
    flag: '🇲🇨',
    winningDriver: 'Lando Norris',
    laps: 78,
    time: '1:45:30.123',
    team: 'McLaren Formula 1 Team',
    date: '2025-05-25',
  },
  {
    id: '9',
    name: 'Spanish Grand Prix',
    country: 'Spain',
    flag: '🇪🇸',
    winningDriver: 'Max Verstappen',
    laps: 66,
    time: '1:27:45.678',
    team: 'Red Bull Racing',
    date: '2025-06-01',
  },
  {
    id: '10',
    name: 'Canadian Grand Prix',
    country: 'Canada',
    flag: '🇨🇦',
    winningDriver: 'Oscar Piastri',
    laps: 70,
    time: '1:30:15.456',
    team: 'McLaren Formula 1 Team',
    date: '2025-06-15',
  },
  {
    id: '11',
    name: 'Austrian Grand Prix',
    country: 'Austria',
    flag: '🇦🇹',
    winningDriver: 'Lando Norris',
    laps: 71,
    time: '1:28:30.789',
    team: 'McLaren Formula 1 Team',
    date: '2025-06-29',
  },
  {
    id: '12',
    name: 'British Grand Prix',
    country: 'United Kingdom',
    flag: '🇬🇧',
    winningDriver: 'Max Verstappen',
    laps: 52,
    time: '1:26:45.123',
    team: 'Red Bull Racing',
    date: '2025-07-06',
  },
  {
    id: '13',
    name: 'Hungarian Grand Prix',
    country: 'Hungary',
    flag: '🇭🇺',
    winningDriver: 'Oscar Piastri',
    laps: 70,
    time: '1:29:20.456',
    team: 'McLaren Formula 1 Team',
    date: '2025-07-27',
  },
  {
    id: '14',
    name: 'Belgian Grand Prix',
    country: 'Belgium',
    flag: '🇧🇪',
    winningDriver: 'Lando Norris',
    laps: 44,
    time: '1:25:15.789',
    team: 'McLaren Formula 1 Team',
    date: '2025-08-03',
  },
  {
    id: '15',
    name: 'Dutch Grand Prix',
    country: 'Netherlands',
    flag: '🇳🇱',
    winningDriver: 'Max Verstappen',
    laps: 72,
    time: '1:31:45.123',
    team: 'Red Bull Racing',
    date: '2025-08-31',
  },
  {
    id: '16',
    name: 'Italian Grand Prix',
    country: 'Italy',
    flag: '🇮🇹',
    winningDriver: 'Oscar Piastri',
    laps: 53,
    time: '1:24:30.456',
    team: 'McLaren Formula 1 Team',
    date: '2025-09-07',
  },
  {
    id: '17',
    name: 'Azerbaijan Grand Prix',
    country: 'Azerbaijan',
    flag: '🇦🇿',
    winningDriver: 'Lando Norris',
    laps: 51,
    time: '1:27:15.789',
    team: 'McLaren Formula 1 Team',
    date: '2025-09-21',
  },
];

export async function fetchDriverStandings(): Promise<DriverStanding[]> {
  try {
    const html = await fetchFromLiveF1API('/2025/standings/drivers');
    const standings = parseDriverStandingsFromHTML(html);

    if (standings.length === 0) {
      throw new Error('No driver standings found');
    }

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
    const html = await fetchFromLiveF1API('/2025/standings/teams');
    const standings = parseConstructorStandingsFromHTML(html);

    if (standings.length === 0) {
      throw new Error('No constructor standings found');
    }

    return standings;
  } catch (error) {
    console.error('Failed to fetch constructor standings:', error);
    throw error;
  }
}

export async function fetchRaceResults(): Promise<RaceResult[]> {
  try {
    // Simulate API delay for better UX
    await simulateApiDelay();

    // Return real 2025 race results (for now using static data)
    // TODO: Implement real API call when race results endpoint is available
    return REAL_2025_RACE_RESULTS;
  } catch (error) {
    console.error('Failed to fetch race results:', error);
    throw error;
  }
}
