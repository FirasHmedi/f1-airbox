/**
 * Firebase Posts Service
 * Handles post creation, fetching, and reactions
 */

import {
  get,
  off,
  onValue,
  push,
  ref,
  remove,
  set,
  update,
} from 'firebase/database';
import { database } from '../config/firebase';
import { CreatePostData, Post } from '../types/Post';

class FirebasePostsService {
  private postsRef = ref(database, 'posts');
  private reactionsRef = ref(database, 'postReactions');
  private listeners: { [key: string]: any } = {};

  /**
   * Create a new post
   */
  async createPost(
    authorId: string,
    authorName: string,
    postData: CreatePostData
  ): Promise<Post> {
    try {
      const newPostRef = push(this.postsRef);
      const post: Post = {
        id: newPostRef.key!,
        authorId,
        authorName,
        content: postData.content?.trim() || undefined,
        type: postData.type,
        mediaUrl: postData.mediaUrl,
        mediaType: postData.mediaType,
        reactions: {
          likes: 0,
          dislikes: 0,
        },
        createdAt: new Date().toISOString(),
      };

      // Remove undefined values for Firebase compatibility
      const firebasePost = Object.fromEntries(
        Object.entries(post).filter(([_, value]) => value !== undefined)
      );

      await set(newPostRef, firebasePost);
      return post;
    } catch (error) {
      console.error('Error creating post:', error);
      throw new Error('Failed to create post');
    }
  }

  /**
   * Fetch posts with pagination
   */
  async fetchPosts(
    _lastPostId: string | null = null,
    limit: number = 20
  ): Promise<{ posts: Post[]; hasMore: boolean }> {
    try {
      // Use a simpler query without ordering to avoid index requirements
      const snapshot = await get(this.postsRef);
      const posts: Post[] = [];

      if (snapshot.exists()) {
        snapshot.forEach(childSnapshot => {
          const post = childSnapshot.val() as Post;
          posts.push(post);
        });

        // Sort by createdAt in JavaScript instead of using Firebase ordering
        posts.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }

      const hasMore = posts.length > limit;
      const resultPosts = hasMore ? posts.slice(0, limit) : posts;

      return {
        posts: resultPosts,
        hasMore,
      };
    } catch (error) {
      console.error('Error fetching posts:', error);
      throw new Error('Failed to fetch posts');
    }
  }

  /**
   * Get a single post by ID
   */
  async getPostById(postId: string): Promise<Post | null> {
    try {
      const postRef = ref(database, `posts/${postId}`);
      const snapshot = await get(postRef);

      if (snapshot.exists()) {
        return snapshot.val() as Post;
      }
      return null;
    } catch (error) {
      console.error('Error fetching post:', error);
      throw new Error('Failed to fetch post');
    }
  }

  /**
   * React to a post (like or dislike)
   */
  async reactToPost(
    postId: string,
    userId: string,
    reaction: 'like' | 'dislike'
  ): Promise<void> {
    try {
      const reactionKey = `${postId}_${userId}`;
      const reactionRef = ref(database, `postReactions/${reactionKey}`);

      // Check if user already reacted
      const existingReaction = await get(reactionRef);

      if (existingReaction.exists()) {
        const currentReaction = existingReaction.val();

        // If same reaction, remove it
        if (currentReaction.reaction === reaction) {
          await remove(reactionRef);
          await this.updatePostReactionCount(postId, reaction, -1);
        } else {
          // If different reaction, update it
          await set(reactionRef, {
            postId,
            userId,
            reaction,
            timestamp: Date.now(),
          });
          await this.updatePostReactionCount(
            postId,
            currentReaction.reaction,
            -1
          );
          await this.updatePostReactionCount(postId, reaction, 1);
        }
      } else {
        // New reaction
        await set(reactionRef, {
          postId,
          userId,
          reaction,
          timestamp: Date.now(),
        });
        await this.updatePostReactionCount(postId, reaction, 1);
      }
    } catch (error) {
      console.error('Error reacting to post:', error);
      throw new Error('Failed to react to post');
    }
  }

  /**
   * Update post reaction counts
   */
  private async updatePostReactionCount(
    postId: string,
    reaction: 'like' | 'dislike',
    delta: number
  ): Promise<void> {
    try {
      const postRef = ref(database, `posts/${postId}`);
      const snapshot = await get(postRef);

      if (snapshot.exists()) {
        const post = snapshot.val() as Post;
        const newCount = Math.max(
          0,
          (post.reactions as any)[reaction + 's'] + delta
        );

        // Update the reactions object directly
        const updatedReactions = {
          ...post.reactions,
          [reaction + 's']: newCount,
        };

        await update(postRef, {
          reactions: updatedReactions,
        });
      }
    } catch (error) {
      console.error('Error updating reaction count:', error);
    }
  }

  /**
   * Get user's reaction to a post
   */
  async getUserReaction(
    postId: string,
    userId: string
  ): Promise<'like' | 'dislike' | null> {
    try {
      const reactionKey = `${postId}_${userId}`;
      const reactionRef = ref(database, `postReactions/${reactionKey}`);
      const snapshot = await get(reactionRef);

      if (snapshot.exists()) {
        const reaction = snapshot.val();
        return reaction.reaction;
      }
      return null;
    } catch (error) {
      console.error('Error getting user reaction:', error);
      return null;
    }
  }

  /**
   * Listen to posts in real-time
   */
  listenToPosts(
    callback: (posts: Post[]) => void,
    limit: number = 20
  ): () => void {
    // Use simple listener without ordering to avoid index requirements
    const listener = onValue(this.postsRef, snapshot => {
      const posts: Post[] = [];

      if (snapshot.exists()) {
        snapshot.forEach(childSnapshot => {
          const post = childSnapshot.val() as Post;
          posts.push(post);
        });

        // Sort by createdAt in JavaScript instead of using Firebase ordering
        posts.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }

      // Apply limit after sorting
      const limitedPosts = posts.slice(0, limit);
      callback(limitedPosts);
    });

    const unsubscribe = () => {
      off(this.postsRef, 'value', listener);
    };

    this.listeners.posts = unsubscribe;
    return unsubscribe;
  }

  /**
   * Clean up all listeners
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
const firebasePostsService = new FirebasePostsService();
export default firebasePostsService;
