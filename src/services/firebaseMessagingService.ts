/**
 * Firebase Messaging Service
 * Handles messaging functionality with Firebase Realtime Database
 * Supports pagination, real-time updates, and message storage
 */

import { get, off, onValue, push, ref, set } from 'firebase/database';
import { database } from '../config/firebase';

// Reaction interface
export interface Reaction {
  emoji: string;
  userId: string;
  userName: string;
  timestamp: number;
  messageId: string;
}

// Message interface
export interface Message {
  id: string;
  userId: string;
  userName: string;
  messageText: string;
  text: string; // Alias for messageText for compatibility
  timestamp: number;
  createdAt: string;
  reactions?: { [emoji: string]: Reaction[] };
}

// Pagination interface
export interface MessagePagination {
  lastMessageTimestamp: number | null;
  hasMore: boolean;
  isLoading: boolean;
}

// Firebase messaging service class
class FirebaseMessagingService {
  private messagesRef = ref(database, 'messages');
  private reactionsRef = ref(database, 'reactions');
  private usersRef = ref(database, 'users');
  private listeners: { [key: string]: any } = {};

  /**
   * Send a new message to Firebase
   */
  async sendMessage(
    userId: string,
    userName: string,
    messageText: string
  ): Promise<Message> {
    try {
      // Create or update user in users collection
      await this.createOrUpdateUser(userId, userName);

      const newMessageRef = push(this.messagesRef);
      const messageData = {
        userId,
        userName,
        messageText: messageText.trim(),
        timestamp: Date.now(),
        createdAt: new Date().toISOString(),
      };

      await set(newMessageRef, messageData);

      return {
        id: newMessageRef.key!,
        ...messageData,
        text: messageData.messageText, // Add text property for compatibility
      };
    } catch (error) {
      console.error('Error sending message:', error);
      throw new Error('Failed to send message');
    }
  }

  /**
   * Fetch messages with pagination (30 messages per load)
   */
  async fetchMessages(
    lastMessageTimestamp: number | null = null,
    limit: number = 30
  ): Promise<{ messages: Message[]; hasMore: boolean }> {
    try {
      // Get all messages first (since we don't have timestamp index)
      const snapshot = await get(this.messagesRef);

      if (!snapshot.exists()) {
        return { messages: [], hasMore: false };
      }

      const messages: Message[] = [];
      snapshot.forEach(childSnapshot => {
        const data = childSnapshot.val();
        // Skip if this is not a message object (has messageText property)
        if (data && typeof data === 'object' && data.messageText) {
          messages.push({
            id: childSnapshot.key!,
            ...data,
            text: data.messageText, // Add text property for compatibility
          });
        }
      });

      // Sort messages by timestamp (oldest first for display)
      messages.sort((a, b) => a.timestamp - b.timestamp);

      // Apply pagination
      let paginatedMessages = messages;
      if (lastMessageTimestamp) {
        // Filter messages older than the last timestamp
        paginatedMessages = messages.filter(
          msg => msg.timestamp < lastMessageTimestamp
        );
      }

      // For initial load (no lastMessageTimestamp), get the LAST 30 messages
      if (!lastMessageTimestamp) {
        // Take the last 30 messages (newest messages)
        paginatedMessages = messages.slice(-limit);
        console.log(
          `Initial load: Got ${paginatedMessages.length} messages from ${messages.length} total`
        );
        if (paginatedMessages.length > 0) {
          console.log(
            `Oldest message: ${new Date(
              paginatedMessages[0].timestamp
            ).toLocaleString()}`
          );
          console.log(
            `Newest message: ${new Date(
              paginatedMessages[paginatedMessages.length - 1].timestamp
            ).toLocaleString()}`
          );
        }
      } else {
        // For pagination, take the first 30 older messages
        paginatedMessages = paginatedMessages.slice(0, limit);
        console.log(
          `Pagination: Got ${paginatedMessages.length} older messages`
        );
      }

      // Check if there are more messages
      const hasMore = lastMessageTimestamp
        ? messages.filter(msg => msg.timestamp < lastMessageTimestamp).length >
          limit
        : messages.length > limit;

      return { messages: paginatedMessages, hasMore };
    } catch (error) {
      console.error('Error fetching messages:', error);
      throw new Error('Failed to fetch messages');
    }
  }

  /**
   * Listen for new messages in real-time
   */
  subscribeToNewMessages(
    callback: (newMessages: Message[]) => void,
    lastMessageTimestamp: number
  ): () => void {
    const listener = onValue(this.messagesRef, snapshot => {
      if (snapshot.exists()) {
        const allMessages: Message[] = [];
        snapshot.forEach(childSnapshot => {
          const data = childSnapshot.val();
          // Skip if this is not a message object (has messageText property)
          if (data && typeof data === 'object' && data.messageText) {
            allMessages.push({
              id: childSnapshot.key!,
              ...data,
            });
          }
        });

        // Filter for new messages (after the last timestamp)
        const newMessages = allMessages.filter(
          msg => msg.timestamp > lastMessageTimestamp
        );

        if (newMessages.length > 0) {
          // Sort by timestamp (oldest first for display)
          newMessages.sort((a, b) => a.timestamp - b.timestamp);
          callback(newMessages);
        }
      }
    });

    const listenerId = `newMessages_${Date.now()}`;
    this.listeners[listenerId] = listener;

    // Return unsubscribe function
    return () => {
      off(this.messagesRef, 'value', listener);
      delete this.listeners[listenerId];
    };
  }

  /**
   * Listen for all messages (for initial load)
   */
  subscribeToAllMessages(callback: (messages: Message[]) => void): () => void {
    const listener = onValue(this.messagesRef, snapshot => {
      if (snapshot.exists()) {
        const messages: Message[] = [];
        snapshot.forEach(childSnapshot => {
          const data = childSnapshot.val();
          // Skip if this is not a message object (has messageText property)
          if (data && typeof data === 'object' && data.messageText) {
            messages.push({
              id: childSnapshot.key!,
              ...data,
            });
          }
        });

        // Sort by timestamp (oldest first for display)
        messages.sort((a, b) => a.timestamp - b.timestamp);
        callback(messages);
      } else {
        callback([]);
      }
    });

    const listenerId = `allMessages_${Date.now()}`;
    this.listeners[listenerId] = listener;

    // Return unsubscribe function
    return () => {
      off(this.messagesRef, 'value', listener);
      delete this.listeners[listenerId];
    };
  }

  /**
   * Fetch reactions for messages
   */
  async fetchReactionsForMessages(
    messageIds: string[]
  ): Promise<{ [messageId: string]: { [emoji: string]: Reaction[] } }> {
    try {
      const reactionsSnapshot = await get(this.reactionsRef);
      const reactionsByMessage: {
        [messageId: string]: { [emoji: string]: Reaction[] };
      } = {};

      if (reactionsSnapshot.exists()) {
        reactionsSnapshot.forEach(childSnapshot => {
          const reaction = childSnapshot.val();
          if (reaction && messageIds.includes(reaction.messageId)) {
            if (!reactionsByMessage[reaction.messageId]) {
              reactionsByMessage[reaction.messageId] = {};
            }
            if (!reactionsByMessage[reaction.messageId][reaction.emoji]) {
              reactionsByMessage[reaction.messageId][reaction.emoji] = [];
            }
            reactionsByMessage[reaction.messageId][reaction.emoji].push(
              reaction
            );
          }
        });
      }

      return reactionsByMessage;
    } catch (error) {
      console.error('Error fetching reactions:', error);
      return {};
    }
  }

  /**
   * Subscribe to reactions updates
   */

  /**
   * Get message count for pagination info
   */
  async getMessageCount(): Promise<number> {
    try {
      const snapshot = await get(this.messagesRef);
      return snapshot.exists() ? snapshot.size : 0;
    } catch (error) {
      console.error('Error getting message count:', error);
      return 0;
    }
  }

  /**
   * Subscribe to all message updates (real-time)
   */
  subscribeToAllMessageUpdates(
    callback: (messages: Message[]) => void
  ): () => void {
    const listener = onValue(this.messagesRef, snapshot => {
      if (snapshot.exists()) {
        const messages: Message[] = [];
        snapshot.forEach(childSnapshot => {
          const data = childSnapshot.val();
          if (data && typeof data === 'object' && data.messageText) {
            messages.push({
              id: childSnapshot.key!,
              ...data,
            });
          }
        });
        // Sort by timestamp (newest first) for inverted list
        messages.sort((a, b) => b.timestamp - a.timestamp);
        const latestMessages = messages.slice(0, 20);
        callback(latestMessages);
      } else {
        callback([]);
      }
    });

    return () => off(this.messagesRef, 'value', listener);
  }

  /**
   * Load initial messages (latest 20)
   */
  async loadInitialMessages(): Promise<Message[]> {
    try {
      const snapshot = await get(this.messagesRef);
      if (snapshot.exists()) {
        const messages: Message[] = [];
        snapshot.forEach(childSnapshot => {
          const data = childSnapshot.val();
          if (data && typeof data === 'object' && data.messageText) {
            messages.push({
              id: childSnapshot.key!,
              ...data,
            });
          }
        });
        // Sort by timestamp (newest first) for inverted list
        messages.sort((a, b) => b.timestamp - a.timestamp);
        return messages.slice(0, 20);
      }
      return [];
    } catch (error) {
      console.error('Error loading initial messages:', error);
      return [];
    }
  }

  /**
   * Load older messages (for pagination)
   */
  async loadOlderMessages(
    beforeTimestamp: number,
    limit: number = 20
  ): Promise<Message[]> {
    try {
      const snapshot = await get(this.messagesRef);
      if (snapshot.exists()) {
        const messages: Message[] = [];
        snapshot.forEach(childSnapshot => {
          const data = childSnapshot.val();
          if (data && typeof data === 'object' && data.messageText) {
            messages.push({
              id: childSnapshot.key!,
              ...data,
            });
          }
        });

        // Sort by timestamp (newest first) for inverted list
        messages.sort((a, b) => b.timestamp - a.timestamp);

        // Get messages older than beforeTimestamp
        const olderMessages = messages.filter(
          msg => msg.timestamp < beforeTimestamp
        );

        // Return the most recent older messages (up to limit)
        return olderMessages.slice(0, limit);
      }
      return [];
    } catch (error) {
      console.error('Error loading older messages:', error);
      return [];
    }
  }

  /**
   * Toggle reaction on a message
   */
  async toggleReaction(
    messageId: string,
    emoji: string,
    userId: string,
    userName: string
  ): Promise<void> {
    try {
      const reactionRef = ref(database, `reactions/${messageId}/${emoji}`);
      const snapshot = await get(reactionRef);

      if (snapshot.exists()) {
        const reactions = snapshot.val();
        const userReactionIndex = reactions.findIndex(
          (r: any) => r.userId === userId
        );

        if (userReactionIndex >= 0) {
          // Remove reaction
          reactions.splice(userReactionIndex, 1);
          if (reactions.length === 0) {
            await set(reactionRef, null);
          } else {
            await set(reactionRef, reactions);
          }
        } else {
          // Add reaction
          const newReaction = {
            emoji,
            userId,
            userName,
            timestamp: Date.now(),
            messageId,
          };
          reactions.push(newReaction);
          await set(reactionRef, reactions);
        }
      } else {
        // Create new reaction
        const newReaction = {
          emoji,
          userId,
          userName,
          timestamp: Date.now(),
          messageId,
        };
        await set(reactionRef, [newReaction]);
      }
    } catch (error) {
      console.error('Error toggling reaction:', error);
      throw error;
    }
  }

  /**
   * Subscribe to reactions updates
   */
  subscribeToReactions(
    callback: (reactions: {
      [messageId: string]: { [emoji: string]: Reaction[] };
    }) => void
  ): () => void {
    const listener = onValue(this.reactionsRef, snapshot => {
      if (snapshot.exists()) {
        const reactionsByMessage: {
          [messageId: string]: { [emoji: string]: Reaction[] };
        } = {};

        snapshot.forEach(messageSnapshot => {
          const messageId = messageSnapshot.key!;
          const messageReactions: { [emoji: string]: Reaction[] } = {};

          messageSnapshot.forEach(emojiSnapshot => {
            const emoji = emojiSnapshot.key!;
            const reactions = emojiSnapshot.val();

            if (Array.isArray(reactions)) {
              messageReactions[emoji] = reactions;
            }
          });

          if (Object.keys(messageReactions).length > 0) {
            reactionsByMessage[messageId] = messageReactions;
          }
        });

        callback(reactionsByMessage);
      } else {
        callback({});
      }
    });

    const listenerId = `reactions_${Date.now()}`;
    this.listeners[listenerId] = listener;

    return () => {
      off(this.reactionsRef, 'value', listener);
      delete this.listeners[listenerId];
    };
  }

  /**
   * Get the latest message from the database
   */
  async getLatestMessage(): Promise<Message | null> {
    try {
      const snapshot = await get(this.messagesRef);

      if (snapshot.exists()) {
        const messages: Message[] = [];
        snapshot.forEach(messageSnapshot => {
          const messageData = messageSnapshot.val();
          messages.push({
            id: messageSnapshot.key!,
            userId: messageData.userId,
            userName: messageData.userName,
            messageText: messageData.messageText,
            text: messageData.messageText, // Add text property for compatibility
            timestamp: messageData.timestamp,
            createdAt: messageData.createdAt,
          });
        });

        // Sort by timestamp descending and return the latest
        messages.sort((a, b) => b.timestamp - a.timestamp);
        return messages.length > 0 ? messages[0] : null;
      }

      return null;
    } catch (error) {
      console.error('Error getting latest message:', error);
      return null;
    }
  }

  /**
   * Get the number of unique users who have sent messages
   */
  async getUserCount(): Promise<number> {
    try {
      const snapshot = await get(this.messagesRef);

      if (snapshot.exists()) {
        const uniqueUserIds = new Set<string>();
        snapshot.forEach(messageSnapshot => {
          const messageData = messageSnapshot.val();
          if (messageData && messageData.userId) {
            uniqueUserIds.add(messageData.userId);
          }
        });
        return uniqueUserIds.size;
      }

      return 0;
    } catch (error) {
      console.error('Error getting user count:', error);
      return 0;
    }
  }

  /**
   * Generate a 6-character random ID
   */
  private generateUserId(): string {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Create or update a user in the database
   */
  async createOrUpdateUser(userId: string, userName: string): Promise<void> {
    try {
      const userData = {
        id: userId,
        userName: userName,
        createdAt: Date.now(),
        lastSeen: Date.now(),
      };

      await set(ref(database, `users/${userId}`), userData);
    } catch (error) {
      console.error('Error creating/updating user:', error);
      throw new Error('Failed to create/update user');
    }
  }

  /**
   * Get user information by ID
   */
  async getUserById(userId: string): Promise<{
    id: string;
    userName: string;
    createdAt: number;
    lastSeen: number;
  } | null> {
    try {
      const snapshot = await get(ref(database, `users/${userId}`));

      if (snapshot.exists()) {
        return snapshot.val();
      }

      return null;
    } catch (error) {
      console.error('Error getting user by ID:', error);
      return null;
    }
  }

  /**
   * Get all users from the database
   */
  async getAllUsers(): Promise<{
    [userId: string]: {
      id: string;
      userName: string;
      createdAt: number;
      lastSeen: number;
    };
  }> {
    try {
      const snapshot = await get(this.usersRef);

      if (snapshot.exists()) {
        return snapshot.val();
      }

      return {};
    } catch (error) {
      console.error('Error getting all users:', error);
      return {};
    }
  }

  /**
   * Update user's last seen timestamp
   */
  async updateUserLastSeen(userId: string): Promise<void> {
    try {
      await set(ref(database, `users/${userId}/lastSeen`), Date.now());
    } catch (error) {
      console.error('Error updating user last seen:', error);
    }
  }

  /**
   * Generate a new user ID and create user
   */
  async createNewUser(userName: string): Promise<string> {
    try {
      let userId: string;
      let isUnique = false;

      // Generate unique ID (check if it already exists)
      while (!isUnique) {
        userId = this.generateUserId();
        const existingUser = await this.getUserById(userId);
        if (!existingUser) {
          isUnique = true;
        }
      }

      await this.createOrUpdateUser(userId!, userName);
      return userId!;
    } catch (error) {
      console.error('Error creating new user:', error);
      throw new Error('Failed to create new user');
    }
  }

  /**
   * Cleanup all listeners
   */
  cleanup(): void {
    Object.values(this.listeners).forEach(unsubscribe => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    });
    this.listeners = {};
  }
}

// Export singleton instance
export const firebaseMessagingService = new FirebaseMessagingService();
export default firebaseMessagingService;
