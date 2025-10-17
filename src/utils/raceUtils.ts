import { getCircuitImage } from './constants';
import { RaceSchedule } from './types';

/**
 * Calculate countdown data from race schedule
 * @param raceSchedule - The race schedule data
 * @returns Countdown data with days, hours, and minutes, or null if race has passed
 */
export const calculateCountdownData = (raceSchedule: RaceSchedule) => {
  const now = new Date();
  const raceTime = new Date(raceSchedule.race_time.date_start);

  // Calculate time difference
  const timeDiff = raceTime.getTime() - now.getTime();

  // If race has already passed, return null
  if (timeDiff <= 0) {
    return null;
  }

  // Calculate days, hours, and minutes
  const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  const hours = Math.floor(
    (timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
  );
  const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));

  return {
    days: days.toString().padStart(2, '0'),
    hours: hours.toString().padStart(2, '0'),
    minutes: minutes.toString().padStart(2, '0'),
  };
};

/**
 * Transform API race schedule data to match component expected format
 * @param apiData - The race schedule data from API
 * @returns Transformed data for RaceScheduleCard and RaceCountdownCard components
 */
export const transformRaceScheduleData = (apiData: RaceSchedule) => {
  // Format date from ISO string to readable format
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date
      .toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
      })
      .toUpperCase();
  };

  // Format time from ISO string to readable format
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Transform practice times to sessions format
  const sessions = apiData.practice_times.map((practice, index) => ({
    date: formatDate(practice.date_start).split(' ')[0],
    day: new Date(practice.date_start)
      .toLocaleDateString('en-US', { weekday: 'short' })
      .toUpperCase(),
    title: practice.session,
    time: `${formatTime(practice.date_start)} - ${formatTime(
      practice.date_end
    )}`,
  }));

  // Add qualifying session
  if (apiData.quali_time) {
    sessions.push({
      date: formatDate(apiData.quali_time.date_start).split(' ')[0],
      day: new Date(apiData.quali_time.date_start)
        .toLocaleDateString('en-US', { weekday: 'short' })
        .toUpperCase(),
      title: 'Qualifying',
      time: `${formatTime(apiData.quali_time.date_start)} - ${formatTime(
        apiData.quali_time.date_end
      )}`,
    });
  }

  // Add sprint session if available
  if (apiData.sprint_time) {
    sessions.push({
      date: formatDate(apiData.sprint_time.date_start).split(' ')[0],
      day: new Date(apiData.sprint_time.date_start)
        .toLocaleDateString('en-US', { weekday: 'short' })
        .toUpperCase(),
      title: 'Sprint',
      time: `${formatTime(apiData.sprint_time.date_start)} - ${formatTime(
        apiData.sprint_time.date_end
      )}`,
    });
  }

  return {
    race: apiData.circuit_short_name.toUpperCase(),
    location: apiData.country.toUpperCase(),
    dateRange: apiData.event_interval,
    raceNumber: apiData.race_number.toString().padStart(2, '0'),
    raceDay: `${formatDate(apiData.race_time.date_start)} ${formatTime(
      apiData.race_time.date_start
    )}`,
    circuitImageUrl: getCircuitImage(apiData.circuit_short_name),
    sessions: sessions,
  };
};

/**
 * Transform widgets driver data to DriverCard format
 * @param drivers - Array of driver data from widgets
 * @param userSelections - User's selected drivers and team
 * @param driverSlot - Which driver slot to transform ('driver1' or 'driver2')
 * @returns Transformed driver data for DriverCard component
 */
export const transformWidgetsDriverData = (
  drivers: any[],
  userSelections?: any,
  driverSlot: 'driver1' | 'driver2' = 'driver1'
) => {
  // Create driver lookup by name for O(1) access
  const driverLookup = createDriverLookup(drivers);

  // Create team lookup for O(1) access
  const teamLookup = drivers.reduce((lookup, driver) => {
    if (!lookup[driver.team]) {
      lookup[driver.team] = [];
    }
    lookup[driver.team].push(driver);
    return lookup;
  }, {} as { [key: string]: any[] });

  // Check if user has selected a driver for this slot
  const selectedDriver = userSelections?.[driverSlot];

  if (selectedDriver) {
    // Use the selected driver
    const driverData = driverLookup[selectedDriver.name];
    if (driverData) {
      return {
        DriverName: driverData.name, // Keep full name
        DriverNumber: driverData.driver_number?.toString() || selectedDriver.id,
        TeamName: driverData.team,
        position: driverData.position.toString().padStart(2, '0'),
        points: driverData.points.toString(),
        wins: driverData.wins?.toString() || '0',
        podiums: driverData.podiums?.toString() || '0',
        poles: driverData.poles?.toString() || '0',
        DriverColor: driverData.team_colour
          ? `#${driverData.team_colour}`
          : '#ED1131',
        driverImageUrl: require('../assets/img/alex-albon.jpg'), // Default image
      };
    }
  }

  // Fallback to Charles Leclerc (Ferrari driver)
  const ferrariDrivers =
    teamLookup.Ferrari || teamLookup['Scuderia Ferrari'] || [];

  if (ferrariDrivers.length === 0) {
    // Fallback to first driver if no Ferrari drivers found
    const firstDriver = drivers[0];
    return {
      DriverName: firstDriver.name, // Keep full name
      DriverNumber: firstDriver.driver_number?.toString() || '16',
      TeamName: firstDriver.team,
      position: firstDriver.position.toString().padStart(2, '0'),
      points: firstDriver.points.toString(),
      wins: firstDriver.wins?.toString() || '0',
      podiums: firstDriver.podiums?.toString() || '0',
      poles: firstDriver.poles?.toString() || '0',
      DriverColor: firstDriver.team_colour
        ? `#${firstDriver.team_colour}`
        : '#DC143C',
      driverImageUrl: require('../assets/imgWidgets/drivers/charles.png'), // Charles Leclerc image
    };
  }

  // Use Charles Leclerc (first Ferrari driver found) as default
  const leclerc = ferrariDrivers[0];
  return {
    DriverName: leclerc.name, // Keep full name
    DriverNumber: leclerc.driver_number?.toString() || '16',
    TeamName: leclerc.team,
    position: leclerc.position.toString().padStart(2, '0'),
    points: leclerc.points.toString(),
    wins: leclerc.wins?.toString() || '0',
    podiums: leclerc.podiums?.toString() || '0',
    poles: leclerc.poles?.toString() || '0',
    DriverColor: leclerc.team_colour ? `#${leclerc.team_colour}` : '#DC143C',
    driverImageUrl: require('../assets/imgWidgets/drivers/charles.png'), // Charles Leclerc image
  };
};

// Helper function to create driver lookup object
const createDriverLookup = (drivers: any[]): { [key: string]: any } => {
  return drivers.reduce((lookup, driver) => {
    lookup[driver.name] = driver;
    return lookup;
  }, {} as { [key: string]: any });
};

// Helper function to get driver code from name using driver lookup
const getDriverCode = (
  name: string,
  driverLookup: { [key: string]: any }
): string => {
  const driver = driverLookup[name];
  return (
    driver?.acronym ||
    name
      .split(' ')
      .map(n => n[0])
      .join('')
  );
};

/**
 * Transform widgets team data to TeamCard format
 * @param teams - Array of team data from widgets
 * @param drivers - Array of driver data from widgets (for getting driver codes)
 * @param userSelections - User's selected drivers and team
 * @returns Transformed team data for TeamCard component
 */
export const transformWidgetsTeamData = (
  teams: any[],
  drivers: any[] = [],
  userSelections?: any
) => {
  // Create driver lookup for O(1) access
  const driverLookup = createDriverLookup(drivers);

  // Create team lookup for O(1) access
  const teamLookup = teams.reduce((lookup, team) => {
    lookup[team.name] = team;
    return lookup;
  }, {} as { [key: string]: any });

  // Check if user has selected a team
  const selectedTeam = userSelections?.team;
  let targetTeam = null;

  if (selectedTeam) {
    // Use the selected team
    targetTeam = teamLookup[selectedTeam.name];
  }

  // Fallback to Williams team if no selection or team not found
  if (!targetTeam) {
    targetTeam = teamLookup.Williams || teamLookup['Williams Racing'];
  }

  if (!targetTeam) {
    // Fallback to first team if Williams not found
    const firstTeam = teams[0];
    return {
      teamName: firstTeam.name,
      teamCar: firstTeam.car_name || 'FW47', // Use car name from data
      drivers: firstTeam.teammates_names?.map((name: string) => ({
        name: name,
        code: getDriverCode(name, driverLookup), // Use driver lookup for O(1) access
      })) || [
        { name: 'Carlos Sainz', code: 'SAI' },
        { name: 'Alexander Albon', code: 'ALB' },
      ],
      position: firstTeam.position.toString().padStart(2, '0'),
      points: firstTeam.points.toString(),
      wins: firstTeam.wins?.toString() || '0',
      podiums: firstTeam.podiums?.toString() || '0',
      poles: firstTeam.poles?.toString() || '0',
      teamColor: firstTeam.team_colour
        ? `#${firstTeam.team_colour}`
        : '#1868DB',
      teamImageUrl: require('../assets/imgWidgets/teams/williams.png'), // Williams image
    };
  }

  return {
    teamName: targetTeam.name,
    teamCar: targetTeam.car_name || 'FW47', // Use car name from data
    drivers: targetTeam.teammates_names?.map((name: string) => ({
      name: name,
      code: getDriverCode(name, driverLookup), // Use driver lookup for O(1) access
    })) || [
      { name: 'Carlos Sainz', code: 'SAI' },
      { name: 'Alexander Albon', code: 'ALB' },
    ],
    position: targetTeam.position.toString().padStart(2, '0'),
    points: targetTeam.points.toString(),
    wins: targetTeam.wins?.toString() || '0',
    podiums: targetTeam.podiums?.toString() || '0',
    poles: targetTeam.poles?.toString() || '0',
    teamColor: targetTeam.team_colour
      ? `#${targetTeam.team_colour}`
      : '#1868DB',
    teamImageUrl: require('../assets/imgWidgets/teams/williams.png'), // Williams image
  };
};
