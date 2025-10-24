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
      const discussionRef = ref(database, `discussions/${discussionId}`);
      const snapshot = await get(discussionRef);

      if (snapshot.exists()) {
        const data = snapshot.val();
        if (data && data.title && !data.isDelete) {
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
            if (discussion && discussion.title && !discussion.isDelete) {
              // Check if discussion exists, has required fields, and is not deleted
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

      return discussions;
    } catch (error) {
      console.error('Error getting discussions:', error);
      return [];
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

  /**
   * Delete a discussion (only by the author) - soft delete using isDelete flag
   */
  async deleteDiscussion(
    discussionId: string,
    authorId: string
  ): Promise<void> {
    try {
      // First, get the discussion to verify ownership
      const discussion = await this.getDiscussionById(discussionId);

      if (!discussion) {
        throw new Error('Discussion not found');
      }

      // Check if the current user is the author
      if (discussion.authorId !== authorId) {
        throw new Error('You can only delete your own discussions');
      }

      // Set isDelete flag instead of removing the discussion
      const discussionRef = ref(database, `discussions/${discussionId}`);
      await set(ref(database, `discussions/${discussionId}/isDelete`), true);

      console.log('Discussion marked as deleted');
    } catch (error) {
      console.error('Error deleting discussion:', error);
      throw error;
    }
  }
}

export default new FirebaseDiscussionsService();
