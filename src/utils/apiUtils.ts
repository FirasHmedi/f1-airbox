/**
 * F1 API Utility Functions
 * Helper functions for API operations
 */

import { API_CONFIG } from './constants';
import { ConstructorStanding, DriverStanding } from './types';

/**
 * Parses HTML table rows to extract driver standings
 */
export const parseDriverStandingsFromHTML = (
  html: string,
): DriverStanding[] => {
  const standings: DriverStanding[] = [];
  const driverRows =
    html.match(
      /<tr class="hover:bg-secondary\/10 transition">[\s\S]*?<\/tr>/g,
    ) || [];

  driverRows.forEach(row => {
    const positionMatch = row.match(
      /<td class="py-5 px-3 font-medium">(\d+)<\/td>/,
    );
    const driverMatch = row.match(/<td class="px-3">([^<]+)<\/td>/);
    const teamMatch = row.match(/<td class="px-3">([^<]+)<\/td>/g);
    const pointsMatch = row.match(/<td class="px-3 font-semibold">(\d+)<\/td>/);

    if (positionMatch && driverMatch && teamMatch && pointsMatch) {
      const teamName = teamMatch[1]?.replace(/<[^>]*>/g, '').trim() || '';
      standings.push({
        position: parseInt(positionMatch[1]),
        driver: driverMatch[1].trim(),
        team: teamName,
        points: parseInt(pointsMatch[1]),
      });
    }
  });

  return standings;
};

/**
 * Parses HTML table rows to extract constructor standings
 */
export const parseConstructorStandingsFromHTML = (
  html: string,
): ConstructorStanding[] => {
  const standings: ConstructorStanding[] = [];
  const teamRows =
    html.match(
      /<tr class="hover:bg-secondary\/10 transition">[\s\S]*?<\/tr>/g,
    ) || [];

  teamRows.forEach(row => {
    const positionMatch = row.match(
      /<td class="py-5 px-3 font-medium">(\d+)<\/td>/,
    );
    const teamMatch = row.match(/<td class="px-3">([^<]+)<\/td>/);
    const pointsMatch = row.match(/<td class="px-3 font-semibold">(\d+)<\/td>/);

    if (positionMatch && teamMatch && pointsMatch) {
      standings.push({
        position: parseInt(positionMatch[1]),
        name: teamMatch[1].trim(),
        points: parseInt(pointsMatch[1]),
      });
    }
  });

  return standings;
};

/**
 * Validates API response
 */
export const validateApiResponse = (response: Response): void => {
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
};

/**
 * Fetches data from live.f1api.dev with error handling
 */
export const fetchFromLiveF1API = async (endpoint: string): Promise<string> => {
  try {
    const response = await fetch(`${API_CONFIG.LIVE_F1_BASE_URL}${endpoint}`);
    validateApiResponse(response);
    return await response.text();
  } catch (error) {
    console.error(`Failed to fetch from ${endpoint}:`, error);
    throw error;
  }
};

/**
 * Transforms API data to UI format
 */
export const transformDriverStandings = (standings: DriverStanding[]) => {
  return standings.map(standing => ({
    id: String(standing.position),
    name: standing.driver,
    team: standing.team,
    points: standing.points,
  }));
};

/**
 * Transforms API data to UI format
 */
export const transformConstructorStandings = (
  standings: ConstructorStanding[],
) => {
  return standings.map(standing => ({
    id: String(standing.position),
    name: standing.name,
    points: standing.points,
  }));
};
