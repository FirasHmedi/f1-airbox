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
   * Subscribe to all message updates (including reactions)
   */
  subscribeToAllMessageUpdates(
    callback: (updatedMessages: Message[]) => void
  ): () => void {
    let lastMessageCount = 0;
    let lastLatestTimestamp = 0;

    const listener = onValue(this.messagesRef, snapshot => {
      if (snapshot.exists()) {
        const allMessages: Message[] = [];
        let latestTimestamp = 0;

        snapshot.forEach(childSnapshot => {
          const data = childSnapshot.val();
          // Skip if this is not a message object (has messageText property)
          if (data && typeof data === 'object' && data.messageText) {
            const message = {
              id: childSnapshot.key!,
              ...data,
            };
            allMessages.push(message);

            // Track the latest timestamp
            if (message.timestamp > latestTimestamp) {
              latestTimestamp = message.timestamp;
            }
          }
        });

        // Only process if there are new messages or the count changed
        const currentMessageCount = allMessages.length;
        const hasNewMessages = latestTimestamp > lastLatestTimestamp;
        const countChanged = currentMessageCount !== lastMessageCount;

        if (hasNewMessages || countChanged) {
          // Sort by timestamp (oldest first for display)
          allMessages.sort((a, b) => a.timestamp - b.timestamp);
          callback(allMessages);

          lastMessageCount = currentMessageCount;
          lastLatestTimestamp = latestTimestamp;
        }
      }
    });

    const listenerId = `allMessageUpdates_${Date.now()}`;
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
   * Clean up all listeners
   */
  cleanup(): void {
    Object.values(this.listeners).forEach(listener => {
      if (typeof listener === 'function') {
        listener();
      }
    });
    this.listeners = {};
  }

  /**
   * Add or remove reaction to a message
   */
  async toggleReaction(
    messageId: string,
    emoji: string,
    userId: string,
    userName: string
  ): Promise<void> {
    try {
      const reactionKey = `${messageId}_${emoji}_${userId}`;
      const reactionRef = ref(database, `reactions/${reactionKey}`);
      const reactionSnapshot = await get(reactionRef);

      if (reactionSnapshot.exists()) {
        // Remove reaction
        await set(reactionRef, null);
      } else {
        // Add reaction
        const newReaction: Reaction = {
          emoji,
          userId,
          userName,
          timestamp: Date.now(),
          messageId,
        };
        await set(reactionRef, newReaction);
      }
    } catch (error) {
      console.error('Error toggling reaction:', error);
      throw new Error('Failed to toggle reaction');
    }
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

        snapshot.forEach(childSnapshot => {
          const reaction = childSnapshot.val();
          if (reaction && reaction.messageId) {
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
}

// Export singleton instance
export const firebaseMessagingService = new FirebaseMessagingService();
export default firebaseMessagingService;
