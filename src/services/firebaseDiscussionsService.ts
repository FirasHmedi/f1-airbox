import { get, push, ref, serverTimestamp, set } from 'firebase/database';
import { database } from '../config/firebase';
import firebaseStorageService, {
  Comment,
  Discussion,
} from './firebaseStorageService';

class FirebaseDiscussionsService {
  private discussionsRef = ref(database, 'discussions');

  /**
   * Create a new discussion
   */
  async createDiscussion(
    title: string,
    description: string,
    authorId: string,
    authorName: string,
    imageUri?: string
  ): Promise<string> {
    try {
      // Push to Realtime Database
      const newDiscussionRef = push(this.discussionsRef);
      const discussionId = newDiscussionRef.key!;

      // Upload image if provided
      let imageUrl: string | undefined;
      if (imageUri) {
        imageUrl = await firebaseStorageService.uploadImage(
          imageUri,
          discussionId
        );
      }

      // Create the discussion data
      const discussionData = {
        title,
        description,
        authorId,
        authorName,
        createdAt: serverTimestamp(),
        comments: {},
        ...(imageUrl && { imageUrl }),
      };

      // Set the discussion data
      await set(newDiscussionRef, discussionData);

      return discussionId;
    } catch (error) {
      console.error('Error creating discussion:', error);
      throw error;
    }
  }

  /**
   * Get a single discussion by ID
   */
  async getDiscussionById(discussionId: string): Promise<Discussion | null> {
    try {
      // Handle special case for general chat
      if (discussionId === 'general-chat') {
        return {
          id: 'general-chat',
          title: 'General Chat',
          description:
            'Welcome to the F1 community! Share your thoughts and discuss everything F1.',
          authorId: 'system',
          authorName: 'F1 Community',
          createdAt: Date.now(),
          comments: [],
        };
      }

      const discussionRef = ref(database, `discussions/${discussionId}`);
      const snapshot = await get(discussionRef);

      if (snapshot.exists()) {
        const data = snapshot.val();
        if (data && data.title) {
          return {
            id: discussionId,
            title: data.title,
            description: data.description || '',
            imageUrl: data.imageUrl,
            authorId: data.authorId,
            authorName: data.authorName,
            createdAt: data.createdAt || Date.now(),
            comments:
              data.comments && typeof data.comments === 'object'
                ? Object.values(data.comments)
                : [],
          };
        }
      }

      return null;
    } catch (error) {
      console.error('Error getting discussion by ID:', error);
      return null;
    }
  }

  /**
   * Get all discussions
   */
  async getDiscussions(): Promise<Discussion[]> {
    try {
      const snapshot = await get(this.discussionsRef);
      const discussions: Discussion[] = [];

      if (snapshot.exists()) {
        const data = snapshot.val();

        // Check if data is not null and is an object
        if (data && typeof data === 'object') {
          // Convert to array and sort by creation time (newest first)
          Object.keys(data).forEach(key => {
            const discussion = data[key];
            if (discussion && discussion.title) {
              // Check if discussion exists and has required fields
              discussions.push({
                id: key,
                title: discussion.title,
                description: discussion.description || '',
                imageUrl: discussion.imageUrl,
                authorId: discussion.authorId,
                authorName: discussion.authorName,
                createdAt: discussion.createdAt || Date.now(),
                comments:
                  discussion.comments && typeof discussion.comments === 'object'
                    ? Object.values(discussion.comments)
                    : [],
              });
            }
          });

          // Sort by creation time (newest first) - handle both timestamp and serverTimestamp formats
          discussions.sort((a, b) => {
            const aTime =
              typeof a.createdAt === 'number' ? a.createdAt : Date.now();
            const bTime =
              typeof b.createdAt === 'number' ? b.createdAt : Date.now();
            return bTime - aTime;
          });
        }
      }

      // Add General Chat as the first discussion
      const generalChat: Discussion = {
        id: 'general-chat',
        title: 'General Chat',
        description:
          'Welcome to the F1 community! Share your thoughts and discuss everything F1.',
        authorId: 'system',
        authorName: 'F1 Community',
        createdAt: Date.now(),
        comments: [],
      };

      // Add General Chat at the beginning
      discussions.unshift(generalChat);

      // Ensure we always return at least General Chat
      return discussions.length > 0 ? discussions : [generalChat];
    } catch (error) {
      console.error('Error getting discussions:', error);

      // Return General Chat even if there's an error
      const generalChat: Discussion = {
        id: 'general-chat',
        title: 'General Chat',
        description:
          'Welcome to the F1 community! Share your thoughts and discuss everything F1.',
        authorId: 'system',
        authorName: 'F1 Community',
        createdAt: Date.now(),
        comments: [],
      };

      return [generalChat];
    }
  }

  /**
   * Add a comment to a discussion
   */
  async addComment(
    discussionId: string,
    text: string,
    authorId: string,
    authorName: string
  ): Promise<void> {
    try {
      const discussionRef = ref(database, `discussions/${discussionId}`);
      const commentsRef = ref(database, `discussions/${discussionId}/comments`);

      const comment: Comment = {
        id: Date.now().toString(),
        discussionId,
        text,
        authorId,
        authorName,
        createdAt: Date.now(),
      };

      // Push comment to the comments subcollection
      const newCommentRef = push(commentsRef);
      await set(newCommentRef, comment);
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  }

  /**
   * Get comments for a discussion
   */
  async getComments(discussionId: string): Promise<Comment[]> {
    try {
      const commentsRef = ref(database, `discussions/${discussionId}/comments`);
      const snapshot = await get(commentsRef);

      const comments: Comment[] = [];

      if (snapshot.exists()) {
        const data = snapshot.val();

        // Check if data is not null and is an object
        if (data && typeof data === 'object') {
          Object.values(data).forEach((comment: any) => {
            if (comment && comment.text) {
              // Check if comment exists and has required fields
              comments.push(comment);
            }
          });

          // Sort by creation time (oldest first)
          comments.sort((a, b) => a.createdAt - b.createdAt);
        }
      }

      return comments;
    } catch (error) {
      console.error('Error getting comments:', error);
      throw error;
    }
  }
}

export default new FirebaseDiscussionsService();
