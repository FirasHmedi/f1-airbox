/**
 * API Utility Functions
 * Helper functions for API operations
 */

/**
 * Validates API response
 */
export const validateApiResponse = (response: Response): void => {
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
};
