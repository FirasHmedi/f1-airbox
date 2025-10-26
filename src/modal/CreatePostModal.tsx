/**
 * CreatePostModal Component
 * Modal for creating new posts with media support
 */

import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import { launchImageLibrary, MediaType } from 'react-native-image-picker';
import Video from 'react-native-video';
import { useUser } from '../contexts/UserContext';
import firebasePostsService from '../services/firebasePostsService';
import firebaseStorageService from '../services/firebaseStorageService';
import permissionsService from '../services/permissionsService';
import { CreatePostData, PostType } from '../types/Post';

interface CreatePostModalProps {
  visible: boolean;
  onClose: () => void;
  onPostCreated: () => void;
}

const CreatePostModal: React.FC<CreatePostModalProps> = ({
  visible,
  onClose,
  onPostCreated,
}) => {
  const { currentUser } = useUser();
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<PostType>('text');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [videoPaused, setVideoPaused] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const handleVideoPicker = async () => {
    // Request media permissions for video selection only
    const permissions = await permissionsService.requestMediaPermissions();
    const hasVideoPermission = permissions.find(
      p => p.permission === 'media_videos'
    )?.granted;

    if (!hasVideoPermission) {
      return;
    }

    // Use react-native-image-crop-picker for video selection (more robust)
    try {
      const video = await ImagePicker.openPicker({
        mediaType: 'video',
        includeBase64: false,
        compressVideoPreset: 'MediumQuality',
        maxWidth: 1920,
        maxHeight: 1080,
        quality: 0.8,
      });

      if (!video.path) {
        return;
      }

      setMediaUrl(video.path);
      setMediaType('video');
    } catch (error) {
      // If image-crop-picker fails, try react-native-image-picker as fallback

      try {
        const fallbackOptions = {
          mediaType: 'video' as MediaType,
          includeBase64: false,
        };

        launchImageLibrary(fallbackOptions, response => {
          if (response.didCancel) {
            return;
          }

          if (response.errorMessage) {
            return;
          }

          if (response.assets && response.assets[0]) {
            const asset = response.assets[0];

            if (!asset.uri) {
              return;
            }

            setMediaUrl(asset.uri);
            setMediaType('video');
          }
        });
      } catch (fallbackError) {}
    }
  };

  const handleImagePicker = async () => {
    // Request media permissions first
    const permissions = await permissionsService.requestMediaPermissions();
    const hasMediaPermission = permissions.every(result => result.granted);

    if (!hasMediaPermission) {
      return;
    }

    const options = {
      mediaType: 'photo' as MediaType,
      includeBase64: false,
      maxWidth: 1920,
      maxHeight: 1920,
      quality: 0.8,
    };

    try {
      launchImageLibrary(options, response => {
        if (response.didCancel) {
          return;
        }

        if (response.errorMessage) {
          // Handle specific overflow error
          if (response.errorMessage.includes('9223372036854775807')) {
            // Try again with absolute minimal settings
            const fallbackOptions = {
              mediaType: 'mixed' as MediaType,
              includeBase64: false,
            };

            launchImageLibrary(fallbackOptions, fallbackResponse => {
              if (fallbackResponse.errorMessage) {
                // Try one more time with just photos
                const photoOnlyOptions = {
                  mediaType: 'photo' as MediaType,
                  includeBase64: false,
                };

                launchImageLibrary(photoOnlyOptions, photoResponse => {
                  if (photoResponse.errorMessage) {
                    return;
                  }
                  // Process photo response
                  if (photoResponse.assets && photoResponse.assets[0]) {
                    const asset = photoResponse.assets[0];
                    setMediaUrl(asset.uri);
                    setMediaType('image');
                  }
                });
                return;
              }
              // Process fallback response
              if (fallbackResponse.assets && fallbackResponse.assets[0]) {
                const asset = fallbackResponse.assets[0];
                setMediaUrl(asset.uri);
                if (asset.type?.startsWith('video/')) {
                  setMediaType('video');
                } else if (asset.type?.startsWith('image/gif')) {
                  setMediaType('gif');
                } else {
                  setMediaType('image');
                }
              }
            });
            return;
          }
          return;
        }

        if (response.assets && response.assets[0]) {
          const asset = response.assets[0];

          if (!asset.uri) {
            return;
          }

          setMediaUrl(asset.uri);

          // Determine media type
          if (asset.type?.startsWith('video/')) {
            setMediaType('video');
          } else if (asset.type?.startsWith('image/gif')) {
            setMediaType('gif');
          } else {
            setMediaType('image');
          }
        } else {
        }
      });
    } catch (error) {}
  };

  const handleSubmit = async () => {
    if (!currentUser) {
      return;
    }

    // Validate that there's either content or media

    if (!content.trim() && !mediaUrl) {
      return;
    }

    if (content.length > 500) {
      return;
    }

    setIsSubmitting(true);

    try {
      let uploadedMediaUrl: string | undefined;

      // Upload media to Firebase Storage if present
      if (mediaUrl && mediaType !== 'text') {
        setIsUploading(true);
        setUploadProgress(0);

        try {
          const mediaTypeForStorage = mediaType === 'gif' ? 'image' : mediaType;

          uploadedMediaUrl = await firebaseStorageService.uploadFile(
            mediaUrl,
            currentUser.id,
            mediaTypeForStorage as 'image' | 'video'
          );

          setUploadProgress(100);
          setIsUploading(false);
        } catch (uploadError) {
          setIsUploading(false);
          throw uploadError;
        }
      }

      console.log('Creating post with data:', {
        userId: currentUser.id,
        userName: currentUser.name,
        content: content.trim(),
        originalMediaType: mediaType,
        uploadedMediaUrl: uploadedMediaUrl || undefined,
      });

      // Determine the actual post type based on what we have
      let actualPostType: 'text' | 'image' | 'video' | 'gif' = 'text';
      let actualMediaType: 'image' | 'video' | 'gif' | undefined;

      if (uploadedMediaUrl) {
        if (mediaType === 'gif') {
          actualPostType = 'gif';
          actualMediaType = 'gif';
        } else if (mediaType === 'video') {
          actualPostType = 'video';
          actualMediaType = 'video';
        } else if (mediaType === 'image') {
          actualPostType = 'image';
          actualMediaType = 'image';
        }
      } else if (content.trim()) {
        actualPostType = 'text';
      }

      const postData: CreatePostData = {
        content: content.trim() || undefined,
        type: actualPostType,
        mediaUrl: uploadedMediaUrl || undefined,
        mediaType: actualMediaType,
      };

      const _createdPost = await firebasePostsService.createPost(
        currentUser.id,
        currentUser.name,
        postData
      );

      // Reset form
      setContent('');
      setMediaUrl(null);
      setMediaType('text');
      setVideoPaused(true);

      onPostCreated();
      onClose();
    } catch (error) {
      // Error logged - no popup needed
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setContent('');
      setMediaUrl(null);
      setMediaType('text');
      setVideoPaused(true);
      onClose();
    }
  };

  const removeMedia = () => {
    setMediaUrl(null);
    setMediaType('text');
    setVideoPaused(true);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} disabled={isSubmitting}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Create Post</Text>
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={isSubmitting || isUploading}
            style={[
              styles.postButton,
              (isSubmitting || isUploading) && styles.postButtonDisabled,
            ]}
          >
            {isSubmitting || isUploading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.postButtonText}>Post</Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Author Info */}
          <View style={styles.authorInfo}>
            <Text style={styles.authorName}>{currentUser?.name || 'User'}</Text>
          </View>

          {/* Text Input */}
          <TextInput
            style={styles.textInput}
            placeholder="What's happening in F1 today?"
            placeholderTextColor="#666666"
            value={content}
            onChangeText={setContent}
            multiline
            maxLength={500}
            editable={!isSubmitting}
          />

          {/* Character Count */}
          <Text style={styles.characterCount}>{content.length}/500</Text>

          {/* Media Preview */}
          {mediaUrl && (
            <View style={styles.mediaContainer}>
              <View style={styles.mediaHeader}>
                <Text style={styles.mediaTypeText}>
                  {mediaType === 'gif'
                    ? 'GIF'
                    : mediaType === 'video'
                    ? 'Video'
                    : 'Image'}
                </Text>
                <TouchableOpacity onPress={removeMedia} disabled={isSubmitting}>
                  <MaterialIcons name="close" size={20} color="#666666" />
                </TouchableOpacity>
              </View>
              {mediaType === 'image' || mediaType === 'gif' ? (
                <Image source={{ uri: mediaUrl }} style={styles.mediaPreview} />
              ) : (
                <View style={styles.videoPreview}>
                  <Video
                    source={{ uri: mediaUrl }}
                    style={styles.videoPlayer}
                    paused={videoPaused}
                    resizeMode="contain"
                    repeat={false}
                    muted={false}
                    controls={false}
                    onLoad={() => {}}
                    onError={() => {}}
                    onLoadStart={() => {}}
                  />
                  {videoPaused && (
                    <TouchableOpacity
                      style={styles.videoPlayButton}
                      onPress={() => {
                        setVideoPaused(false);
                      }}
                    >
                      <MaterialIcons
                        name="play-circle-filled"
                        size={48}
                        color="#FFFFFF"
                      />
                    </TouchableOpacity>
                  )}
                  {!videoPaused && (
                    <TouchableOpacity
                      style={styles.videoPauseButton}
                      onPress={() => {
                        setVideoPaused(true);
                      }}
                    >
                      <MaterialIcons
                        name="pause-circle-filled"
                        size={48}
                        color="#FFFFFF"
                      />
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          )}

          {/* Upload Progress */}
          {isUploading && (
            <View style={styles.uploadProgressContainer}>
              <Text style={styles.uploadProgressText}>
                Uploading {mediaType}... {uploadProgress}%
              </Text>
              <View style={styles.progressBar}>
                <View
                  style={[styles.progressFill, { width: `${uploadProgress}%` }]}
                />
              </View>
            </View>
          )}

          {/* Media Pickers */}
          <View style={styles.mediaPickerContainer}>
            <TouchableOpacity
              style={styles.mediaPicker}
              onPress={handleImagePicker}
              disabled={isSubmitting}
            >
              <MaterialIcons
                name="add-photo-alternate"
                size={24}
                color="#E10600"
              />
              <Text style={styles.mediaPickerText}>Add Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.mediaPicker}
              onPress={handleVideoPicker}
              disabled={isSubmitting}
            >
              <MaterialIcons name="videocam" size={24} color="#E10600" />
              <Text style={styles.mediaPickerText}>Select Video</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  cancelButton: {
    color: '#E10600',
    fontSize: 16,
    fontWeight: '500',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  postButton: {
    backgroundColor: '#E10600',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  postButtonDisabled: {
    backgroundColor: '#333333',
  },
  postButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 16,
  },
  authorName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  textInput: {
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 24,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  characterCount: {
    color: '#666666',
    fontSize: 12,
    textAlign: 'right',
    marginTop: 8,
  },
  mediaContainer: {
    marginTop: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333333',
    overflow: 'hidden',
  },
  mediaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#1a1a1a',
  },
  mediaTypeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  mediaPreview: {
    width: '100%',
    height: 200,
  },
  videoPreview: {
    width: '100%',
    height: 200,
    backgroundColor: '#000000',
    position: 'relative',
    overflow: 'hidden',
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
  },
  videoPlayButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -24 }, { translateY: -24 }],
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoPauseButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -24 }, { translateY: -24 }],
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoText: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 8,
  },
  uploadProgressContainer: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  uploadProgressText: {
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 8,
    textAlign: 'center',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#333333',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#E10600',
    borderRadius: 2,
  },
  mediaPickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 12,
  },
  mediaPicker: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333333',
    borderStyle: 'dashed',
  },
  mediaPickerText: {
    color: '#E10600',
    fontSize: 16,
    marginLeft: 8,
    fontWeight: '500',
  },
});

export default CreatePostModal;
