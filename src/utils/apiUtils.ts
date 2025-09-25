/**
 * F1 API Utility Functions
 * Helper functions for API operations
 */

import { API_CONFIG, DRIVER_FLAGS } from './constants';
import { ConstructorStanding, DriverStanding, RaceResult } from './types';

/**
 * Parses HTML table rows to extract driver standings
 */
export const parseDriverStandingsFromHTML = (
  html: string
): DriverStanding[] => {
  const standings: DriverStanding[] = [];
  const driverRows =
    html.match(
      /<tr class="hover:bg-secondary\/10 transition">[\s\S]*?<\/tr>/g
    ) || [];

  driverRows.forEach(row => {
    const positionMatch = row.match(
      /<td class="py-5 px-3 font-medium">(\d+)<\/td>/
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
  html: string
): ConstructorStanding[] => {
  const standings: ConstructorStanding[] = [];
  const teamRows =
    html.match(
      /<tr class="hover:bg-secondary\/10 transition">[\s\S]*?<\/tr>/g
    ) || [];

  teamRows.forEach(row => {
    const positionMatch = row.match(
      /<td class="py-5 px-3 font-medium">(\d+)<\/td>/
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
  standings: ConstructorStanding[]
) => {
  return standings.map(standing => ({
    id: String(standing.position),
    name: standing.name,
    points: standing.points,
  }));
};

/**
 * Parses HTML to extract individual race results
 */
export const parseIndividualRaceResultFromHTML = (
  html: string
): RaceResult | null => {
  // Extract race title and date
  const titleMatch = html.match(/<h1[^>]*>Race - ([^<]+)<\/h1>/);
  const dateMatch = html.match(/<p>(\d{1,2} \w{3} \d{4})/);

  if (!titleMatch) return null;

  const raceTitle = titleMatch[1].trim();
  const raceDate = dateMatch ? convertDateToISO(dateMatch[1]) : '2024-01-01';

  // Extract winner from the first row of the results table
  const winnerRowMatch = html.match(
    /<tr class="hover:bg-secondary\/10 transition">[\s\S]*?<td class="py-5 px-3 font-medium">1<\/td>[\s\S]*?<td class="px-3">([^<]+)<\/td>[\s\S]*?<td class="px-3">([^<]+)<\/td>[\s\S]*?<\/tr>/
  );

  if (!winnerRowMatch) return null;

  const winner = winnerRowMatch[1].trim();
  const team = winnerRowMatch[2].trim();

  // Extract country from race title (e.g., "Race - Bahrain 2024" -> "Bahrain")
  const countryMatch = raceTitle.match(/Race - ([^0-9]+)/);
  const country = countryMatch ? countryMatch[1].trim() : 'Unknown';

  // Generate flag emoji based on country
  const flag = getCountryFlag(country);

  // Extract race name from the page title or use a default format
  const pageTitleMatch = html.match(/<title>([^|]+)/);
  const raceName = pageTitleMatch
    ? pageTitleMatch[1].trim()
    : `${country} Grand Prix 2025`;

  // Get driver flag for the winner
  const driverFlag = getDriverFlag(winner);

  return {
    id: '1', // Will be set by the caller
    name: raceName,
    country: country,
    flag: flag,
    winningDriver: winner,
    laps: 0, // Removed - not needed
    time: '', // Removed - not needed
    team: team,
    date: raceDate,
    driverFlag: driverFlag, // Added driver flag
  };
};

/**
 * Parses HTML to extract race results (legacy function for calendar)
 */
export const parseRaceResultsFromHTML = (html: string): RaceResult[] => {
  const races: RaceResult[] = [];

  // Look for race result patterns in the HTML
  const raceRows =
    html.match(/<tr[^>]*class="[^"]*race[^"]*"[^>]*>[\s\S]*?<\/tr>/g) || [];

  raceRows.forEach((row, index) => {
    // Extract race name
    const nameMatch = row.match(
      /<td[^>]*>([^<]+(?:Grand Prix|GP)[^<]*)<\/td>/i
    );
    // Extract country/flag
    const countryMatch = row.match(/<td[^>]*>([^<]+)<\/td>/g);
    // Extract winner
    const winnerMatch = row.match(/<td[^>]*>([A-Za-z\s]+)<\/td>/g);
    // Extract date
    const dateMatch = row.match(/(\d{4}-\d{2}-\d{2})/);

    if (nameMatch) {
      const raceName = nameMatch[1].trim();
      const country =
        countryMatch?.[1]?.replace(/<[^>]*>/g, '').trim() || 'Unknown';
      const winner = winnerMatch?.[1]?.replace(/<[^>]*>/g, '').trim() || 'TBD';
      const date = dateMatch?.[1] || '2025-01-01';

      // Generate flag emoji based on country
      const flag = getCountryFlag(country);

      races.push({
        id: String(index + 1),
        name: raceName,
        country: country,
        flag: flag,
        winningDriver: winner,
        laps: 0, // Will be updated when available
        time: 'TBD',
        team: 'TBD',
        date: date,
        driverFlag: getDriverFlag(winner),
      });
    }
  });

  return races;
};

/**
 * Parses HTML to extract race calendar from /2025 endpoint
 */
export const parseRaceCalendarFromHTML = (html: string): RaceResult[] => {
  const races: RaceResult[] = [];

  // Look for race card patterns in the HTML
  const raceCards =
    html.match(/<li class="rounded p-4 shadow[^>]*>[\s\S]*?<\/li>/g) || [];

  raceCards.forEach((card, index) => {
    // Extract race number and country from header - updated regex
    const headerMatch = card.match(
      /<header>\s*(\d+)\. Round - ([^<]+)\s*<h2>\s*([^<]+)\s*<\/h2>\s*<\/header>/
    );

    // Extract date range from div - updated regex to handle the actual format
    const dateMatch = card.match(
      /<div>\s*(\d{1,2} \w{3} \d{4})\s*-\s*(\d{1,2} \w{3} \d{4})\s*<\/div>/
    );

    if (headerMatch) {
      const roundNumber = headerMatch[1];
      const country = headerMatch[2].trim();
      const raceName = headerMatch[3].trim();

      // Use the date if available, otherwise use a default
      let raceDate = '2025-01-01';
      if (dateMatch) {
        const endDate = dateMatch[2];
        raceDate = convertDateToISO(endDate);
      }

      // Generate flag emoji based on country
      const flag = getCountryFlag(country);

      races.push({
        id: roundNumber,
        name: raceName,
        country: country,
        flag: flag,
        winningDriver: 'TBD', // Season hasn't started
        laps: 0, // Season hasn't started
        time: 'TBD', // Season hasn't started
        team: 'TBD', // Season hasn't started
        date: raceDate,
        driverFlag: '🏁', // Default flag for TBD
      });
    }
  });

  return races;
};

/**
 * Converts date from "DD MMM YYYY" format to "YYYY-MM-DD"
 */
const convertDateToISO = (dateStr: string): string => {
  const months: { [key: string]: string } = {
    Jan: '01',
    Feb: '02',
    Mar: '03',
    Apr: '04',
    May: '05',
    Jun: '06',
    Jul: '07',
    Aug: '08',
    Sep: '09',
    Oct: '10',
    Nov: '11',
    Dec: '12',
  };

  const parts = dateStr.split(' ');
  if (parts.length === 3) {
    const day = parts[0].padStart(2, '0');
    const month = months[parts[1]] || '01';
    const year = parts[2];
    return `${year}-${month}-${day}`;
  }

  return '2025-01-01'; // Fallback
};

/**
 * Maps country names to flag emojis
 */
const getCountryFlag = (country: string): string => {
  const flagMap: { [key: string]: string } = {
    Australia: '🇦🇺',
    Bahrain: '🇧🇭',
    'Saudi Arabia': '🇸🇦',
    Japan: '🇯🇵',
    China: '🇨🇳',
    Miami: '🇺🇸',
    Italy: '🇮🇹',
    Monaco: '🇲🇨',
    Canada: '🇨🇦',
    Spain: '🇪🇸',
    Austria: '🇦🇹',
    'Great Britain': '🇬🇧',
    Hungary: '🇭🇺',
    Belgium: '🇧🇪',
    Netherlands: '🇳🇱',
    Singapore: '🇸🇬',
    'United States': '🇺🇸',
    Mexico: '🇲🇽',
    Brazil: '🇧🇷',
    Qatar: '🇶🇦',
    Azerbaijan: '🇦🇿',
    'United Arab Emirates': '🇦🇪',
  };

  return flagMap[country] || '🏁';
};

/**
 * Gets driver flag based on driver name
 */
const getDriverFlag = (driverName: string): string => {
  return DRIVER_FLAGS[driverName] || '🏁';
};
