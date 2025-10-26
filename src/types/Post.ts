/**
 * Post Types and Interfaces
 * Defines the structure for posts in the F1 Widgi community
 */

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  content?: string;
  type: PostType;
  mediaUrl?: string;
  mediaType?: MediaType;
  reactions: PostReactions;
  createdAt: string;
  updatedAt?: string;
}

export type PostType = 'text' | 'image' | 'video' | 'gif';

export type MediaType = 'image' | 'video' | 'gif';

export interface PostReactions {
  likes: number;
  dislikes: number;
  userReaction?: 'like' | 'dislike';
}

export interface CreatePostData {
  content?: string;
  type: PostType;
  mediaUrl?: string;
  mediaType?: MediaType;
}

export interface PostReaction {
  postId: string;
  userId: string;
  reaction: 'like' | 'dislike';
  timestamp: number;
}
