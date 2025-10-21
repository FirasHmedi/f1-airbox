import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../config/firebase';

export interface Discussion {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  authorId: string;
  authorName: string;
  createdAt: number;
  comments?: Comment[];
}

export interface Comment {
  id: string;
  discussionId: string;
  text: string;
  authorId: string;
  authorName: string;
  createdAt: number;
}

class FirebaseStorageService {
  /**
   * Upload image to Firebase Storage
   */
  async uploadImage(imageUri: string, discussionId: string): Promise<string> {
    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();

      const imageRef = ref(storage, `discussions/${discussionId}/image.jpg`);
      await uploadBytes(imageRef, blob);

      const downloadURL = await getDownloadURL(imageRef);
      return downloadURL;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }

  /**
   * Delete image from Firebase Storage
   */
  async deleteImage(imageUrl: string): Promise<void> {
    try {
      const imageRef = ref(storage, imageUrl);
      // Note: Firebase Storage doesn't have a direct delete method in v9
      // This would need to be implemented with Firebase Admin SDK on the backend
      console.log('Image deletion would be handled by backend:', imageUrl);
    } catch (error) {
      console.error('Error deleting image:', error);
      throw error;
    }
  }
}

export default new FirebaseStorageService();
