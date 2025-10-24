/**
 * Discussions List Screen
 * Shows a list of discussion cards with latest messages
 */

import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DiscussionCard from '../components/DiscussionCard';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { useUser } from '../contexts/UserContext';
import CreateDiscussionModal from '../modal/CreateDiscussionModal';
import PremiumSubscriptionModal from '../modal/PremiumSubscriptionModal';
import firebaseDiscussionsService from '../services/firebaseDiscussionsService';
import { Message } from '../services/firebaseMessagingService';
import { Discussion } from '../services/firebaseStorageService';
import userService from '../services/userService';

interface LegacyDiscussion {
  id: string;
  name: string;
  description: string;
  latestMessage?: Message;
  participantCount: number;
  lastActivity: number;
}

interface DiscussionsListScreenProps {
  analytics?: any;
  currentUser?: any;
}

const DiscussionsListScreen: React.FC<DiscussionsListScreenProps> = ({
  analytics,
  currentUser,
}) => {
  const navigation = useNavigation();
  const analyticsContext = useAnalytics();
  const finalAnalytics = analytics || analyticsContext;
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [legacyDiscussions, setLegacyDiscussions] = useState<
    LegacyDiscussion[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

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
  const { currentUser: contextUser } = useUser();
  const finalCurrentUser = currentUser || contextUser;
  useEffect(() => {
    if (finalCurrentUser) {
      console.log('📊 Analytics: Discussions list screen viewed');
      finalAnalytics.logScreenView('DiscussionsList');
    }
  }, [finalAnalytics, finalCurrentUser]);

  // Load discussions
  const loadDiscussions = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      // Load discussions from Firebase (includes General Chat)
      // This automatically filters out deleted discussions
      const discussions = await firebaseDiscussionsService.getDiscussions();

      // Ensure we have at least an empty array
      setDiscussions(discussions || []);

      // Clear legacy discussions since General Chat is now included in main discussions
      setLegacyDiscussions([]);
    } catch (error) {
      console.error('Error loading discussions:', error);

      // Fallback: ensure we have at least General Chat
      const fallbackDiscussions =
        await firebaseDiscussionsService.getDiscussions();
      setDiscussions(fallbackDiscussions || []);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Handle pull-to-refresh
  const handleRefresh = useCallback(() => {
    loadDiscussions(true);
  }, [loadDiscussions]);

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

  const renderCustomDiscussion = ({
    item,
    index,
  }: {
    item: Discussion;
    index: number;
  }) => (
    <DiscussionCard
      discussion={item}
      onCommentAdded={() => {
        // Refresh discussions when a comment is added
        loadDiscussions();
      }}
      onDiscussionSelect={(discussionId: string) => {
        (navigation as any).navigate('DiscussionDetail', { discussionId });
      }}
      isFirstItem={index === 0}
      isLastItem={index === discussions.length - 1}
    />
  );

  const renderLegacyDiscussion = ({ item }: { item: LegacyDiscussion }) => (
    <TouchableOpacity
      style={styles.discussionCard}
      onPress={() => {
        finalAnalytics.logCustomEvent('discussion_selected', {
          discussion_id: item.id,
          discussion_name: item.name,
          participant_count: item.participantCount,
        });
        (navigation as any).navigate('DiscussionDetail', {
          discussionId: item.id,
        });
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
        renderItem={renderCustomDiscussion}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={() => <View style={styles.separatorLine} />}
        ListFooterComponent={() => <View style={styles.separatorLine} />}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#E10600"
            colors={['#E10600']}
          />
        }
      />

      {/* Create Discussion Button */}
      <TouchableOpacity
        style={styles.createButton}
        onPress={() => setShowCreateModal(true)}
      >
        <MaterialIcons name="add" size={18} color="#fff" />
      </TouchableOpacity>

      {/* Create Discussion Modal */}
      <CreateDiscussionModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onDiscussionCreated={() => {
          setShowCreateModal(false);
          loadDiscussions();
        }}
      />

      {/* Premium Subscription Modal */}
      <PremiumSubscriptionModal
        visible={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
      />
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
    // Remove padding to allow full-width separators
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
  createButton: {
    position: 'absolute',
    bottom: '5%',
    right: 20,
    backgroundColor: '#E10600',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  separatorLine: {
    height: 1,
    backgroundColor: '#333',
    width: '100%',
  },
});

export default DiscussionsListScreen;
