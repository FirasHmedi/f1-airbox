import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_ID_KEY = 'f1_games_user_id';

/**
 * Generate a random user ID
 * @returns A random 8-character alphanumeric string
 */
const generateUserId = (): string => {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * Get the current user ID, creating one if it doesn't exist
 * @returns The user ID
 */
export const getUserId = async (): Promise<string> => {
  try {
    let userId = await AsyncStorage.getItem(USER_ID_KEY);

    if (!userId) {
      userId = generateUserId();
      await AsyncStorage.setItem(USER_ID_KEY, userId);
    }

    return userId;
  } catch (error) {
    console.error('Failed to get user ID:', error);
    // Fallback to a new ID if storage fails
    return generateUserId();
  }
};

/**
 * Reset the user ID (for testing purposes)
 */
export const resetUserId = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(USER_ID_KEY);
  } catch (error) {
    console.error('Failed to reset user ID:', error);
  }
};
