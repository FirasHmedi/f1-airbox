/**
 * Firebase Messaging Service Tests
 * Tests for the messaging functionality
 */

import firebaseMessagingService from '../firebaseMessagingService';

// Mock Firebase
jest.mock('firebase/database', () => ({
  ref: jest.fn(),
  push: jest.fn(),
  get: jest.fn(),
  query: jest.fn(),
  orderByChild: jest.fn(),
  limitToLast: jest.fn(),
  startAfter: jest.fn(),
  onValue: jest.fn(),
  off: jest.fn(),
  serverTimestamp: jest.fn(),
}));

jest.mock('../../config/firebase', () => ({
  database: {},
}));

describe('FirebaseMessagingService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('sendMessage', () => {
    it('should send a message with correct structure', async () => {
      const mockPush = jest.fn().mockReturnValue({
        key: 'test-message-id',
        set: jest.fn().mockResolvedValue(undefined),
      });

      const { push } = require('firebase/database');
      push.mockImplementation(mockPush);

      const result = await firebaseMessagingService.sendMessage(
        'user123',
        'Test User',
        'Hello World'
      );

      expect(result).toEqual({
        id: 'test-message-id',
        userId: 'user123',
        userName: 'Test User',
        messageText: 'Hello World',
        timestamp: expect.any(Number),
        createdAt: expect.any(String),
      });

      expect(mockPush).toHaveBeenCalled();
    });

    it('should trim message text', async () => {
      const mockPush = jest.fn().mockReturnValue({
        key: 'test-message-id',
        set: jest.fn().mockResolvedValue(undefined),
      });

      const { push } = require('firebase/database');
      push.mockImplementation(mockPush);

      await firebaseMessagingService.sendMessage(
        'user123',
        'Test User',
        '  Hello World  '
      );

      const setCall = mockPush().set;
      expect(setCall).toHaveBeenCalledWith(
        expect.objectContaining({
          messageText: 'Hello World',
        })
      );
    });
  });

  describe('fetchMessages', () => {
    it('should fetch messages with pagination', async () => {
      const mockMessages = [
        {
          id: 'msg1',
          userId: 'user1',
          userName: 'User 1',
          messageText: 'Message 1',
          timestamp: 1000,
          createdAt: '2023-01-01T00:00:00.000Z',
        },
        {
          id: 'msg2',
          userId: 'user2',
          userName: 'User 2',
          messageText: 'Message 2',
          timestamp: 2000,
          createdAt: '2023-01-01T00:01:00.000Z',
        },
      ];

      const mockSnapshot = {
        exists: () => true,
        forEach: (callback: any) => {
          mockMessages.forEach((msg, index) => {
            callback({
              key: msg.id,
              val: () => msg,
            });
          });
        },
        size: mockMessages.length,
      };

      const { get } = require('firebase/database');
      get.mockResolvedValue(mockSnapshot);

      const result = await firebaseMessagingService.fetchMessages(null, 30);

      expect(result.messages).toHaveLength(2);
      expect(result.messages[0].messageText).toBe('Message 1');
      expect(result.messages[1].messageText).toBe('Message 2');
      expect(result.hasMore).toBe(false); // Only 2 messages, limit is 30
    });

    it('should return empty array when no messages exist', async () => {
      const mockSnapshot = {
        exists: () => false,
      };

      const { get } = require('firebase/database');
      get.mockResolvedValue(mockSnapshot);

      const result = await firebaseMessagingService.fetchMessages(null, 30);

      expect(result.messages).toEqual([]);
      expect(result.hasMore).toBe(false);
    });
  });

  describe('cleanup', () => {
    it('should clean up all listeners', () => {
      const mockUnsubscribe = jest.fn();
      firebaseMessagingService.listeners = {
        listener1: mockUnsubscribe,
        listener2: mockUnsubscribe,
      };

      firebaseMessagingService.cleanup();

      expect(mockUnsubscribe).toHaveBeenCalledTimes(2);
      expect(firebaseMessagingService.listeners).toEqual({});
    });
  });
});
