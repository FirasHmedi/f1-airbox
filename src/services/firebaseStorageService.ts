/**
 * Firebase Storage Service
 * Handles file uploads to Firebase Storage
 */

import {
  deleteObject,
  getDownloadURL,
  getMetadata,
  getStorage,
  putFile,
  ref,
} from '@react-native-firebase/storage';

class FirebaseStorageService {
  private getFileExtension(uri: string): string {
    const extension = uri.split('.').pop()?.toLowerCase();
    return extension || 'jpg';
  }

  private getMimeType(
    extension: string,
    mediaType: 'image' | 'video' | 'gif'
  ): string {
    switch (extension) {
      case 'jpg':
      case 'jpeg':
        return 'image/jpeg';
      case 'png':
        return 'image/png';
      case 'gif':
        return 'image/gif';
      case 'mp4':
        return 'video/mp4';
      case 'mov':
        return 'video/quicktime';
      case 'webm':
        return 'video/webm';
      default:
        return mediaType === 'video' ? 'video/mp4' : 'image/jpeg';
    }
  }

  private generateFileName(
    userId: string,
    mediaType: 'image' | 'video' | 'gif'
  ): string {
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 15);
    return `media/${userId}/${mediaType}_${timestamp}_${randomId}`;
  }

  async uploadFile(
    fileUri: string,
    userId: string,
    mediaType: 'image' | 'video' | 'gif'
  ): Promise<string> {
    try {
      const extension = this.getFileExtension(fileUri);
      const fileName = `${this.generateFileName(
        userId,
        mediaType
      )}.${extension}`;
      const mimeType = this.getMimeType(extension, mediaType);

      // Create reference to the file
      const reference = ref(getStorage(), fileName);

      // Upload the file
      const uploadTask = putFile(reference, fileUri, {
        contentType: mimeType,
      });

      // Wait for upload to complete
      await uploadTask;

      // Get the download URL
      const downloadUrl = await getDownloadURL(reference);

      return downloadUrl;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw new Error('Failed to upload file');
    }
  }

  async uploadMultipleFiles(
    fileUris: string[],
    userId: string,
    mediaType: 'image' | 'video' | 'gif'
  ): Promise<string[]> {
    try {
      const uploadPromises = fileUris.map(uri =>
        this.uploadFile(uri, userId, mediaType)
      );

      const downloadUrls = await Promise.all(uploadPromises);
      return downloadUrls;
    } catch (error) {
      console.error('Error uploading multiple files:', error);
      throw new Error('Failed to upload files');
    }
  }

  async deleteFile(downloadUrl: string): Promise<void> {
    try {
      // Extract file path from download URL
      // RN's URL polyfill implements pathname, but its type definitions omit it.
      const url = new URL(downloadUrl) as URL & { pathname: string };
      const pathMatch = url.pathname.match(/\/o\/(.+)\?/);

      if (pathMatch) {
        const filePath = decodeURIComponent(pathMatch[1]);
        const reference = ref(getStorage(), filePath);
        await deleteObject(reference);
      }
    } catch (error) {
      console.error('Error deleting file:', error);
      // Don't throw error for delete operations to avoid breaking the app
    }
  }

  async getFileMetadata(downloadUrl: string): Promise<any> {
    try {
      // RN's URL polyfill implements pathname, but its type definitions omit it.
      const url = new URL(downloadUrl) as URL & { pathname: string };
      const pathMatch = url.pathname.match(/\/o\/(.+)\?/);

      if (pathMatch) {
        const filePath = decodeURIComponent(pathMatch[1]);
        const reference = ref(getStorage(), filePath);
        return await getMetadata(reference);
      }

      return null;
    } catch (error) {
      console.error('Error getting file metadata:', error);
      return null;
    }
  }
}

export default new FirebaseStorageService();
