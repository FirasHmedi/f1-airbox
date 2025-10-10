/**
 * User Service Tests
 * Tests for the user generation and persistence functionality
 */

import userService, { User } from '../userService';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

describe('UserService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset the service state
    userService.currentUser = null;
    userService.isInitialized = false;
  });

  describe('initialize', () => {
    it('should create a new user when none exists', async () => {
      const {
        getItem,
        setItem,
      } = require('@react-native-async-storage/async-storage');
      getItem.mockResolvedValue(null);

      const user = await userService.initialize();

      expect(user).toMatchObject({
        id: expect.stringMatching(/^f1_user_/),
        name: expect.stringMatching(/^[A-Za-z\s]+[0-9]+$/),
        createdAt: expect.any(String),
        avatar: expect.any(String),
      });

      expect(setItem).toHaveBeenCalledWith(
        'f1_widgi_user_data',
        JSON.stringify(user)
      );
      expect(userService.getCurrentUser()).toEqual(user);
      expect(userService.isReady()).toBe(true);
    });

    it('should load existing user from storage', async () => {
      const { getItem } = require('@react-native-async-storage/async-storage');
      const existingUser: User = {
        id: 'f1_user_existing',
        name: 'Test User123',
        createdAt: '2023-01-01T00:00:00.000Z',
        avatar: '🏎️',
      };
      getItem.mockResolvedValue(JSON.stringify(existingUser));

      const user = await userService.initialize();

      expect(user).toEqual(existingUser);
      expect(userService.getCurrentUser()).toEqual(existingUser);
      expect(userService.isReady()).toBe(true);
    });

    it('should handle storage errors gracefully', async () => {
      const { getItem } = require('@react-native-async-storage/async-storage');
      getItem.mockRejectedValue(new Error('Storage error'));

      const user = await userService.initialize();

      expect(user).toMatchObject({
        id: expect.stringMatching(/^f1_user_/),
        name: expect.any(String),
        createdAt: expect.any(String),
        avatar: expect.any(String),
      });
    });
  });

  describe('generateNewUser', () => {
    it('should create a new user and save it', async () => {
      const { setItem } = require('@react-native-async-storage/async-storage');

      const newUser = await userService.generateNewUser();

      expect(newUser).toMatchObject({
        id: expect.stringMatching(/^f1_user_/),
        name: expect.stringMatching(/^[A-Za-z\s]+[0-9]+$/),
        createdAt: expect.any(String),
        avatar: expect.any(String),
      });

      expect(setItem).toHaveBeenCalledWith(
        'f1_widgi_user_data',
        JSON.stringify(newUser)
      );
      expect(userService.getCurrentUser()).toEqual(newUser);
    });
  });

  describe('updateUserName', () => {
    it('should update user name and save to storage', async () => {
      const { setItem } = require('@react-native-async-storage/async-storage');

      // Initialize with a user first
      await userService.initialize();
      const currentUser = userService.getCurrentUser();
      expect(currentUser).not.toBeNull();

      const updatedUser = await userService.updateUserName('New Name');

      expect(updatedUser.name).toBe('New Name');
      expect(updatedUser.id).toBe(currentUser!.id);
      expect(setItem).toHaveBeenCalledWith(
        'f1_widgi_user_data',
        JSON.stringify(updatedUser)
      );
      expect(userService.getCurrentUser()).toEqual(updatedUser);
    });

    it('should throw error when no current user', async () => {
      await expect(userService.updateUserName('New Name')).rejects.toThrow(
        'No current user to update'
      );
    });
  });

  describe('updateUserAvatar', () => {
    it('should update user avatar and save to storage', async () => {
      const { setItem } = require('@react-native-async-storage/async-storage');

      // Initialize with a user first
      await userService.initialize();
      const currentUser = userService.getCurrentUser();
      expect(currentUser).not.toBeNull();

      const updatedUser = await userService.updateUserAvatar('🏆');

      expect(updatedUser.avatar).toBe('🏆');
      expect(updatedUser.id).toBe(currentUser!.id);
      expect(setItem).toHaveBeenCalledWith(
        'f1_widgi_user_data',
        JSON.stringify(updatedUser)
      );
      expect(userService.getCurrentUser()).toEqual(updatedUser);
    });

    it('should throw error when no current user', async () => {
      await expect(userService.updateUserAvatar('🏆')).rejects.toThrow(
        'No current user to update'
      );
    });
  });

  describe('resetUser', () => {
    it('should clear storage and create new user', async () => {
      const {
        removeItem,
        setItem,
      } = require('@react-native-async-storage/async-storage');

      // Initialize with a user first
      await userService.initialize();

      const newUser = await userService.resetUser();

      expect(removeItem).toHaveBeenCalledWith('f1_widgi_user_data');
      expect(setItem).toHaveBeenCalledWith(
        'f1_widgi_user_data',
        JSON.stringify(newUser)
      );
      expect(userService.getCurrentUser()).toEqual(newUser);
    });
  });

  describe('getUserDisplayInfo', () => {
    it('should return user display info when user exists', async () => {
      await userService.initialize();
      const currentUser = userService.getCurrentUser();

      const displayInfo = userService.getUserDisplayInfo();

      expect(displayInfo).toEqual({
        id: currentUser!.id,
        name: currentUser!.name,
        avatar: currentUser!.avatar,
      });
    });

    it('should return null when no user exists', () => {
      const displayInfo = userService.getUserDisplayInfo();
      expect(displayInfo).toBeNull();
    });
  });

  describe('isReady', () => {
    it('should return false when not initialized', () => {
      expect(userService.isReady()).toBe(false);
    });

    it('should return true when initialized with user', async () => {
      await userService.initialize();
      expect(userService.isReady()).toBe(true);
    });
  });
});
