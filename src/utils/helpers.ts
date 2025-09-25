/**
 * F1 App Helper Functions
 * Utility functions used across the application
 */

import { API_CONFIG, FALLBACK_LABELS } from './constants';
import { ApiResponse } from './types';

/**
 * Simulates API delay for better UX
 */
export const simulateApiDelay = (
  delay: number = API_CONFIG.SIMULATED_DELAY,
): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, delay));
};

/**
 * Formats points display with proper styling
 */
export const formatPoints = (points: number, isApiData: boolean): string => {
  if (!isApiData) {
    return FALLBACK_LABELS.NOT_FETCHED;
  }
  return `${points} pts`;
};

/**
 * Formats race time for display
 */
export const formatRaceTime = (time: string): string => {
  return time;
};

/**
 * Formats date for display
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Creates a standardized API response
 */
export const createApiResponse = <T>(
  data: T,
  success: boolean = true,
  error?: string,
): ApiResponse<T> => ({
  data,
  success,
  error,
});

/**
 * Handles API errors consistently
 */
export const handleApiError = (error: unknown, context: string): never => {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';
  console.error(`API Error in ${context}:`, errorMessage);
  throw new Error(`${context}: ${errorMessage}`);
};

/**
 * Validates if data is from API or fallback
 */
export const isApiData = (dataLength: number): boolean => {
  return dataLength > 0;
};

/**
 * Truncates text to specified length
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

/**
 * Generates a unique ID for list items
 */
export const generateId = (prefix: string = 'item'): string => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Debounces function calls
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number,
): ((...args: Parameters<T>) => void) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};
