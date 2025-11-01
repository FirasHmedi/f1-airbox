/**
 * User Service
 * Handles user generation using Android device ID and persistent storage
 * Creates unique user identity that persists across app sessions using device ID
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { get, ref, set } from 'firebase/database';
import { database } from '../config/firebase';
import { getUserId } from './userIdService';

// User interface
export interface User {
  id: string;
  name: string;
  createdAt: string;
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
 * Create a new user with Android device ID
 */
const createRandomUser = async (): Promise<User> => {
  const userName = generateUserName();
  const userId = await getUserId(); // Use Android device ID

  return {
    id: userId,
    name: userName,
    createdAt: Date.now(), // Numeric timestamp for consistency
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
 * Check if user exists in Firebase database by device ID
 */
const checkUserExistsInFirebase = async (
  deviceId: string
): Promise<boolean> => {
  try {
    const userRef = ref(database, `users/${deviceId}`);
    const snapshot = await get(userRef);
    return snapshot.exists();
  } catch (error) {
    console.error('❌ Failed to check user existence in Firebase:', error);
    return false;
  }
};

/**
 * Save user to Firebase database
 */
const saveUserToFirebase = async (user: User): Promise<void> => {
  try {
    const userRef = ref(database, `users/${user.id}`);
    await set(userRef, {
      id: user.id,
      name: user.name,
      createdAt: user.createdAt,
    });
    console.log('✅ User data saved to Firebase');
  } catch (error) {
    console.error('❌ Failed to save user to Firebase:', error);
    throw new Error('Failed to save user to Firebase');
  }
};

/**
 * Load user from Firebase database
 */
const loadUserFromFirebase = async (deviceId: string): Promise<User | null> => {
  try {
    const userRef = ref(database, `users/${deviceId}`);
    const snapshot = await get(userRef);

    if (snapshot.exists()) {
      const userData = snapshot.val() as User;
      console.log('✅ User data loaded from Firebase');
      return userData;
    }
    return null;
  } catch (error) {
    console.error('❌ Failed to load user from Firebase:', error);
    return null;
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
   * Loads existing user from local storage or Firebase, or creates a new one
   */
  async initialize(): Promise<User> {
    if (this.isInitialized && this.currentUser) {
      return this.currentUser;
    }

    try {
      // First try to load from local storage
      let user = await loadUserFromStorage();

      if (!user) {
        // If not in local storage, check Firebase
        console.log('🔍 Checking Firebase for existing user...');
        const deviceId = await getUserId();
        const existsInFirebase = await checkUserExistsInFirebase(deviceId);

        if (existsInFirebase) {
          // User exists in Firebase, load from there
          console.log('👤 User exists in Firebase, loading...');
          user = await loadUserFromFirebase(deviceId);

          if (user) {
            // Save to local storage for faster access next time
            await saveUserToStorage(user);
          }
        }

        // If still no user, create a new one
        if (!user) {
          console.log('🆕 Creating new user with Android device ID...');
          user = await createRandomUser();
          await saveUserToStorage(user);
          // Save to Firebase
          await saveUserToFirebase(user);
        }
      } else {
        console.log('👤 Loaded existing user from local storage');

        // Check if user still exists in Firebase (for data consistency)
        const deviceId = await getUserId();
        const existsInFirebase = await checkUserExistsInFirebase(deviceId);

        if (!existsInFirebase) {
          // User not in Firebase, save it
          console.log('💾 User not in Firebase, syncing...');
          await saveUserToFirebase(user);
        }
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
   * Generate a new user with Android device ID and save it
   */
  async generateNewUser(): Promise<User> {
    try {
      console.log('🔄 Generating new user with Android device ID...');
      const newUser = await createRandomUser();
      newUser.hasSetUsername = true; // Mark that user has explicitly chosen this username
      await saveUserToStorage(newUser);
      await saveUserToFirebase(newUser); // Save to Firebase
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

      await saveUserToStorage(updatedUser);
      await saveUserToFirebase(updatedUser); // Update in Firebase
      this.currentUser = updatedUser;
      return updatedUser;
    } catch (error) {
      console.error('❌ Failed to update user name:', error);
      throw new Error('Failed to update user name');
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
  getUserDisplayInfo(): { id: string; name: string } | null {
    if (!this.currentUser) return null;

    return {
      id: this.currentUser.id,
      name: this.currentUser.name,
    };
  }
}

// Export singleton instance
export const userService = new UserService();
export default userService;
