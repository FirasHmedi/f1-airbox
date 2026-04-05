/**
 * F1 Fallback Data
 * Static data used when API calls fail
 */

import dataJson from '../assets/data.json';
import { DriverItem, RaceResult, TeamItem } from './types';

// Fallback Teams Data from data.json
export const FALLBACK_TEAMS: TeamItem[] = dataJson.widgets?.teams?.map(
  (team: any, index: number) => ({
    id: (index + 1).toString().padStart(2, '0'),
    name: team.name,
    car: team.car_name || 'Unknown',
    points: team.points || 0,
  })
) || [
  { id: '01', name: 'Red Bull Racing', car: 'RB20', points: 0 },
  { id: '02', name: 'Ferrari', car: 'SF-24', points: 0 },
  { id: '03', name: 'McLaren', car: 'MCL38', points: 0 },
  { id: '04', name: 'Mercedes', car: 'W15', points: 0 },
  { id: '05', name: 'Aston Martin', car: 'AMR24', points: 0 },
  { id: '06', name: 'Alpine', car: 'A524', points: 0 },
  { id: '07', name: 'Williams', car: 'FW46', points: 0 },
  { id: '08', name: 'Racing Bulls', car: 'VCARB 01', points: 0 },
  { id: '09', name: 'Sauber', car: 'C44', points: 0 },
  { id: '10', name: 'Haas', car: 'VF-24', points: 0 },
];

// Fallback Drivers Data from data.json
export const FALLBACK_DRIVERS: DriverItem[] = dataJson.widgets?.drivers?.map(
  (driver: any, index: number) => ({
    id:
      driver.driver_number?.toString() ||
      (index + 1).toString().padStart(2, '0'),
    name: driver.name,
    team: driver.team,
    points: driver.points || 0,
  })
) || [
  { id: '01', name: 'Max Verstappen', team: 'Red Bull Racing', points: 0 },
  { id: '02', name: 'Sergio Pérez', team: 'Red Bull Racing', points: 0 },
  { id: '03', name: 'Charles Leclerc', team: 'Ferrari', points: 0 },
  { id: '04', name: 'Carlos Sainz', team: 'Ferrari', points: 0 },
  { id: '05', name: 'Lando Norris', team: 'McLaren', points: 0 },
  { id: '06', name: 'Oscar Piastri', team: 'McLaren', points: 0 },
  { id: '07', name: 'Lewis Hamilton', team: 'Mercedes', points: 0 },
  { id: '08', name: 'George Russell', team: 'Mercedes', points: 0 },
  { id: '09', name: 'Fernando Alonso', team: 'Aston Martin', points: 0 },
  { id: '10', name: 'Lance Stroll', team: 'Aston Martin', points: 0 },
  { id: '11', name: 'Pierre Gasly', team: 'Alpine', points: 0 },
  { id: '12', name: 'Esteban Ocon', team: 'Alpine', points: 0 },
  { id: '13', name: 'Alex Albon', team: 'Williams', points: 0 },
  { id: '14', name: 'Logan Sargeant', team: 'Williams', points: 0 },
  { id: '15', name: 'Daniel Ricciardo', team: 'Racing Bulls', points: 0 },
  { id: '16', name: 'Yuki Tsunoda', team: 'Racing Bulls', points: 0 },
  { id: '17', name: 'Valtteri Bottas', team: 'Sauber', points: 0 },
  { id: '18', name: 'Zhou Guanyu', team: 'Sauber', points: 0 },
  { id: '19', name: 'Kevin Magnussen', team: 'Haas', points: 0 },
  { id: '20', name: 'Nico Hülkenberg', team: 'Haas', points: 0 },
];

// Fallback Race Results Data (2025 F1 Season - Completed Races)
export const FALLBACK_RACES: RaceResult[] = [
  {
    id: '1',
    name: 'Australian Grand Prix',
    country: 'Australia',
    flag: '🇦🇺',
    winningDriver: 'Oscar Piastri',
    driverFlag: '🇦🇺',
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
    driverFlag: '🇬🇧',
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
    driverFlag: '🇳🇱',
    laps: 53,
    time: '1:25:30.456',
    team: 'Red Bull Racing',
    date: '2025-04-06',
  },
];
