import {
  fetchFromLiveF1API,
  parseConstructorStandingsFromHTML,
  parseDriverStandingsFromHTML,
  parseIndividualRaceResultFromHTML,
  parseRaceCalendarFromHTML,
} from '../utils/apiUtils';
import {
  ConstructorStanding,
  DriverStanding,
  RaceResult,
} from '../utils/types';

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
    // Fetch 2025 race calendar from live F1 API (2025 has actual results)
    console.log('🏁 Fetching 2025 race calendar from live API...');

    const calendarHtml = await fetchFromLiveF1API('/2025');
    console.log(`📡 Received calendar HTML: ${calendarHtml.length} characters`);

    const raceCalendar = parseRaceCalendarFromHTML(calendarHtml);
    console.log(`🔍 Parsed ${raceCalendar.length} races from calendar`);

    if (raceCalendar.length === 0) {
      throw new Error('No race calendar found');
    }

    // Fetch individual race results for each race
    console.log('🏁 Fetching individual race results...');
    const raceResults: RaceResult[] = [];

    // Fetch all available races (24 races in 2025)
    const racesToFetch = raceCalendar;

    for (let i = 0; i < racesToFetch.length; i++) {
      const race = racesToFetch[i];
      try {
        console.log(
          `📊 Fetching race ${i + 1}/${racesToFetch.length}: ${race.country}`
        );

        const raceHtml = await fetchFromLiveF1API(`/2025/${race.id}/race`);
        const raceResult = parseIndividualRaceResultFromHTML(raceHtml);

        if (raceResult) {
          raceResult.id = race.id; // Use the original race ID
          raceResults.push(raceResult);
          console.log(
            `✅ Race ${race.country}: ${raceResult.winningDriver} (${raceResult.team})`
          );
        } else {
          console.log(`⚠️ Could not parse race result for ${race.country}`);
        }
      } catch (error) {
        console.error(`❌ Failed to fetch race ${race.country}:`, error);
        // Continue with other races even if one fails
      }
    }

    console.log(
      `✅ Successfully fetched ${raceResults.length} race results from live API`
    );
    console.log(
      '🏆 Sample results:',
      raceResults
        .slice(0, 3)
        .map(r => `${r.country}: ${r.winningDriver} (${r.team})`)
    );

    return raceResults;
  } catch (error) {
    console.error('Failed to fetch race results from API:', error);
    throw error; // Don't use fallback data, let the UI handle the error
  }
}
