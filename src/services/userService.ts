/**
 * User Service
 * Handles random user generation and persistent storage
 * Creates unique user identity that persists across app sessions
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// User interface
export interface User {
  id: string;
  name: string;
  createdAt: string;
  avatar?: string;
}

// Storage key for user data
const USER_STORAGE_KEY = 'f1_widgi_user_data';

// F1-themed names for random generation (max 15 chars)
const F1_THEMED_NAMES = [
  'Speed Demon',
  'Pit Legend',
  'Checkered',
  'Racing',
  'Turbo',
  'Formula Fan',
  'Track Master',
  'Rocket',
  'Speed King',
  'Pit Crew',
  'Rookie',
  'Track Titan',
  'Speedster',
  'Rebel',
  'Pit Pro',
  'Warrior',
  'Machine',
  'Racer',
  'Pit Stop',
  'Legend',
  'Bullet',
  'Rival',
  'Pit King',
  'Champion',
  'Thunder',
  'Chief',
  'Master',
  'Rocket',
  'Titan',
  'Rebel',
  'Pro',
  'Warrior',
  'Machine',
  'Racer',
  'Pro',
  'Legend',
  'Bullet',
  'Rival',
  'King',
  'Champion',
];

// F1 team names for additional variety (max 15 chars)
const F1_TEAM_NAMES = [
  'Ferrari Fan',
  'Red Bull',
  'Mercedes',
  'McLaren',
  'Alpine',
  'Aston',
  'AlphaTauri',
  'Alfa Romeo',
  'Haas Hero',
  'Williams',
  'Racing',
  'Force',
];

// Combine all name options
const ALL_NAMES = [...F1_THEMED_NAMES, ...F1_TEAM_NAMES];

// F1-themed avatars/emojis (more variety)
const F1_AVATARS = [
  '🏎️',
  '🏁',
  '🏆',
  '🥇',
  '🏅',
  '⚡',
  '🔥',
  '💨',
  '🚗',
  '🏃',
  '💪',
  '⭐',
  '🌟',
  '🎯',
  '🚀',
  '⚙️',
  '🔧',
  '🛠️',
  '⚡',
  '🔥',
  '💥',
  '🎪',
  '🎭',
  '🎨',
  '🎵',
  '🎶',
  '🎸',
  '🎺',
  '🎻',
  '🥁',
  '🎤',
  '🎧',
  '🎬',
  '🎮',
  '🕹️',
  '🎲',
  '🃏',
  '🀄',
  '🎴',
  '🎯',
  '🏹',
  '🎣',
  '🎪',
  '🎨',
  '🎭',
  '🎪',
  '🎨',
  '🎭',
  '🎪',
  '🎨',
  '🎭',
  '🎪',
  '🎨',
  '🎭',
  '🎪',
  '🎨',
  '🎭',
  '🎪',
  '🎨',
  '🎭',
];

/**
 * Generate a random user ID
 */
const generateUserId = (): string => {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substr(2, 9);
  return `f1_user_${timestamp}_${randomPart}`;
};

/**
 * Generate a random F1-themed username (max 15 chars)
 */
const generateUserName = (): string => {
  const randomName = ALL_NAMES[Math.floor(Math.random() * ALL_NAMES.length)];
  const randomNumber = Math.floor(Math.random() * 99) + 1;
  const fullName = `${randomName}${randomNumber}`;

  // Ensure max 15 characters
  return fullName.length > 15 ? fullName.substring(0, 15) : fullName;
};

/**
 * Generate a random avatar
 */
const generateAvatar = (): string => {
  return F1_AVATARS[Math.floor(Math.random() * F1_AVATARS.length)];
};

/**
 * Create a new random user
 */
const createRandomUser = (): User => {
  return {
    id: generateUserId(),
    name: generateUserName(),
    createdAt: new Date().toISOString(),
    avatar: generateAvatar(),
  };
};

/**
 * Save user data to device storage
 */
const saveUserToStorage = async (user: User): Promise<void> => {
  try {
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    console.log('✅ User data saved to device storage');
  } catch (error) {
    console.error('❌ Failed to save user data:', error);
    throw new Error('Failed to save user data to device');
  }
};

/**
 * Load user data from device storage
 */
const loadUserFromStorage = async (): Promise<User | null> => {
  try {
    const userData = await AsyncStorage.getItem(USER_STORAGE_KEY);
    if (userData) {
      const user = JSON.parse(userData) as User;
      console.log('✅ User data loaded from device storage');
      return user;
    }
    return null;
  } catch (error) {
    console.error('❌ Failed to load user data:', error);
    return null;
  }
};

/**
 * Clear user data from device storage
 */
const clearUserFromStorage = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(USER_STORAGE_KEY);
    console.log('✅ User data cleared from device storage');
  } catch (error) {
    console.error('❌ Failed to clear user data:', error);
    throw new Error('Failed to clear user data from device');
  }
};

/**
 * User Service Class
 */
class UserService {
  private currentUser: User | null = null;
  private isInitialized = false;

  /**
   * Initialize the user service
   * Loads existing user or creates a new one
   */
  async initialize(): Promise<User> {
    if (this.isInitialized && this.currentUser) {
      return this.currentUser;
    }

    try {
      // Try to load existing user
      let user = await loadUserFromStorage();

      if (!user) {
        // Create new user if none exists
        console.log('🆕 Creating new random user...');
        user = createRandomUser();
        await saveUserToStorage(user);
      } else {
        console.log('👤 Loaded existing user from storage');
      }

      this.currentUser = user;
      this.isInitialized = true;

      return user;
    } catch (error) {
      console.error('❌ Failed to initialize user service:', error);
      // Fallback: create a temporary user
      const fallbackUser = createRandomUser();
      this.currentUser = fallbackUser;
      this.isInitialized = true;
      return fallbackUser;
    }
  }

  /**
   * Get the current user
   */
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  /**
   * Generate a new random user and save it
   */
  async generateNewUser(): Promise<User> {
    try {
      console.log('🔄 Generating new random user...');
      const newUser = createRandomUser();
      await saveUserToStorage(newUser);
      this.currentUser = newUser;
      return newUser;
    } catch (error) {
      console.error('❌ Failed to generate new user:', error);
      throw new Error('Failed to generate new user');
    }
  }

  /**
   * Update user name
   */
  async updateUserName(newName: string): Promise<User> {
    if (!this.currentUser) {
      throw new Error('No current user to update');
    }

    try {
      const updatedUser: User = {
        ...this.currentUser,
        name: newName.trim(),
      };

      await saveUserToStorage(updatedUser);
      this.currentUser = updatedUser;
      return updatedUser;
    } catch (error) {
      console.error('❌ Failed to update user name:', error);
      throw new Error('Failed to update user name');
    }
  }

  /**
   * Update user avatar
   */
  async updateUserAvatar(newAvatar: string): Promise<User> {
    if (!this.currentUser) {
      throw new Error('No current user to update');
    }

    try {
      const updatedUser: User = {
        ...this.currentUser,
        avatar: newAvatar,
      };

      await saveUserToStorage(updatedUser);
      this.currentUser = updatedUser;
      return updatedUser;
    } catch (error) {
      console.error('❌ Failed to update user avatar:', error);
      throw new Error('Failed to update user avatar');
    }
  }

  /**
   * Reset user (clear and generate new)
   */
  async resetUser(): Promise<User> {
    try {
      await clearUserFromStorage();
      const newUser = await this.generateNewUser();
      return newUser;
    } catch (error) {
      console.error('❌ Failed to reset user:', error);
      throw new Error('Failed to reset user');
    }
  }

  /**
   * Check if user service is initialized
   */
  isReady(): boolean {
    return this.isInitialized && this.currentUser !== null;
  }

  /**
   * Get user display info for messaging
   */
  getUserDisplayInfo(): { id: string; name: string; avatar?: string } | null {
    if (!this.currentUser) return null;

    return {
      id: this.currentUser.id,
      name: this.currentUser.name,
      avatar: this.currentUser.avatar,
    };
  }
}

// Export singleton instance
export const userService = new UserService();
export default userService;
