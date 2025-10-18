/**
 * Discussions List Screen
 * Shows a list of discussion cards with latest messages
 */

import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import ScreenBannerAd from '../components/ScreenBannerAd';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { useUser } from '../contexts/UserContext';
import PremiumSubscriptionModal from '../modal/PremiumSubscriptionModal';
import firebaseMessagingService, {
  Message,
} from '../services/firebaseMessagingService';
import userService from '../services/userService';

interface Discussion {
  id: string;
  name: string;
  description: string;
  latestMessage?: Message;
  participantCount: number;
  lastActivity: number;
}

const DiscussionsListScreen: React.FC<{
  onDiscussionSelect: (discussionId: string) => void;
}> = ({ onDiscussionSelect }) => {
  const analytics = useAnalytics();
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  // Initialize user service
  const initializeUser = useCallback(async () => {
    try {
      setIsLoading(true);
      const user = await userService.initialize();
    } catch (error) {
      console.error('Error initializing user:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Track screen view when component mounts
  const { currentUser } = useUser();
  useEffect(() => {
    if (currentUser) {
      console.log('📊 Analytics: Discussions list screen viewed');
      analytics.logScreenView('DiscussionsList');
    }
  }, [analytics, currentUser]);

  // Load discussions
  const loadDiscussions = useCallback(async () => {
    try {
      setIsLoading(true);

      // Get real data from Firebase
      const [latestMessage, userCount] = await Promise.all([
        firebaseMessagingService.getLatestMessage(),
        firebaseMessagingService.getUserCount(),
      ]);

      const discussions: Discussion[] = [
        {
          id: 'general-chat',
          name: 'General Chat',
          description: latestMessage
            ? `${latestMessage.userName}: ${latestMessage.text.substring(
                0,
                50
              )}${latestMessage.text.length > 50 ? '...' : ''}`
            : 'Welcome to the F1 community!',
          latestMessage: latestMessage || undefined,
          participantCount: userCount,
          lastActivity: latestMessage?.timestamp || Date.now(),
        },
        // Add more discussions here in the future
      ];

      setDiscussions(discussions);
    } catch (error) {
      console.error('Error loading discussions:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    initializeUser();
    loadDiscussions();
  }, [initializeUser, loadDiscussions]);

  const formatTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    return `${days}d`;
  };

  const renderDiscussionCard = ({ item }: { item: Discussion }) => (
    <TouchableOpacity
      style={styles.discussionCard}
      onPress={() => {
        analytics.logCustomEvent('discussion_selected', {
          discussion_id: item.id,
          discussion_name: item.name,
          participant_count: item.participantCount,
        });
        onDiscussionSelect(item.id);
      }}
    >
      <View style={styles.cardHeader}>
        <View style={styles.discussionInfo}>
          <View style={styles.titleRow}>
            <Text style={styles.discussionName}>{item.name}</Text>
            <Text style={styles.discussionTime}>
              {formatTime(item.lastActivity)}
            </Text>
          </View>
          <View style={styles.participantInfo}>
            <MaterialIcons name="people" size={14} color="#666" />
            <Text style={styles.participantCount}>{item.participantCount}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.descriptionText} numberOfLines={2}>
        {item.description}
      </Text>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E10600" />
          <Text style={styles.loadingText}>Loading discussions...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Discussions List */}
      <FlatList
        data={discussions}
        renderItem={renderDiscussionCard}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* Premium Subscription Modal */}
      <PremiumSubscriptionModal
        visible={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
      />

      {/* Banner Ad */}
      <ScreenBannerAd screenName="Discussions" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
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
  listContainer: {
    padding: 16,
  },
  discussionCard: {
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  discussionInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  discussionName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#E10600',
    flex: 1,
  },
  discussionTime: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
  participantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  participantCount: {
    color: '#666',
    fontSize: 12,
    marginLeft: 4,
  },
  timeText: {
    color: '#666',
    fontSize: 12,
  },
  descriptionText: {
    color: '#ccc',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
});

export default DiscussionsListScreen;
