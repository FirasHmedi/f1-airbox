/**
 * F1 App Constants
 * Centralized constants used across the application
 */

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
