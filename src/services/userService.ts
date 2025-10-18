/**
 * User Service
 * Handles random user generation and persistent storage
 * Creates unique user identity that persists across app sessions
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import firebaseMessagingService from './firebaseMessagingService';

// User interface
export interface User {
  id: string;
  name: string;
  createdAt: string;
  avatar?: string;
  hasSetUsername?: boolean; // Track if user has explicitly set their username
}

// Storage key for user data
const USER_STORAGE_KEY = 'f1_widgi_user_data';

// F1-themed names for random generation (max 15 chars) - 50 names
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
  'Titan',
  'Pro',
  'King',
  'Speed Ace',
  'Track Hero',
  'Pit Boss',
  'Racing Star',
  'Speed Demon',
  'Track Legend',
  'Pit Master',
  'Racing Pro',
  'Speed King',
  'Track Ace',
  'Pit Star',
  'Racing Hero',
  'Speed Boss',
  'Track Pro',
  'Pit Ace',
  'Racing King',
  'Speed Star',
  'Track Boss',
  'Pit Hero',
  'Racing Ace',
];

// Use only F1-themed names (50 total)
const ALL_NAMES = F1_THEMED_NAMES;

// F1-themed vector icon names for avatars
const F1_AVATAR_ICON_NAMES = [
  'sports-motorsports', // F1 car
  'flag', // Checkered flag
  'emoji-events', // Trophy
  'workspace-premium', // Premium
  'star', // Star
  'flash-on', // Lightning
  'local-fire-department', // Fire
  'speed', // Speed
  'directions-car', // Car
  'directions-run', // Running
  'fitness-center', // Fitness
  'grade', // Grade
  'auto-awesome', // Sparkle
  'rocket-launch', // Rocket
  'settings', // Settings
  'build', // Build
  'construction', // Construction
  'sports-motorsports', // F1 car variant
  'flag', // Flag variant
  'emoji-events', // Trophy variant
  'workspace-premium', // Premium variant
  'star', // Star variant
  'flash-on', // Lightning variant
  'local-fire-department', // Fire variant
  'speed', // Speed variant
  'directions-car', // Car variant
  'directions-run', // Running variant
  'fitness-center', // Fitness variant
  'grade', // Grade variant
  'auto-awesome', // Sparkle variant
  'rocket-launch', // Rocket variant
  'settings', // Settings variant
  'build', // Build variant
  'construction', // Construction variant
  'sports-motorsports', // F1 car dark
  'flag', // Flag dark
  'emoji-events', // Trophy dark
  'workspace-premium', // Premium dark
  'star', // Star dark
  'flash-on', // Lightning dark
  'local-fire-department', // Fire dark
  'speed', // Speed dark
  'directions-car', // Car dark
  'directions-run', // Running dark
  'fitness-center', // Fitness dark
  'grade', // Grade dark
  'auto-awesome', // Sparkle dark
  'rocket-launch', // Rocket dark
  'settings', // Settings dark
  'build', // Build dark
  'construction', // Construction dark
  'sports-motorsports', // F1 car steel
  'flag', // Flag steel
  'emoji-events', // Trophy steel
  'workspace-premium', // Premium steel
  'star', // Star steel
  'flash-on', // Lightning steel
  'local-fire-department', // Fire steel
  'speed', // Speed steel
  'directions-car', // Car steel
  'directions-run', // Running steel
  'fitness-center', // Fitness steel
  'grade', // Grade steel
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
 * Generate a random avatar icon name
 */
const generateAvatar = (): string => {
  return F1_AVATAR_ICON_NAMES[
    Math.floor(Math.random() * F1_AVATAR_ICON_NAMES.length)
  ];
};

/**
 * Create a new random user
 */
const createRandomUser = async (): Promise<User> => {
  const userName = generateUserName();
  const userId = await firebaseMessagingService.createNewUser(userName);

  return {
    id: userId,
    name: userName,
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
        user = await createRandomUser();
        await saveUserToStorage(user);
      } else {
        console.log('👤 Loaded existing user from storage');
        // Update user in Firebase with existing data
        await firebaseMessagingService.createOrUpdateUser(user.id, user.name);
      }

      this.currentUser = user;
      this.isInitialized = true;

      return user;
    } catch (error) {
      console.error('❌ Failed to initialize user service:', error);
      // Fallback: create a temporary user
      const fallbackUser = await createRandomUser();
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
      const newUser = await createRandomUser();
      newUser.hasSetUsername = true; // Mark that user has explicitly chosen this username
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
        hasSetUsername: true, // Mark that user has explicitly set their username
      };

      // Update user in Firebase
      await firebaseMessagingService.createOrUpdateUser(
        updatedUser.id,
        updatedUser.name
      );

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
