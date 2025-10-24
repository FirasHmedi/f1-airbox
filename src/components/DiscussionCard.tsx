import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useUser } from '../contexts/UserContext';
import firebaseDiscussionsService from '../services/firebaseDiscussionsService';
import firebaseMessagingService from '../services/firebaseMessagingService';
import { Discussion } from '../services/firebaseStorageService';
import { getFirstUrl, removeFirstUrlFromText } from '../utils/linkUtils';
import LinkPreview from './LinkPreview';

interface DiscussionCardProps {
  discussion: Discussion;
  onCommentAdded: () => void;
  onDiscussionSelect?: (discussionId: string) => void;
  isFirstItem?: boolean;
  isLastItem?: boolean;
}

const DiscussionCard: React.FC<DiscussionCardProps> = ({
  discussion,
  onCommentAdded,
  onDiscussionSelect,
  isFirstItem = false,
  isLastItem = false,
}) => {
  const { currentUser } = useUser();
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const [lastMessageTime, setLastMessageTime] = useState<number | null>(null);
  const [messageCount, setMessageCount] = useState<number>(0);

  // Load last message and count for General Chat
  useEffect(() => {
    if (discussion.id === 'general-chat') {
      const loadGeneralChatData = async () => {
        try {
          const [latestMessage, count] = await Promise.all([
            firebaseMessagingService.getLatestMessage(),
            firebaseMessagingService.getMessageCount(),
          ]);

          if (latestMessage) {
            setLastMessage(latestMessage.text);
            setLastMessageTime(latestMessage.timestamp);
          }
          setMessageCount(count);
        } catch (error) {
          console.error('Error loading general chat data:', error);
        }
      };
      loadGeneralChatData();
    }
  }, [discussion.id]);

  const formatTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    if (!currentUser) {
      Alert.alert('Error', 'You must be logged in to comment');
      return;
    }

    setIsSubmittingComment(true);
    try {
      await firebaseDiscussionsService.addComment(
        discussion.id,
        newComment.trim(),
        currentUser.id,
        currentUser.name || 'Anonymous'
      );

      setNewComment('');
      onCommentAdded();
    } catch (error) {
      console.error('Error adding comment:', error);
      Alert.alert('Error', 'Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDiscussionPress = () => {
    if (onDiscussionSelect) {
      onDiscussionSelect(discussion.id);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.clickableArea}
        onPress={handleDiscussionPress}
        activeOpacity={0.7}
      >
        {/* Content - Centered */}
        <View style={styles.content}>
          <Text style={styles.title}>{discussion.title}</Text>

          {/* Show different content based on discussion type */}
          {discussion.id === 'general-chat' ? (
            // General Chat: Show last message
            <View>
              {lastMessage ? (
                <Text style={styles.description} numberOfLines={2}>
                  {lastMessage}
                </Text>
              ) : (
                <Text style={styles.description} numberOfLines={2}>
                  Welcome to the F1 community!
                </Text>
              )}
            </View>
          ) : (
            // Firebase Discussions: Show description
            <View>
              {discussion.description && (
                <Text style={styles.description} numberOfLines={2}>
                  {discussion.description && getFirstUrl(discussion.description)
                    ? removeFirstUrlFromText(discussion.description)
                    : discussion.description}
                </Text>
              )}
              {discussion.imageUrl && (
                <Image
                  source={{ uri: discussion.imageUrl }}
                  style={styles.image}
                />
              )}
              {/* Link Preview */}
              {discussion.description &&
                getFirstUrl(discussion.description) && (
                  <LinkPreview
                    url={getFirstUrl(discussion.description)!}
                    lazy={false}
                    disableTouch={true}
                  />
                )}
            </View>
          )}
        </View>
      </TouchableOpacity>

      {/* Footer with timestamp and actions */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setShowComments(!showComments)}
        >
          <Text style={styles.commentCount}>
            {discussion.id === 'general-chat'
              ? messageCount
              : discussion.comments?.length || 0}
          </Text>
          <MaterialIcons
            name={showComments ? 'forum' : 'chat'}
            size={20}
            color="#666"
          />
        </TouchableOpacity>
        <Text style={styles.timestamp}>
          {discussion.id === 'general-chat' && lastMessageTime
            ? formatTime(lastMessageTime)
            : formatTime(discussion.createdAt)}
        </Text>
      </View>

      {/* Comments Section */}
      {showComments && (
        <View style={styles.commentsSection}>
          {/* Comments List */}
          {discussion.comments && discussion.comments.length > 0 && (
            <ScrollView style={styles.commentsList} nestedScrollEnabled>
              {discussion.comments.map(comment => (
                <View key={comment.id} style={styles.comment}>
                  <View style={styles.commentHeader}>
                    <Text style={styles.commentAuthor}>
                      {comment.authorName}
                    </Text>
                    <Text style={styles.commentTime}>
                      {formatTime(comment.createdAt)}
                    </Text>
                  </View>
                  <Text style={styles.commentText}>{comment.text}</Text>
                </View>
              ))}
            </ScrollView>
          )}

          {/* Add Comment */}
          <View style={styles.addCommentContainer}>
            <TextInput
              style={styles.commentInput}
              placeholder="Add a comment"
              placeholderTextColor="#666"
              value={newComment}
              onChangeText={setNewComment}
              multiline
              maxLength={200}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                (!newComment.trim() || isSubmittingComment) &&
                  styles.sendButtonDisabled,
              ]}
              onPress={handleAddComment}
              disabled={!newComment.trim() || isSubmittingComment}
            >
              <MaterialIcons name="send" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Bottom line - for all items except last */}
      {!isLastItem && <View style={styles.separatorLine} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#000',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 80,
  },
  clickableArea: {
    flex: 1,
  },
  separatorLine: {
    height: 1,
    backgroundColor: '#333',
    width: '100%',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingBottom: 8,
  },
  timestamp: {
    color: '#666',
    fontSize: 12,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    color: '#ccc',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    resizeMode: 'cover',
    marginTop: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  commentCount: {
    color: '#666',
    fontSize: 12,
    marginRight: 4,
  },
  commentsSection: {
    marginTop: 12,
    paddingTop: 12,
  },
  commentsList: {
    maxHeight: 200,
    marginBottom: 12,
  },
  comment: {
    marginBottom: 12,
    paddingBottom: 12,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  commentAuthor: {
    color: '#E10600',
    fontSize: 14,
    fontWeight: 'bold',
  },
  commentTime: {
    color: '#666',
    fontSize: 12,
  },
  commentText: {
    color: '#ccc',
    fontSize: 14,
    lineHeight: 18,
  },
  addCommentContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#222',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    color: '#fff',
    fontSize: 14,
    marginRight: 8,
    maxHeight: 80,
  },
  sendButton: {
    backgroundColor: '#E10600',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#666',
  },
});

export default DiscussionCard;
