import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import LinkPreview from '../components/LinkPreview';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { useUser } from '../contexts/UserContext';
import firebaseDiscussionsService from '../services/firebaseDiscussionsService';
import { Discussion } from '../services/firebaseStorageService';
import { getFirstUrl, removeFirstUrlFromText } from '../utils/linkUtils';

const DiscussionDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { discussionId } = route.params as { discussionId: string };
  const { currentUser } = useUser();
  const analytics = useAnalytics();
  const [discussion, setDiscussion] = useState<Discussion | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const loadDiscussion = useCallback(async () => {
    try {
      setIsLoading(true);
      console.log('Loading discussion:', discussionId);

      const discussion = await firebaseDiscussionsService.getDiscussionById(
        discussionId
      );

      if (discussion) {
        console.log('Discussion loaded successfully');
        setDiscussion(discussion);
      } else {
        console.log('Discussion not found');
        setDiscussion(null);
      }
    } catch (error) {
      console.error('Error loading discussion:', error);
      Alert.alert('Error', 'Failed to load discussion');
      setDiscussion(null);
    } finally {
      setIsLoading(false);
    }
  }, [discussionId]);

  useEffect(() => {
    loadDiscussion();
  }, [loadDiscussion]);

  // Handle navigation back action
  const handleBackPress = useCallback(() => {
    console.log('🔙 Back button pressed');
    console.log('🔙 Can go back:', navigation.canGoBack());
    if (navigation.canGoBack()) {
      console.log('🔙 Going back');
      navigation.goBack();
    } else {
      console.log('🔙 Cannot go back, navigating to MainTabs');
      // If we can't go back, navigate to the main tabs
      (navigation as any).navigate('MainTabs');
    }
  }, [navigation]);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    if (!currentUser) {
      Alert.alert('Error', 'You must be logged in to comment');
      return;
    }

    setIsSubmittingComment(true);
    try {
      await firebaseDiscussionsService.addComment(
        discussionId,
        newComment.trim(),
        currentUser.id,
        currentUser.name || 'Anonymous'
      );

      setNewComment('');
      // Reload discussion to get updated comments
      loadDiscussion();
    } catch (error) {
      console.error('Error adding comment:', error);
      Alert.alert('Error', 'Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleAddGeneralChat = async () => {
    if (!currentUser) {
      Alert.alert(
        'Error',
        'You must be logged in to add general chat messages'
      );
      return;
    }

    setIsSubmittingComment(true);
    try {
      await firebaseDiscussionsService.addGeneralChatAsComments(
        discussionId,
        10
      );
      // Reload discussion to get updated comments
      loadDiscussion();
      Alert.alert('Success', 'General chat messages added as comments!');
    } catch (error) {
      console.error('Error adding general chat:', error);
      Alert.alert('Error', 'Failed to add general chat messages');
    } finally {
      setIsSubmittingComment(false);
    }
  };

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

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Discussion</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E10600" />
          <Text style={styles.loadingText}>Loading discussion...</Text>
        </View>
      </View>
    );
  }

  if (!discussion) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Discussion</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Discussion not found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Discussion Post */}
        <View style={styles.postContainer}>
          <View style={styles.postHeader}>
            <Text style={styles.postTitle}>{discussion.title}</Text>
            <Text style={styles.postTime}>
              {formatTime(discussion.createdAt)}
            </Text>
          </View>

          <Text style={styles.postAuthor}>by {discussion.authorName}</Text>

          {discussion.description && (
            <Text style={styles.postDescription}>
              {discussion.description && getFirstUrl(discussion.description)
                ? removeFirstUrlFromText(discussion.description)
                : discussion.description}
            </Text>
          )}

          {discussion.imageUrl && (
            <Image
              source={{ uri: discussion.imageUrl }}
              style={styles.postImage}
            />
          )}

          {/* Link Preview */}
          {discussion.description && getFirstUrl(discussion.description) && (
            <LinkPreview
              url={getFirstUrl(discussion.description)!}
              lazy={false}
              disableTouch={false}
            />
          )}
        </View>

        {/* Comments Section */}
        <View style={styles.commentsSection}>
          {discussion.comments && discussion.comments.length > 0 ? (
            <FlatList
              data={discussion.comments}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <View style={styles.comment}>
                  <View style={styles.commentHeader}>
                    <Text style={styles.commentAuthor}>{item.authorName}</Text>
                    <Text style={styles.commentTime}>
                      {formatTime(item.createdAt)}
                    </Text>
                  </View>
                  <Text style={styles.commentText}>{item.text}</Text>
                </View>
              )}
              scrollEnabled={false}
            />
          ) : (
            <Text style={styles.noCommentsText}>Be the first to comment!</Text>
          )}
        </View>
      </ScrollView>

      {/* Add General Chat as Comments */}
      <View style={styles.addChatContainer}>
        <TouchableOpacity
          style={styles.addChatButton}
          onPress={handleAddGeneralChat}
          disabled={isSubmittingComment}
        >
          <MaterialIcons name="chat" size={20} color="#E10600" />
          <Text style={styles.addChatText}>Add General Chat Messages</Text>
        </TouchableOpacity>
      </View>

      {/* Add Comment */}
      <View style={styles.addCommentContainer}>
        <TextInput
          style={styles.commentInput}
          placeholder="Add a comment..."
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
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  backButton: {
    marginRight: 12,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#fff',
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  postContainer: {
    backgroundColor: '#000',
    margin: 16,
    padding: 16,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  postTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
  },
  postTime: {
    color: '#666',
    fontSize: 12,
  },
  postAuthor: {
    color: '#E10600',
    fontSize: 14,
    marginBottom: 12,
  },
  postDescription: {
    color: '#ccc',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 12,
  },
  postImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    resizeMode: 'cover',
    marginBottom: 12,
  },
  commentsSection: {
    margin: 16,
    marginTop: 0,
  },
  commentsTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  comment: {
    backgroundColor: '#111',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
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
    lineHeight: 20,
  },
  noCommentsText: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  addCommentContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
    backgroundColor: '#111',
    borderTopWidth: 1,
    borderTopColor: '#333',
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
  addChatContainer: {
    padding: 16,
    backgroundColor: '#111',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  addChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#222',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E10600',
  },
  addChatText: {
    color: '#E10600',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default DiscussionDetailScreen;
