/**
 * F1 App Types
 * Centralized type definitions used across the application
 */

// Base F1 Data Types
export type TeamItem = {
  id: string;
  name: string;
  car?: string;
  points: number;
};

export type DriverItem = {
  id: string;
  name: string;
  team: string;
  points: number;
};

export type UserSelections = {
  driver1?: DriverItem;
  driver2?: DriverItem;
  team?: TeamItem;
};

export type Quote = {
  driver: string;
  quote: string;
  context?: string;
  driverFlag: string;
  category: string;
};

// News Type
export type News = {
  title: string;
  date: string;
  author: string;
  content: string;
};

// Race Schedule and Countdown Types
export type PracticeTime = {
  session: string;
  date_start: string;
  date_end: string;
};

export type QualiTime = {
  date_start: string;
  date_end: string;
};

export type SprintTime = {
  date_start: string;
  date_end: string;
};

export type SprintQualiTime = {
  date_start: string;
  date_end: string;
};

export type RaceTime = {
  date_start: string;
  date_end: string;
};

export type RaceSchedule = {
  race_number: number;
  track_name: string;
  country: string;
  circuit_short_name: string;
  event_interval: string;
  practice_times: PracticeTime[];
  quali_time: QualiTime;
  sprint_time: SprintTime | null;
  sprint_quali_time?: SprintQualiTime;
  race_time: RaceTime;
};

// UI State Types
export type TabType = 'Teams' | 'Drivers' | 'Races' | 'News';

export type LoadingState = {
  isLoading: boolean;
  hasError: boolean;
  errorMessage?: string;
};

// API Response Wrapper
export type ApiResponse<T> = {
  data: T;
  success: boolean;
  error?: string;
};
