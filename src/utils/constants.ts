/**
 * F1 App Constants
 * Centralized constants used across the application
 */

import dataJson from '../assets/data.json';

// API Configuration
export const API_CONFIG = {
  LIVE_F1_BASE_URL: 'https://live.f1api.dev',
  OPENF1_BASE_URL: 'https://api.openf1.org/v1',
  REQUEST_TIMEOUT: 10000, // 10 seconds
  SIMULATED_DELAY: 1000, // 1 second
} as const;

// F1 Season Information
export const F1_SEASON = {
  CURRENT_YEAR: 2025,
  TOTAL_RACES: 24,
  POINTS_SYSTEM: {
    FIRST: 25,
    SECOND: 18,
    THIRD: 15,
    FOURTH: 12,
    FIFTH: 10,
    SIXTH: 8,
    SEVENTH: 6,
    EIGHTH: 4,
    NINTH: 2,
    TENTH: 1,
  },
} as const;

// UI Constants
export const UI_CONFIG = {
  CARD_BORDER_RADIUS: 16,
  CARD_MARGIN: 16,
  CARD_PADDING: 16,
  TAB_BORDER_RADIUS: 30,
  HEADER_HEIGHT: 320,
} as const;

// Fallback Data Labels
export const FALLBACK_LABELS = {
  NOT_FETCHED: 'Not fetched',
  LOADING: 'Loading...',
  NO_DATA: 'No data available',
  ERROR: 'Error loading data',
} as const;

// Driver nationality flags mapping (using exact API names)
export const DRIVER_FLAGS: { [key: string]: string } = {
  'Max Verstappen': '🇳🇱',
  'Lando Norris': '🇬🇧',
  'Oscar Piastri': '🇦🇺',
  'George Russell': '🇬🇧',
  'Charles Leclerc': '🇲🇨',
  'Lewis Hamilton': '🇬🇧',
  'Andrea Kimi Antonelli': '🇮🇹',
  'Alex Albon': '🇹🇭',
  'Isack Hadjar': '🇫🇷',
  'Nico Hulkenberg': '🇩🇪',
  'Sergio Pérez': '🇲🇽',
  'Carlos Sainz': '🇪🇸',
  'Fernando Alonso': '🇪🇸',
  'Lance Stroll': '🇨🇦',
  'Pierre Gasly': '🇫🇷',
  'Esteban Ocon': '🇫🇷',
  'Logan Sargeant': '🇺🇸',
  'Daniel Ricciardo': '🇦🇺',
  'Yuki Tsunoda': '🇯🇵',
  'Valtteri Bottas': '🇫🇮',
  'Zhou Guanyu': '🇨🇳',
  'Kevin Magnussen': '🇩🇰',
  'Liam Lawson': '🇳🇿',
  'Gabriel Bortoleto': '🇧🇷',
  'Oliver Bearman': '🇬🇧',
  'Franco Colapinto': '🇦🇷',
  'Jack Doohan': '🇦🇺',
} as const;

// F1 Driver Quotes
export const F1_QUOTES = [
  {
    driver: 'Ayrton Senna',
    quote:
      "If you no longer go for a gap that exists, you're no longer a racing driver.",
    context: 'After the controversial clash with Prost in 1990',
  },
  {
    driver: 'Ayrton Senna',
    quote: 'Being second is to be the first of the ones who lose.',
  },
  {
    driver: 'Ayrton Senna',
    quote: 'You commit yourself to such a level where there is no compromise.',
  },
  {
    driver: 'Lewis Hamilton',
    quote: 'Still I Rise.',
    context: 'His personal motto, tattooed and often mentioned after adversity',
  },
  {
    driver: 'Lewis Hamilton',
    quote: "I'm not designed to come second or third… I'm designed to win.",
  },
  {
    driver: 'Lewis Hamilton',
    quote:
      'The way I drive, the way I handle a car, is an expression of my inner feelings.',
  },
  {
    driver: 'Lewis Hamilton',
    quote: "When you're not training, someone else is.",
  },
  {
    driver: 'Michael Schumacher',
    quote: 'Once something is a passion, the motivation is there.',
  },
  {
    driver: 'Michael Schumacher',
    quote:
      "You win a race, it's history. You win a championship, it changes your life.",
  },
  {
    driver: 'Michael Schumacher',
    quote:
      "You don't expect to be at the top of the mountain the day you start climbing.",
  },
  {
    driver: 'Max Verstappen',
    quote:
      "When I'm in the car, I forget everything else. It's just me and the machine.",
  },
  {
    driver: 'Max Verstappen',
    quote: "They are so slow, it's unbelievable!",
  },
  {
    driver: 'Max Verstappen',
    quote: 'We can all be world champions if we had the best car.',
    context: 'On criticism about car performance',
  },
  {
    driver: 'Kimi Räikkönen',
    quote: "Just leave me alone, I know what I'm doing",
  },
  {
    driver: 'Kimi Räikkönen',
    quote: 'Bwoah',
  },
  {
    driver: 'Daniel Ricciardo',
    quote: "Sometimes you've just got to lick the stamp and send it.",
  },
  {
    driver: 'Niki Lauda',
    quote: 'There is no such thing as luck, only good preparation.',
  },
  {
    driver: 'Sebastian Vettel',
    quote:
      'I get the same feeling driving a car as I did when I was 5 years old with my go-kart.',
  },
  {
    driver: 'Sebastian Vettel',
    quote: 'I have no idols. I admire work, dedication, and competence.',
  },
  {
    driver: 'Charles Leclerc',
    quote: "I'm stupid",
  },
  {
    driver: 'Fernando Alonso',
    quote:
      'You must always strive to be the best, but never believe that you are.',
  },
  {
    driver: 'Fernando Alonso',
    quote: 'All the time you have to leave the space',
  },
  {
    driver: 'Fernando Alonso',
    quote: 'GP2 Engine, GP2... ARGHHH!',
  },
  {
    driver: 'Fernando Alonso',
    quote: 'KARMA',
  },
] as const;

// F1 Constructor Colors (safe, non-copyrighted approach)
export const CONSTRUCTOR_COLORS: { [key: string]: string } = {
  'McLaren Formula 1 Team': '#FF8000', // Orange
  'Mercedes Formula 1 Team': '#00D2BE', // Teal
  'Scuderia Ferrari': '#DC143C', // Ferrari Red
  'Red Bull Racing': '#1E41CE', // Blue
  'Williams Racing': '#005AFF', // Blue
  'RB F1 Team': '#6692FF', // Light Blue
  'Aston Martin F1 Team': '#006F62', // Green
  'Sauber F1 Team': '#9B0000', // Red
  'Haas F1 Team': '#FFFFFF', // White
  'Alpine F1 Team': '#FF87BC', // Pink
} as const;

// F1 Team Colors for UI elements (circular backgrounds, etc.)
export const TEAM_COLORS: { [key: string]: string } = {
  // Full team names (from API)
  'McLaren Formula 1 Team': '#FF8000', // Orange
  'Mercedes Formula 1 Team': '#00D2BE', // Teal
  'Scuderia Ferrari': '#DC143C', // Ferrari Red
  'Red Bull Racing': '#1E41CE', // Blue
  'Williams Racing': '#005AFF', // Blue
  'RB F1 Team': '#6692FF', // Light Blue
  'Aston Martin F1 Team': '#006F62', // Green
  'Sauber F1 Team': '#07c00f', // Red
  'Haas F1 Team': '#9c9fa2', // White
  'Alpine F1 Team': '#00a1e8', // Pink
  // Short team names (from fallback data)
  McLaren: '#FF8000', // Orange
  Mercedes: '#00D2BE', // Teal
  Ferrari: '#DC143C', // Ferrari Red
  Williams: '#005AFF', // Blue
  'Racing Bulls': '#6692FF', // Light Blue
  'Aston Martin': '#006F62', // Green
  Sauber: '#07c00f', // Red
  Haas: '#9c9fa2', // White
  Alpine: '#00a1e8', // Pink
} as const;

// F1 Team Logo Mapping
export const TEAM_LOGOS: { [key: string]: any } = {
  // Full team names (from API)
  'McLaren Formula 1 Team': require('../assets/team_logos/mclaren.png'),
  'Mercedes Formula 1 Team': require('../assets/team_logos/merc.png'),
  'Scuderia Ferrari': require('../assets/team_logos/ferrari.png'),
  'Red Bull Racing': require('../assets/team_logos/redbull.png'),
  'Williams Racing': require('../assets/team_logos/williams.png'),
  'RB F1 Team': require('../assets/team_logos/racing_bulls.png'),
  'Aston Martin F1 Team': require('../assets/team_logos/aston.png'),
  'Sauber F1 Team': require('../assets/team_logos/kick.png'), // Using Kick Sauber logo
  'Haas F1 Team': require('../assets/team_logos/haas.png'),
  'Alpine F1 Team': require('../assets/team_logos/alpine.png'),
  // Short team names (from fallback data)
  McLaren: require('../assets/team_logos/mclaren.png'),
  Mercedes: require('../assets/team_logos/merc.png'),
  Ferrari: require('../assets/team_logos/ferrari.png'),
  Williams: require('../assets/team_logos/williams.png'),
  'Racing Bulls': require('../assets/team_logos/racing_bulls.png'),
  'Aston Martin': require('../assets/team_logos/aston.png'),
  Sauber: require('../assets/team_logos/kick.png'),
  Haas: require('../assets/team_logos/haas.png'),
  Alpine: require('../assets/team_logos/alpine.png'),
} as const;

// F1 Driver Logo Mapping
export const DRIVER_LOGOS: { [key: string]: any } = {
  'Max Verstappen': require('../assets/drivers_logos/max.png'),
  'Lando Norris': require('../assets/drivers_logos/norris.png'),
  'Oscar Piastri': require('../assets/drivers_logos/piastri.png'),
  'George Russell': require('../assets/drivers_logos/russel.png'),
  'Charles Leclerc': require('../assets/drivers_logos/leclerc.png'),
  'Lewis Hamilton': require('../assets/drivers_logos/lewis.png'),
  'Andrea Kimi Antonelli': require('../assets/drivers_logos/kimi.png'),
  'Alex Albon': require('../assets/drivers_logos/albon.png'),
  'Isack Hadjar': require('../assets/drivers_logos/hadjar.png'),
  'Nico Hulkenberg': require('../assets/drivers_logos/hulk.png'),
  'Sergio Pérez': require('../assets/drivers_logos/max.png'), // Using Max as placeholder
  'Carlos Sainz': require('../assets/drivers_logos/sainz.png'),
  'Fernando Alonso': require('../assets/drivers_logos/alonso.png'),
  'Lance Stroll': require('../assets/drivers_logos/stroll.png'),
  'Pierre Gasly': require('../assets/drivers_logos/gasly.png'),
  'Esteban Ocon': require('../assets/drivers_logos/ocon.png'),
  'Logan Sargeant': require('../assets/drivers_logos/albon.png'), // Using Albon as placeholder
  'Daniel Ricciardo': require('../assets/drivers_logos/max.png'), // Using Max as placeholder
  'Yuki Tsunoda': require('../assets/drivers_logos/yuki.png'),
  'Valtteri Bottas': require('../assets/drivers_logos/max.png'), // Using Max as placeholder
  'Zhou Guanyu': require('../assets/drivers_logos/max.png'), // Using Max as placeholder
  'Kevin Magnussen': require('../assets/drivers_logos/hulk.png'), // Using Hulkenberg as placeholder
  'Liam Lawson': require('../assets/drivers_logos/liam.png'),
  'Gabriel Bortoleto': require('../assets/drivers_logos/bortoleto.png'),
  'Oliver Bearman': require('../assets/drivers_logos/oliver.png'),
  'Franco Colapinto': require('../assets/drivers_logos/colapinto.png'),
  'Jack Doohan': require('../assets/drivers_logos/max.png'), // Using Max as placeholder
} as const;

// Widget Driver Images - Using imgWidgets
export const WIDGET_DRIVER_IMAGES: { [key: string]: any } = {
  // Current drivers from data.json standings
  'Oscar Piastri': require('../assets/imgWidgets/drivers/oscar.png'),
  'Lando Norris': require('../assets/imgWidgets/drivers/norris.png'),
  'Max Verstappen': require('../assets/imgWidgets/drivers/max.png'),
  'George Russell': require('../assets/imgWidgets/drivers/russel.png'),
  'Charles Leclerc': require('../assets/imgWidgets/drivers/charles.png'),
  'Lewis Hamilton': require('../assets/imgWidgets/drivers/lewis.png'),
  'Kimi Antonelli': require('../assets/imgWidgets/drivers/kimi_.png'),
  'Alex Albon': require('../assets/imgWidgets/drivers/albon.png'),
  'Isack Hadjar': require('../assets/imgWidgets/drivers/isack.png'),
  'Nico Hulkenberg': require('../assets/imgWidgets/drivers/nico.png'),
  'Lance Stroll': require('../assets/imgWidgets/drivers/stroll.png'),
  'Carlos Sainz': require('../assets/imgWidgets/drivers/carlos.png'),
  'Liam Lawson': require('../assets/imgWidgets/drivers/liam.png'),
  'Fernando Alonso': require('../assets/imgWidgets/drivers/alonso.png'),
  'Esteban Ocon': require('../assets/imgWidgets/drivers/ocon.png'),
  'Pierre Gasly': require('../assets/imgWidgets/drivers/gasly.png'),
  'Yuki Tsunoda': require('../assets/imgWidgets/drivers/yuki.png'),
  'Gabriel Bortoleto': require('../assets/imgWidgets/drivers/gabriel.png'),
  'Oliver Bearman': require('../assets/imgWidgets/drivers/ollie.png'),
  'Franco Colapinto': require('../assets/imgWidgets/drivers/colapinto.png'),
  'Jack Doohan': require('../assets/imgWidgets/drivers/jack.png'),
} as const;

// Widget Team Images - Using imgWidgets
export const WIDGET_TEAM_IMAGES: { [key: string]: any } = {
  // Current teams from data.json standings
  'McLaren Formula 1 Team': require('../assets/imgWidgets/teams/mclearn.png'),
  'Mercedes Formula 1 Team': require('../assets/imgWidgets/teams/mercedes.png'),
  'Scuderia Ferrari': require('../assets/imgWidgets/teams/ferrari.png'),
  'Red Bull Racing': require('../assets/imgWidgets/teams/redbull.png'),
  'Williams Racing': require('../assets/imgWidgets/teams/williams.png'),
  'RB F1 Team': require('../assets/imgWidgets/teams/rb.png'),
  'Aston Martin F1 Team': require('../assets/imgWidgets/teams/aston.png'),
  'Sauber F1 Team': require('../assets/imgWidgets/teams/sauber.png'),
  'Haas F1 Team': require('../assets/imgWidgets/teams/haas.png'),
  'Alpine F1 Team': require('../assets/imgWidgets/teams/alpine.png'),
  // Short team names from data.json widgets
  McLaren: require('../assets/imgWidgets/teams/mclearn.png'),
  Mercedes: require('../assets/imgWidgets/teams/mercedes.png'),
  Ferrari: require('../assets/imgWidgets/teams/ferrari.png'),
  Williams: require('../assets/imgWidgets/teams/williams.png'),
  'Racing Bulls': require('../assets/imgWidgets/teams/rb.png'),
  'Aston Martin': require('../assets/imgWidgets/teams/aston.png'),
  Sauber: require('../assets/imgWidgets/teams/sauber.png'),
  Haas: require('../assets/imgWidgets/teams/haas.png'),
  Alpine: require('../assets/imgWidgets/teams/alpine.png'),
} as const;

// Circuit Image Mapping
export const CIRCUIT_IMAGES: { [key: string]: any } = {
  // Available circuit images from tracks_pics folder
  Singapore: require('../assets/tracks_pics/singapore.png'),
  Austin: require('../assets/tracks_pics/austin.png'),
  'Mexico City': require('../assets/tracks_pics/mexico.png'),
  Interlagos: require('../assets/tracks_pics/brazil.png'),
  'Las Vegas': require('../assets/tracks_pics/lasvegas.png'),
  Lusail: require('../assets/tracks_pics/qatar.png'),
  'Yas Marina': require('../assets/tracks_pics/abudhabi.png'),

  // Fallback for circuits without specific images (using Singapore as default)
  Melbourne: require('../assets/tracks_pics/singapore.png'),
  Shanghai: require('../assets/tracks_pics/singapore.png'),
  Suzuka: require('../assets/tracks_pics/singapore.png'),
  Sakhir: require('../assets/tracks_pics/singapore.png'),
  Jeddah: require('../assets/tracks_pics/singapore.png'),
  Miami: require('../assets/tracks_pics/singapore.png'),
  Imola: require('../assets/tracks_pics/singapore.png'),
  'Monte Carlo': require('../assets/tracks_pics/singapore.png'),
  Catalunya: require('../assets/tracks_pics/singapore.png'),
  Montreal: require('../assets/tracks_pics/singapore.png'),
  Spielberg: require('../assets/tracks_pics/singapore.png'),
  Silverstone: require('../assets/tracks_pics/singapore.png'),
  'Spa-Francorchamps': require('../assets/tracks_pics/singapore.png'),
  Hungaroring: require('../assets/tracks_pics/singapore.png'),
  Zandvoort: require('../assets/tracks_pics/singapore.png'),
  Monza: require('../assets/tracks_pics/singapore.png'),
  Baku: require('../assets/tracks_pics/singapore.png'),
} as const;

// Get circuit image by circuit short name with fallback logic
export const getCircuitImage = (circuitShortName: string): any => {
  // Handle null/undefined/empty strings
  if (!circuitShortName) {
    return CIRCUIT_IMAGES.Singapore;
  }

  // Try exact match first
  if (CIRCUIT_IMAGES[circuitShortName]) {
    return CIRCUIT_IMAGES[circuitShortName];
  }

  // Try case-insensitive match
  const normalizedName = circuitShortName.trim();
  const matchingKey = Object.keys(CIRCUIT_IMAGES).find(
    key => key.toLowerCase() === normalizedName.toLowerCase()
  );

  if (matchingKey) {
    return CIRCUIT_IMAGES[matchingKey];
  }

  // Default fallback to Singapore
  return CIRCUIT_IMAGES.Singapore;
};

// HomeScreen Mock Data
export const MOCK_RACE_SCHEDULE = {
  race: 'BAHRAIN',
  location: 'SAKHIR',
  dateRange: '03 - 05 MAR',
  raceNumber: '06',
  raceDay: '30 APR 03:30 AM',
  circuitImageUrl: getCircuitImage('Singapore'),
  sessions: [
    {
      date: '20',
      day: 'FRI',
      title: 'Practice 1',
      time: '03:30 AM - 04:30 AM',
    },
    {
      date: '20',
      day: 'FRI',
      title: 'Qualifying 1',
      time: '03:30 AM - 04:30 AM',
    },
    {
      date: '21',
      day: 'SAT',
      title: 'Practice 2',
      time: '03:30 AM - 04:30 AM',
    },
    {
      date: '21',
      day: 'SAT',
      title: 'Sprint',
      time: '03:30 AM - 04:30 AM',
    },
  ],
} as const;

// Get Ferrari team data from data.json or use fallback
const ferrariTeamData = dataJson.widgets?.teams?.find(
  (team: any) => team.name === 'Ferrari' || team.name === 'Scuderia Ferrari'
);

export const MOCK_TEAM_DATA = ferrariTeamData
  ? {
      teamName: ferrariTeamData.name,
      teamCar: ferrariTeamData.car_name || 'SF-25',
      drivers: ferrariTeamData.teammates_names?.map((name: string) => ({
        name: name,
        code: name
          .split(' ')
          .map(n => n[0])
          .join(''),
      })) || [
        { name: 'Charles Leclerc', code: 'LEC' },
        { name: 'Lewis Hamilton', code: 'HAM' },
      ],
      position: ferrariTeamData.position?.toString().padStart(2, '0') || '03',
      points: ferrariTeamData.points?.toString() || '286',
      wins: ferrariTeamData.wins?.toString() || '0',
      podiums: ferrariTeamData.podiums?.toString() || '5',
      poles: ferrariTeamData.poles?.toString() || '1',
      teamColor: ferrariTeamData.team_colour
        ? `#${ferrariTeamData.team_colour}`
        : 'red',
      teamImageUrl: require('../assets/img/sf250.jpg'),
    }
  : ({
      teamName: 'Ferrari',
      teamCar: 'SF-25',
      drivers: [
        { name: 'Charles Leclerc', code: 'LEC' },
        { name: 'Lewis Hamilton', code: 'HAM' },
      ],
      position: '03',
      points: '286',
      wins: '0',
      podiums: '5',
      poles: '1',
      teamColor: 'red',
      teamImageUrl: require('../assets/img/sf250.jpg'),
    } as const);

// Get Charles Leclerc driver data from data.json or use fallback
const leclercDriverData = dataJson.widgets?.drivers?.find(
  (driver: any) => driver.name === 'Charles Leclerc'
);

export const MOCK_DRIVER_DATA = leclercDriverData
  ? {
      DriverName: leclercDriverData.name,
      DriverNumber: leclercDriverData.driver_number?.toString() || '16',
      TeamName: leclercDriverData.team,
      position: leclercDriverData.position?.toString().padStart(2, '0') || '03',
      points: leclercDriverData.points?.toString() || '286',
      wins: leclercDriverData.wins?.toString() || '0',
      podiums: leclercDriverData.podiums?.toString() || '5',
      poles: leclercDriverData.poles?.toString() || '1',
      DriverColor: leclercDriverData.team_colour
        ? `#${leclercDriverData.team_colour}`
        : '#ED1131',
      driverImageUrl: require('../assets/img/alex-albon.jpg'),
    }
  : ({
      DriverName: 'ALB',
      DriverNumber: '23',
      TeamName: 'Williams',
      position: '03',
      points: '286',
      wins: '0',
      podiums: '5',
      poles: '1',
      DriverColor: '#0066CA',
      driverImageUrl: require('../assets/img/alex-albon.jpg'),
    } as const);

export const MOCK_LEGEND_DRIVER_DATA = {
  legendFirstName: 'Aryton',
  legendLastName: 'SENNA',
  nbWdc: '3',
  careerPoints: '3094',
  wins: '53',
  podiums: '126',
  poles: '69',
  legendColor: 'gold',
  legendImageUrl: require('../assets/imgWidgets/legend/senna_.png'),
} as const;

// Multiple legend drivers for dynamic widget selection
export const LEGEND_DRIVERS = [
  {
    id: 'senna',
    legendFirstName: 'Ayrton',
    legendLastName: 'SENNA',
    nbWdc: '3',
    careerPoints: '3094',
    wins: '53',
    podiums: '126',
    poles: '69',
    legendColor: 'gold',
    legendImageUrl: require('../assets/img/senna.jpg'),
  },
  {
    id: 'schumacher',
    legendFirstName: 'Michael',
    legendLastName: 'SCHUMACHER',
    nbWdc: '7',
    careerPoints: '1566',
    wins: '91',
    podiums: '155',
    poles: '68',
    legendColor: 'gold',
    legendImageUrl: require('../assets/img/senna.jpg'), // Using Ferrari image as placeholder
  },
  {
    id: 'hamilton',
    legendFirstName: 'Lewis',
    legendLastName: 'HAMILTON',
    nbWdc: '7',
    careerPoints: '4639',
    wins: '103',
    podiums: '197',
    poles: '104',
    legendColor: 'gold',
    legendImageUrl: require('../assets/img/senna.jpg'), // Using Ferrari image as placeholder
  },
  {
    id: 'prost',
    legendFirstName: 'Alain',
    legendLastName: 'PROST',
    nbWdc: '4',
    careerPoints: '768.5',
    wins: '51',
    podiums: '106',
    poles: '33',
    legendColor: 'gold',
    legendImageUrl: require('../assets/img/senna.jpg'), // Using Ferrari image as placeholder
  },
  {
    id: 'fangio',
    legendFirstName: 'Juan Manuel',
    legendLastName: 'FANGIO',
    nbWdc: '5',
    careerPoints: '277.64',
    wins: '24',
    podiums: '35',
    poles: '29',
    legendColor: 'gold',
    legendImageUrl: require('../assets/img/senna.jpg'), // Using Ferrari image as placeholder
  },
] as const;

export const MOCK_LEGEND_TEAM_DATA = {
  legendTeamName: 'FERRARI',
  nbWdc: '15',
  nbWcc: '16',
  wins: '247',
  podiums: '829',
  poles: '254',
  legendTeamColor: 'red',
  legendTeamImageUrl: require('../assets/imgWidgets/legendTeams/ferrari.png'),
} as const;

// Multiple legend teams for dynamic widget selection
export const LEGEND_TEAMS = [
  {
    id: 'ferrari',
    legendTeamName: 'FERRARI',
    nbWdc: '15',
    nbWcc: '16',
    wins: '250',
    podiums: '621',
    poles: '590',
    legendTeamColor: 'red',
    legendTeamImageUrl: require('../assets/img/ferrari.jpg'),
  },
  {
    id: 'mclaren',
    legendTeamName: 'MCLAREN',
    nbWdc: '8',
    nbWcc: '8',
    wins: '184',
    podiums: '493',
    poles: '159',
    legendTeamColor: 'orange',
    legendTeamImageUrl: require('../assets/img/ferrari.jpg'), // Using Ferrari image as placeholder
  },
  {
    id: 'williams',
    legendTeamName: 'WILLIAMS',
    nbWdc: '9',
    nbWcc: '9',
    wins: '114',
    podiums: '313',
    poles: '128',
    legendTeamColor: 'blue',
    legendTeamImageUrl: require('../assets/img/ferrari.jpg'), // Using Ferrari image as placeholder
  },
  {
    id: 'mercedes',
    legendTeamName: 'MERCEDES',
    nbWdc: '8',
    nbWcc: '8',
    wins: '125',
    podiums: '284',
    poles: '111',
    legendTeamColor: 'silver',
    legendTeamImageUrl: require('../assets/img/ferrari.jpg'), // Using Ferrari image as placeholder
  },
  {
    id: 'redbull',
    legendTeamName: 'RED BULL',
    nbWdc: '6',
    nbWcc: '5',
    wins: '118',
    podiums: '263',
    poles: '102',
    legendTeamColor: 'blue',
    legendTeamImageUrl: require('../assets/img/ferrari.jpg'), // Using Ferrari image as placeholder
  },
] as const;

export const MOCK_QUOTE_DATA = {
  text:
    F1_QUOTES.find(quote => quote.driver === 'Ayrton Senna')?.quote ||
    "If you no longer go for a gap that exists, you're no longer a racing driver",
  driverName: 'Ayrton Senna',
} as const;

export const MOCK_IMAGE_DATA = {
  imageUrl: require('../assets/imgWidgets/wall/wall1.jpg'),
} as const;

// Privacy Policy Content
export const PRIVACY_POLICY_CONTENT = {
  title: 'Airbox - Privacy Policy',
  lastUpdated: 'Octobre 2025',
  contactEmail: 'fwidgi@gmail.com',
  content: `Airbox is an unofficial Android app and is not associated in any way with the Formula 1 companies. F1, FORMULA ONE, FORMULA 1, FIA FORMULA ONE WORLD CHAMPIONSHIP, GRAND PRIX and related marks are trade marks of Formula One Licensing BV.

Airbox is a fan-made Android application. Live data is used for non-commercial, fair use. All live data is available free of charge.

All product, teams and company names are trademarks™ or registered® trademarks of their respective holders. Use of them does not imply any affiliation with or endorsement by them.

Any product names, logos, brands, and other trademarks or images featured or referred to within the app are the property of their respective trademark holders. These trademark holders are not affiliated with Airbox. They do not sponsor or endorse Airbox.

Data Collection & Privacy
The app does not collect or store any user data or information.

Third-Party Services
No third parties are used to collect or store data or analytics, and no services that may be used to identify or track you are used in this offering. No other services get access to the app or your data.

Personal Information
This app does not ask for any information that can be used to identify you.

Additional Information
This privacy policy is designed to be transparent about our data practices. We believe in user privacy and have designed our app to minimize data collection while providing the best possible experience.

If you have any questions or concerns about this privacy policy, please don't hesitate to contact us. We are committed to addressing any privacy-related inquiries promptly and thoroughly.

Updates to This Policy
We may update this privacy policy from time to time. When we do, we will notify users through the app or other appropriate means. Continued use of the app after any changes constitutes acceptance of the updated policy.`,
} as const;
