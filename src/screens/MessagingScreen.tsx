/**
 * Messaging Screen
 * Real-time messaging interface with Firebase integration
 * Features: Send messages, pagination, real-time updates, scroll to load more
 */

import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import firebaseMessagingService, {
  Message,
  Reaction,
} from '../services/firebaseMessagingService';
import userService, { User } from '../services/userService';
import { filterBadWords } from '../utils/badWordsFilter';

const REACTION_ICONS = [
  'thumb-up',
  'favorite',
  'sentiment-very-satisfied',
  'sentiment-neutral',
  'sentiment-dissatisfied',
  'sentiment-very-dissatisfied',
];

const REACTION_COLORS = [
  '#4CAF50',
  '#F44336',
  '#FF9800',
  '#2196F3',
  '#9C27B0',
  '#F44336',
];

const { width } = Dimensions.get('window');

const MessagingScreen: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [reactions, setReactions] = useState<{
    [messageId: string]: { [emoji: string]: Reaction[] };
  }>({});
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [lastMessageTimestamp, setLastMessageTimestamp] = useState<
    number | null
  >(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [showReactionsForMessage, setShowReactionsForMessage] = useState<
    string | null
  >(null);

  const flatListRef = useRef<FlatList>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  // Memoize reaction icons array
  const reactionIcons = useMemo(
    () => [
      'thumb-up', // 👍
      'favorite', // ❤️
      'sentiment-very-satisfied', // 😂
      'sentiment-neutral', // 😮
      'sentiment-dissatisfied', // 😢
      'sentiment-very-dissatisfied', // 😡
    ],
    []
  );

  // Initialize user service
  const initializeUser = useCallback(async () => {
    try {
      setIsUserLoading(true);
      const user = await userService.initialize();
      setCurrentUser(user);
      console.log('👤 User initialized:', user.name);
    } catch (error) {
      console.error('Error initializing user:', error);
      Alert.alert(
        'Error',
        'Failed to initialize user. Please restart the app.'
      );
    } finally {
      setIsUserLoading(false);
    }
  }, []);

  // Load initial messages (last 30 messages)
  const loadInitialMessages = useCallback(async () => {
    try {
      setIsLoading(true);
      console.log('Loading initial messages...');

      const { messages: initialMessages, hasMore: hasMoreMessages } =
        await firebaseMessagingService.fetchMessages(null, 30);

      console.log('Fetched messages:', initialMessages.length);

      setMessages(initialMessages);
      setHasMore(hasMoreMessages);

      // Load reactions for initial messages
      if (initialMessages.length > 0) {
        const messageIds = initialMessages.map(msg => msg.id);
        const initialReactions =
          await firebaseMessagingService.fetchReactionsForMessages(messageIds);
        setReactions(initialReactions);

        // Set timestamp of the oldest message for loading more
        setLastMessageTimestamp(initialMessages[0].timestamp);

        console.log('Messages loaded, scrolling to bottom...');

        // Single optimized scroll attempt
        requestAnimationFrame(() => {
          flatListRef.current?.scrollToEnd({ animated: false });
          console.log('Scroll to bottom completed');
          setIsLoading(false);
        });
      } else {
        // No messages, hide loading immediately
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error loading initial messages:', error);
      Alert.alert('Error', 'Failed to load messages. Please try again.');
      setIsLoading(false);
    }
  }, []);

  // Load more messages (pagination) - load older messages
  const loadMoreMessages = useCallback(async () => {
    if (!hasMore || isLoadingMore || !lastMessageTimestamp) return;

    try {
      setIsLoadingMore(true);
      const { messages: moreMessages, hasMore: hasMoreMessages } =
        await firebaseMessagingService.fetchMessages(lastMessageTimestamp, 30);

      if (moreMessages.length > 0) {
        // Prepend older messages to the beginning of the list
        setMessages(prev => [...moreMessages, ...prev]);
        setLastMessageTimestamp(moreMessages[0].timestamp);
      }

      setHasMore(hasMoreMessages);
    } catch (error) {
      console.error('Error loading more messages:', error);
      Alert.alert('Error', 'Failed to load more messages.');
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, lastMessageTimestamp]);

  // Send a new message
  const sendMessage = useCallback(async () => {
    if (!newMessage.trim() || isSending || !currentUser) return;

    const messageText = newMessage.trim();
    const filteredMessageText = filterBadWords(messageText);
    setNewMessage('');
    setIsSending(true);

    try {
      await firebaseMessagingService.sendMessage(
        currentUser.id,
        currentUser.name,
        filteredMessageText
      );

      // Auto-scroll to end of list after sending message
      requestAnimationFrame(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      });
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
      setNewMessage(messageText); // Restore message text
    } finally {
      setIsSending(false);
    }
  }, [newMessage, isSending, currentUser]);

  // Handle reaction toggle with instant UI update
  const handleReaction = useCallback(
    (messageId: string, emoji: string) => {
      if (!currentUser) return;

      // Hide reaction menu immediately
      setShowReactionsForMessage(null);

      // Instant UI update - update reactions state directly
      setReactions(prev => {
        const newReactions = { ...prev };
        if (!newReactions[messageId]) {
          newReactions[messageId] = {};
        }
        if (!newReactions[messageId][emoji]) {
          newReactions[messageId][emoji] = [];
        }

        const emojiReactions = [...newReactions[messageId][emoji]];
        const existingIndex = emojiReactions.findIndex(
          (reaction: any) => reaction.userId === currentUser.id
        );

        if (existingIndex >= 0) {
          // Remove reaction
          emojiReactions.splice(existingIndex, 1);
          if (emojiReactions.length === 0) {
            delete newReactions[messageId][emoji];
            if (Object.keys(newReactions[messageId]).length === 0) {
              delete newReactions[messageId];
            }
          } else {
            newReactions[messageId][emoji] = emojiReactions;
          }
        } else {
          // Add reaction
          newReactions[messageId][emoji] = [
            ...emojiReactions,
            {
              emoji,
              userId: currentUser.id,
              userName: currentUser.name,
              timestamp: Date.now(),
              messageId,
            },
          ];
        }

        return newReactions;
      });

      // Run Firebase operation in background (no await to avoid blocking)
      firebaseMessagingService
        .toggleReaction(messageId, emoji, currentUser.id, currentUser.name)
        .catch(error => {
          console.error('Error syncing reaction:', error);
          // Could show a subtle error indicator here if needed
        });
    },
    [currentUser]
  );

  // Handle long press to show reactions
  const handleLongPress = useCallback((messageId: string) => {
    setShowReactionsForMessage(messageId);

    // Auto-hide reactions after 3 seconds
    setTimeout(() => {
      setShowReactionsForMessage(null);
    }, 3000);
  }, []);

  // Handle scroll to hide reactions and load more messages
  const handleScroll = useCallback(
    ({ nativeEvent }: any) => {
      const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
      const isNearTop = contentOffset.y <= 100;

      // Hide reactions when scrolling
      setShowReactionsForMessage(null);

      // Load more messages when scrolling to top
      if (isNearTop && hasMore && !isLoadingMore) {
        loadMoreMessages();
      }
    },
    [hasMore, isLoadingMore, loadMoreMessages]
  );

  // Set up real-time listeners for messages and reactions
  const setupRealtimeListener = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
    }

    // Set up messages listener
    const messagesUnsubscribe =
      firebaseMessagingService.subscribeToAllMessageUpdates(allMessages => {
        console.log('Real-time messages received:', allMessages.length);
        setMessages(prev => {
          // Remove duplicates by using a Map with message ID as key
          const messageMap = new Map();

          // Add all messages to map (newer messages will overwrite older ones with same ID)
          allMessages.forEach(message => {
            messageMap.set(message.id, message);
          });

          // Convert back to array
          const uniqueMessages = Array.from(messageMap.values());

          // Check if we have new messages (messages newer than the newest in current list)
          const prevIds = new Set(prev.map(m => m.id));
          const newMessages = uniqueMessages.filter(m => !prevIds.has(m.id));

          // Check if any new messages are newer than our current newest message
          const hasNewMessages = newMessages.some(newMsg => {
            const newestPrev =
              prev.length > 0 ? Math.max(...prev.map(p => p.timestamp)) : 0;
            return newMsg.timestamp > newestPrev;
          });

          console.log(
            'New messages detected:',
            newMessages.length,
            'Has new:',
            hasNewMessages
          );

          // Only auto-scroll if we have genuinely new messages (not just loaded older ones)
          if (hasNewMessages) {
            console.log('Auto-scrolling to new message');
            // Use requestAnimationFrame to ensure DOM is updated
            requestAnimationFrame(() => {
              flatListRef.current?.scrollToEnd({ animated: true });
            });
          }

          // Return unique messages
          return uniqueMessages;
        });
      });

    // Set up reactions listener
    const reactionsUnsubscribe = firebaseMessagingService.subscribeToReactions(
      allReactions => {
        console.log('Reactions updated');
        setReactions(allReactions);
      }
    );

    // Return combined unsubscribe function
    unsubscribeRef.current = () => {
      messagesUnsubscribe();
      reactionsUnsubscribe();
    };
  }, []);

  // Initialize user and load messages when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      initializeUser();
      loadInitialMessages();

      // Ensure scroll to bottom when screen comes into focus
      requestAnimationFrame(() => {
        flatListRef.current?.scrollToEnd({ animated: false });
      });
    }, [initializeUser, loadInitialMessages])
  );

  // Set up real-time listener immediately
  useEffect(() => {
    setupRealtimeListener();

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [setupRealtimeListener]);

  // Scroll to bottom when messages change (for new messages) - only if not loading
  useEffect(() => {
    console.log('Messages state changed:', messages.length);
    if (messages.length > 0 && !isLoading) {
      // Use requestAnimationFrame for smoother scrolling
      requestAnimationFrame(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      });
    }
  }, [messages.length, isLoading]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
      firebaseMessagingService.cleanup();
    };
  }, []);

  // Render individual message
  const renderMessage = useCallback(
    ({ item }: { item: Message }) => {
      const isOwnMessage = item.userId === currentUser?.id;
      const messageTime = new Date(item.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      return (
        <View
          style={[
            styles.messageContainer,
            isOwnMessage ? styles.ownMessage : styles.otherMessage,
          ]}
        >
          {/* Show user name for all messages in group chat */}
          <View
            style={[
              styles.userNameContainer,
              isOwnMessage
                ? styles.ownUserNameContainer
                : styles.otherUserNameContainer,
            ]}
          >
            <Text
              style={[
                styles.userName,
                isOwnMessage ? styles.ownUserName : styles.otherUserName,
              ]}
            >
              {item.userName}
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.messageBubble,
              isOwnMessage
                ? styles.ownMessageBubble
                : styles.otherMessageBubble,
            ]}
            onLongPress={() => handleLongPress(item.id)}
            delayLongPress={500}
          >
            <Text
              style={[
                styles.messageText,
                isOwnMessage ? styles.ownMessageText : styles.otherMessageText,
              ]}
            >
              {item.messageText}
            </Text>
          </TouchableOpacity>
          {/* Show reactions only if they exist - positioned above time */}
          {reactions[item.id] && Object.keys(reactions[item.id]).length > 0 && (
            <View style={styles.reactionsContainer}>
              {Object.entries(reactions[item.id]).map(
                ([emoji, reactionList]) => {
                  const reactionIndex = reactionIcons.indexOf(emoji);
                  const iconName = REACTION_ICONS[reactionIndex] || 'thumb-up';
                  const iconColor = REACTION_COLORS[reactionIndex] || '#4CAF50';
                  return (
                    <TouchableOpacity
                      key={emoji}
                      style={styles.reactionButton}
                      onPress={() => handleReaction(item.id, emoji)}
                    >
                      <MaterialIcons
                        name={iconName as any}
                        size={16}
                        color={iconColor}
                        style={styles.reactionEmoji}
                      />
                      <Text style={styles.reactionCount}>
                        {reactionList.length}
                      </Text>
                    </TouchableOpacity>
                  );
                }
              )}
            </View>
          )}

          <Text
            style={[
              styles.messageTime,
              isOwnMessage ? styles.ownMessageTime : styles.otherMessageTime,
            ]}
          >
            {messageTime}
          </Text>

          {/* Show quick reaction buttons only when long-pressed */}
          {showReactionsForMessage === item.id && (
            <View style={styles.quickReactionsContainer}>
              {reactionIcons.map((iconName, index) => {
                const iconName2 = REACTION_ICONS[index] || 'thumb-up';
                const iconColor = REACTION_COLORS[index] || '#4CAF50';
                return (
                  <TouchableOpacity
                    key={iconName}
                    style={styles.quickReactionButton}
                    onPress={() => handleReaction(item.id, iconName)}
                  >
                    <MaterialIcons
                      name={iconName2 as any}
                      size={20}
                      color={iconColor}
                      style={styles.quickReactionEmoji}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      );
    },
    [
      currentUser,
      reactionIcons,
      reactions,
      showReactionsForMessage,
      handleReaction,
      handleLongPress,
    ]
  );

  // Render loading indicator for pagination
  const renderFooter = useCallback(() => {
    if (!isLoadingMore) return null;

    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color="#E10600" />
        <Text style={styles.loadingText}>Loading more messages...</Text>
      </View>
    );
  }, [isLoadingMore]);

  if (isUserLoading || isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E10600" />
          <Text style={styles.loadingText}>
            {isUserLoading ? 'Initializing user...' : 'Loading messages...'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Group Chat</Text>
          <Text style={styles.headerSubtitle}>
            {messages.length} message{messages.length !== 1 ? 's' : ''}
          </Text>
        </View>

        {/* Messages List */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item, index) => `${item.id}_${index}`}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContent}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          ListFooterComponent={renderFooter}
          inverted={false}
          showsVerticalScrollIndicator={false}
          // Performance optimizations
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={50}
          initialNumToRender={20}
          windowSize={10}
        />

        {/* Message Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={newMessage}
            onChangeText={setNewMessage}
            placeholder="Type your message..."
            placeholderTextColor="#666"
            multiline
            maxLength={500}
            editable={!isSending}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!newMessage.trim() || isSending) && styles.sendButtonDisabled,
            ]}
            onPress={sendMessage}
            disabled={!newMessage.trim() || isSending}
          >
            {isSending ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <MaterialIcons name="send" size={20} color="white" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    backgroundColor: '#111',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#E10600',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 20,
  },
  messageContainer: {
    marginBottom: 20,
    maxWidth: width * 0.8,
    paddingBottom: 8,
  },
  ownMessage: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  otherMessage: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  userNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ownUserNameContainer: {
    justifyContent: 'flex-end',
  },
  otherUserNameContainer: {
    justifyContent: 'flex-start',
  },
  userName: {
    fontSize: 12,
    fontWeight: '600',
  },
  ownUserName: {
    color: '#E10600',
  },
  otherUserName: {
    color: '#E10600',
  },
  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    maxWidth: '100%',
  },
  ownMessageBubble: {
    backgroundColor: '#E10600',
    borderBottomRightRadius: 4,
  },
  otherMessageBubble: {
    backgroundColor: '#333',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  ownMessageText: {
    color: 'white',
  },
  otherMessageText: {
    color: 'white',
  },
  messageTime: {
    fontSize: 10,
    marginTop: 4,
  },
  ownMessageTime: {
    color: '#999',
    textAlign: 'right',
  },
  otherMessageTime: {
    color: '#999',
    textAlign: 'left',
  },
  loadingFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  loadingText: {
    color: '#666',
    marginLeft: 8,
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#111',
    borderTopWidth: 1,
    borderTopColor: '#333',
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: 'white',
    fontSize: 16,
    maxHeight: 100,
    backgroundColor: '#222',
  },
  sendButton: {
    backgroundColor: '#E10600',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    marginLeft: 12,
    minWidth: 60,
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#666',
  },
  sendButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  sendButtonIcon: {
    fontSize: 20,
    color: 'white',
  },
  reactionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 6,
    marginBottom: 4,
    paddingHorizontal: 4,
    gap: 6,
    minHeight: 24,
  },
  reactionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  reactionEmoji: {
    fontSize: 16,
    marginRight: 3,
  },
  reactionCount: {
    color: '#ccc',
    fontSize: 12,
    fontWeight: '600',
  },
  quickReactionsContainer: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 20,
    paddingHorizontal: 4,
    paddingBottom: 10,
    gap: 6,
    minHeight: 50,
  },
  quickReactionButton: {
    backgroundColor: '#333',
    borderRadius: 18,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#555',
    marginHorizontal: 2,
  },
  quickReactionEmoji: {
    fontSize: 18,
  },
});

export default MessagingScreen;
