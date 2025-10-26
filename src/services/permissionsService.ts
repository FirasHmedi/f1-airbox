/**
 * Permissions Service
 * Handles runtime permissions for camera, media, and storage
 */

import { PermissionsAndroid, Platform } from 'react-native';

export interface PermissionResult {
  granted: boolean;
  permission: string;
}

class PermissionsService {
  /**
   * Request media permissions (images and videos)
   */
  async requestMediaPermissions(): Promise<PermissionResult[]> {
    if (Platform.OS !== 'android') {
      return [
        { granted: true, permission: 'media_images' },
        { granted: true, permission: 'media_videos' },
      ];
    }

    const results: PermissionResult[] = [];

    try {
      // Request READ_MEDIA_IMAGES permission
      const imagesGranted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
        {
          title: 'Media Access Permission',
          message:
            'This app needs access to your photos to let you select images for posts.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );

      results.push({
        granted: imagesGranted === PermissionsAndroid.RESULTS.GRANTED,
        permission: 'media_images',
      });

      // Request READ_MEDIA_VIDEO permission
      const videosGranted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
        {
          title: 'Media Access Permission',
          message:
            'This app needs access to your videos to let you select videos for posts.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );

      results.push({
        granted: videosGranted === PermissionsAndroid.RESULTS.GRANTED,
        permission: 'media_videos',
      });

      return results;
    } catch (error) {
      console.error('Error requesting media permissions:', error);
      return [
        { granted: false, permission: 'media_images' },
        { granted: false, permission: 'media_videos' },
      ];
    }
  }
}

export default new PermissionsService();
