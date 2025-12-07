/**
 * F1 App Constants
 * Centralized constants used across the application
 */

// API Configuration
export const API_CONFIG = {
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
