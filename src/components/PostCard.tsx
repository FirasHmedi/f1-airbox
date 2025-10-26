/**
 * PostCard Component
 * Displays individual posts with reactions
 */

import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Dimensions,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Video from 'react-native-video';
import { useUser } from '../contexts/UserContext';
import firebasePostsService from '../services/firebasePostsService';
import { Post } from '../types/Post';

interface PostCardProps {
  post: Post;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { currentUser } = useUser();
  const [isReacting, setIsReacting] = useState(false);
  const [userReaction, setUserReaction] = useState<'like' | 'dislike' | null>(
    null
  );
  const [localReactions, setLocalReactions] = useState(post.reactions);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoPaused, setVideoPaused] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [showVideoControls, setShowVideoControls] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showFullscreenControls, setShowFullscreenControls] = useState(false);
  const [storedVideoProgress, setStoredVideoProgress] = useState(0);
  const videoRef = useRef(null);
  const fullscreenVideoRef = useRef(null);
  const controlsTimeoutRef = useRef(null);
  const fullscreenTimeoutRef = useRef(null);

  // Format time helper function
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Sync video state when entering fullscreen
  // const syncVideoState = () => {
  //   if (fullscreenVideoRef.current) {
  //     // Sync current time
  //     fullscreenVideoRef.current.seek(videoProgress);
  //   }
  // };

  // Sync video state when fullscreen video loads
  useEffect(() => {
    if (isFullscreen && fullscreenVideoRef.current) {
      const progressToSync =
        storedVideoProgress > 0 ? storedVideoProgress : videoProgress;
      if (progressToSync > 0) {
        setTimeout(() => {
          if (fullscreenVideoRef.current) {
            fullscreenVideoRef.current.seek(progressToSync);
            setVideoProgress(progressToSync);
          }
        }, 200);
      }
    }
  }, [isFullscreen, storedVideoProgress]);

  useEffect(() => {
    if (currentUser) {
      loadUserReaction();
    }
  }, [currentUser, post.id]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      if (fullscreenTimeoutRef.current) {
        clearTimeout(fullscreenTimeoutRef.current);
      }
    };
  }, []);

  // Handle hardware back button when in fullscreen
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (isFullscreen && videoRef.current) {
          videoRef.current.dismissFullscreenPlayer();
          return true; // Prevent default back behavior
        }
        return false; // Allow default back behavior
      }
    );

    return () => backHandler.remove();
  }, [isFullscreen]);

  const loadUserReaction = async () => {
    if (!currentUser) return;

    try {
      const reaction = await firebasePostsService.getUserReaction(
        post.id,
        currentUser.id
      );
      setUserReaction(reaction);
    } catch (error) {}
  };

  const handleReaction = async (reaction: 'like' | 'dislike') => {
    if (!currentUser || isReacting) return;

    const isRemovingReaction = userReaction === reaction;
    const newUserReaction = isRemovingReaction ? null : reaction;

    // Update UI immediately for instant feedback
    setUserReaction(newUserReaction);

    // Update local reaction counts immediately
    setLocalReactions(prevReactions => {
      const newReactions = { ...prevReactions };

      if (isRemovingReaction) {
        // Removing reaction - decrease count
        (newReactions as any)[reaction + 's'] = Math.max(
          0,
          (newReactions as any)[reaction + 's'] - 1
        );
      } else {
        // Adding new reaction
        if (userReaction && userReaction !== reaction) {
          // User had a different reaction - decrease the old one
          (newReactions as any)[userReaction + 's'] = Math.max(
            0,
            (newReactions as any)[userReaction + 's'] - 1
          );
        }
        // Increase the new reaction count
        (newReactions as any)[reaction + 's'] =
          ((newReactions as any)[reaction + 's'] || 0) + 1;
      }

      return newReactions;
    });

    setIsReacting(true);

    try {
      await firebasePostsService.reactToPost(post.id, currentUser.id, reaction);
    } catch (error) {
      // Revert UI state on error
      setUserReaction(userReaction);
      setLocalReactions(post.reactions);
    } finally {
      setIsReacting(false);
    }
  };

  const formatTimeAgo = (dateString: string): string => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffInSeconds = Math.floor(
      (now.getTime() - postDate.getTime()) / 1000
    );

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  const renderMedia = () => {
    if (!post.mediaUrl) return null;

    if (post.type === 'image') {
      return (
        <Image
          source={{ uri: post.mediaUrl }}
          style={styles.mediaImage}
          resizeMode="cover"
        />
      );
    }

    if (post.type === 'gif') {
      return (
        <View style={styles.gifContainer}>
          <Image
            source={{ uri: post.mediaUrl }}
            style={styles.gifImage}
            resizeMode="contain"
          />
          <View style={styles.gifBadge}>
            <Text style={styles.gifText}>GIF</Text>
          </View>
        </View>
      );
    }

    if (post.type === 'video') {
      console.log('Rendering video:', {
        mediaUrl: post.mediaUrl,
        videoPaused: videoPaused,
        isVideoPlaying: isVideoPlaying,
      });

      return (
        <View
          style={[
            styles.videoContainer,
            isFullscreen && styles.videoContainerFullscreen,
          ]}
        >
          <Video
            ref={videoRef}
            source={{ uri: post.mediaUrl }}
            style={styles.videoPlayer}
            paused={videoPaused}
            resizeMode="contain"
            repeat={false}
            muted={false}
            controls={false}
            fullscreen={false}
            onLoad={data => {
              setIsVideoPlaying(true);
              setVideoDuration(data.duration || 0);
            }}
            onProgress={data => {
              setVideoProgress(data.currentTime);
            }}
            onSeek={data => {
              setVideoProgress(data.currentTime);
            }}
            onError={_error => {}}
            onLoadStart={() => {}}
          />

          {/* Video Controls Overlay */}
          <TouchableOpacity
            style={styles.videoOverlay}
            onPress={() => {
              setShowVideoControls(!showVideoControls);
              if (!showVideoControls) {
                // Auto-hide controls after 3 seconds
                if (controlsTimeoutRef.current) {
                  clearTimeout(controlsTimeoutRef.current);
                }
                controlsTimeoutRef.current = setTimeout(() => {
                  setShowVideoControls(false);
                }, 3000);
              } else {
                // Clear timeout when hiding controls
                if (controlsTimeoutRef.current) {
                  clearTimeout(controlsTimeoutRef.current);
                }
              }
            }}
            activeOpacity={1}
          >
            {showVideoControls && (
              <View style={styles.videoControlsContainer}>
                {/* Progress Bar */}
                <View style={styles.progressBarContainer}>
                  <TouchableOpacity
                    style={styles.progressBar}
                    onPress={event => {
                      if (videoDuration > 0 && videoRef.current) {
                        const { locationX } = event.nativeEvent;
                        const progressBarWidth =
                          event.currentTarget.offsetWidth || 200; // fallback width
                        const seekTime =
                          (locationX / progressBarWidth) * videoDuration;
                        videoRef.current.seek(seekTime);
                        setVideoProgress(seekTime);
                      }
                    }}
                    activeOpacity={1}
                  >
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width:
                            videoDuration > 0
                              ? `${(videoProgress / videoDuration) * 100}%`
                              : '0%',
                        },
                      ]}
                    />
                  </TouchableOpacity>
                </View>

                {/* Time Display */}
                <View style={styles.timeContainer}>
                  <Text style={styles.timeText}>
                    {formatTime(videoProgress)} / {formatTime(videoDuration)}
                  </Text>
                </View>

                {/* Control Buttons */}
                <View style={styles.controlButtons}>
                  {/* Back Button (only in fullscreen) */}
                  {isFullscreen && (
                    <TouchableOpacity
                      style={styles.controlButton}
                      onPress={() => {
                        if (videoRef.current) {
                          videoRef.current.dismissFullscreenPlayer();
                        }
                      }}
                    >
                      <MaterialIcons
                        name="arrow-back"
                        size={24}
                        color="#FFFFFF"
                      />
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.controlButton}
                    onPress={() => {
                      setVideoPaused(!videoPaused);
                    }}
                  >
                    <MaterialIcons
                      name={videoPaused ? 'play-arrow' : 'pause'}
                      size={32}
                      color="#FFFFFF"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.controlButton}
                    onPress={() => {
                      console.log(
                        'Fullscreen button pressed, current state:',
                        isFullscreen
                      );
                      if (!isFullscreen) {
                        // Store current video progress before entering fullscreen
                        setStoredVideoProgress(videoProgress);
                        console.log(
                          'Storing video progress before fullscreen:',
                          videoProgress
                        );

                        setIsFullscreen(true);
                        setShowFullscreenControls(true);

                        // Auto-hide fullscreen controls after 3 seconds
                        if (fullscreenTimeoutRef.current) {
                          clearTimeout(fullscreenTimeoutRef.current);
                        }
                        fullscreenTimeoutRef.current = setTimeout(() => {
                          setShowFullscreenControls(false);
                        }, 3000);
                      } else {
                        setIsFullscreen(false);
                        setShowFullscreenControls(false);
                      }
                    }}
                  >
                    <MaterialIcons
                      name={isFullscreen ? 'fullscreen-exit' : 'fullscreen'}
                      size={24}
                      color="#FFFFFF"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Play/Pause Button (when controls are hidden) */}
            {!showVideoControls && (
              <TouchableOpacity
                style={styles.videoPlayButton}
                onPress={() => {
                  setVideoPaused(!videoPaused);
                }}
              >
                <MaterialIcons
                  name={
                    videoPaused ? 'play-circle-filled' : 'pause-circle-filled'
                  }
                  size={48}
                  color="#FFFFFF"
                />
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        </View>
      );
    }

    return null;
  };

  // Fullscreen Modal
  const renderFullscreenModal = () => {
    if (!isFullscreen) return null;

    return (
      <Modal
        visible={isFullscreen}
        transparent={false}
        animationType="fade"
        onRequestClose={() => {
          setIsFullscreen(false);
          setShowFullscreenControls(false);
        }}
      >
        <View style={styles.fullscreenModal}>
          {/* Video Player */}
          <Video
            ref={fullscreenVideoRef}
            source={{ uri: post.mediaUrl }}
            style={styles.fullscreenVideo}
            paused={videoPaused}
            resizeMode="contain"
            repeat={false}
            muted={false}
            controls={false}
            onLoad={data => {
              setVideoDuration(data.duration || 0);
              // Sync video position when loaded using stored progress
              const progressToSync =
                storedVideoProgress > 0 ? storedVideoProgress : videoProgress;
              if (progressToSync > 0) {
                console.log(
                  'Syncing fullscreen video to stored position:',
                  progressToSync
                );
                setTimeout(() => {
                  if (fullscreenVideoRef.current) {
                    fullscreenVideoRef.current.seek(progressToSync);
                    setVideoProgress(progressToSync);
                  }
                }, 500);
              }
            }}
            onProgress={data => {
              setVideoProgress(data.currentTime);
            }}
            onSeek={data => {
              setVideoProgress(data.currentTime);
            }}
            onError={_error => {}}
            onLoadStart={() => {}}
          />

          {/* Controls Overlay */}
          {showFullscreenControls && (
            <View style={styles.fullscreenControlsOverlay}>
              {/* Top Bar */}
              <View style={styles.fullscreenTopBar}>
                <TouchableOpacity
                  style={styles.fullscreenBackButton}
                  onPress={() => {
                    console.log('Back button pressed');
                    setIsFullscreen(false);
                    setShowFullscreenControls(false);
                  }}
                >
                  <MaterialIcons name="arrow-back" size={28} color="#FFFFFF" />
                </TouchableOpacity>

                <Text style={styles.fullscreenTitle}>Video Player</Text>

                <TouchableOpacity
                  style={styles.fullscreenCloseButton}
                  onPress={() => {
                    console.log('Close button pressed');
                    setIsFullscreen(false);
                    setShowFullscreenControls(false);
                  }}
                >
                  <MaterialIcons name="close" size={28} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              {/* Bottom Controls */}
              <View style={styles.fullscreenBottomControls}>
                {/* Progress Bar */}
                <View style={styles.fullscreenProgressContainer}>
                  <Text style={styles.fullscreenTimeText}>
                    {formatTime(videoProgress)}
                  </Text>
                  <TouchableOpacity
                    style={styles.fullscreenProgressBar}
                    onPress={event => {
                      if (videoDuration > 0 && fullscreenVideoRef.current) {
                        const { locationX } = event.nativeEvent;
                        const progressBarWidth = 300; // Fixed width for fullscreen
                        const seekTime =
                          (locationX / progressBarWidth) * videoDuration;
                        fullscreenVideoRef.current.seek(seekTime);
                        setVideoProgress(seekTime);
                      }
                    }}
                    activeOpacity={1}
                  >
                    <View
                      style={[
                        styles.fullscreenProgressFill,
                        {
                          width:
                            videoDuration > 0
                              ? `${(videoProgress / videoDuration) * 100}%`
                              : '0%',
                        },
                      ]}
                    />
                  </TouchableOpacity>
                  <Text style={styles.fullscreenTimeText}>
                    {formatTime(videoDuration)}
                  </Text>
                </View>

                {/* Control Buttons */}
                <View style={styles.fullscreenControlButtons}>
                  <TouchableOpacity
                    style={styles.fullscreenControlButton}
                    onPress={() => {
                      console.log('Fullscreen play/pause pressed');
                      setVideoPaused(!videoPaused);
                    }}
                  >
                    <MaterialIcons
                      name={videoPaused ? 'play-arrow' : 'pause'}
                      size={40}
                      color="#FFFFFF"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.fullscreenControlButton}
                    onPress={() => {
                      console.log('Fullscreen stop pressed');
                      setVideoPaused(true);
                      if (fullscreenVideoRef.current) {
                        fullscreenVideoRef.current.seek(0);
                      }
                      setVideoProgress(0);
                    }}
                  >
                    <MaterialIcons name="stop" size={40} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          {/* Tap to show/hide controls */}
          <TouchableOpacity
            style={styles.fullscreenTapArea}
            onPress={() => {
              setShowFullscreenControls(!showFullscreenControls);
              if (!showFullscreenControls) {
                // Auto-hide after 3 seconds
                if (fullscreenTimeoutRef.current) {
                  clearTimeout(fullscreenTimeoutRef.current);
                }
                fullscreenTimeoutRef.current = setTimeout(() => {
                  setShowFullscreenControls(false);
                }, 3000);
              }
            }}
            activeOpacity={1}
          />
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      {/* Fullscreen Modal */}
      {renderFullscreenModal()}

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.authorInfo}>
          <View style={styles.authorDetails}>
            <Text style={styles.authorName}>{post.authorName}</Text>
            <Text style={styles.timestamp}>
              {formatTimeAgo(post.createdAt)}
            </Text>
          </View>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {post.content && <Text style={styles.postText}>{post.content}</Text>}
        {renderMedia()}
      </View>

      {/* Reactions */}
      <View style={styles.reactionsContainer}>
        <TouchableOpacity
          style={[
            styles.reactionButton,
            userReaction === 'like' && styles.reactionButtonActive,
          ]}
          onPress={() => handleReaction('like')}
          disabled={isReacting}
        >
          {isReacting ? (
            <ActivityIndicator size="small" color="#4CAF50" />
          ) : (
            <MaterialIcons
              name="thumb-up"
              size={16}
              color={userReaction === 'like' ? '#4CAF50' : '#666666'}
            />
          )}
          <Text
            style={[
              styles.reactionCount,
              userReaction === 'like' && styles.reactionCountActive,
            ]}
          >
            {localReactions.likes}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.reactionButton,
            userReaction === 'dislike' && styles.reactionButtonActive,
          ]}
          onPress={() => handleReaction('dislike')}
          disabled={isReacting}
        >
          {isReacting ? (
            <ActivityIndicator size="small" color="#F44336" />
          ) : (
            <MaterialIcons
              name="thumb-down"
              size={20}
              color={userReaction === 'dislike' ? '#F44336' : '#666666'}
            />
          )}
          <Text
            style={[
              styles.reactionCount,
              userReaction === 'dislike' && styles.reactionCountActive,
            ]}
          >
            {localReactions.dislikes}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a1a',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333333',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  authorDetails: {
    flex: 1,
  },
  authorName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  timestamp: {
    color: '#888888',
    fontSize: 12,
    marginTop: 2,
  },
  gifBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#E10600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 10,
  },
  gifText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  content: {
    marginBottom: 12,
  },
  postText: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 12,
  },
  mediaImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  gifContainer: {
    width: '100%',
    height: 200,
    backgroundColor: '#000000',
    borderRadius: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  gifImage: {
    width: '100%',
    height: '100%',
  },
  videoContainer: {
    width: '100%',
    height: 200,
    backgroundColor: '#000000',
    borderRadius: 8,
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
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoControlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 12,
    flexDirection: 'column',
  },
  progressBarContainer: {
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
    overflow: 'hidden',
    position: 'relative',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#E10600',
    borderRadius: 2,
  },
  timeContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  controlButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  controlButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  fullscreenControlButton: {
    padding: 12,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenControlsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    zIndex: 1001,
  },
  fullscreenTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  fullscreenBackButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  fullscreenTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  fullscreenCloseButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  fullscreenBottomControls: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  fullscreenProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  fullscreenTimeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    minWidth: 50,
    textAlign: 'center',
  },
  fullscreenProgressBar: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
    marginHorizontal: 10,
    overflow: 'hidden',
  },
  fullscreenProgressFill: {
    height: '100%',
    backgroundColor: '#E10600',
    borderRadius: 3,
  },
  fullscreenControlButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  fullscreenTapArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  fullscreenModal: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenVideo: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  videoText: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 8,
  },
  reactionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  reactionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: 'transparent',
  },
  reactionButtonActive: {
    backgroundColor: '#333333',
  },
  reactionCount: {
    color: '#666666',
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '500',
  },
  reactionCountActive: {
    color: '#FFFFFF',
  },
});

export default PostCard;
