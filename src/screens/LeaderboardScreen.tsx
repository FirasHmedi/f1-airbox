/**
 * Leaderboard Screen
 * Shows ranking of all players by level
 */

import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useUsers } from '../contexts/UsersContext';
import { User } from '../services/userService';
import { useTranslation } from '../hooks/useTranslation';

interface LeaderboardUser extends User {
  rank: number;
}

// Process users data: assign ranks (users are already sorted from UsersContext)
const processUsers = (users: User[]): LeaderboardUser[] => {
  return users.map((user, index) => ({
    ...user,
    rank: index + 1,
  }));
};

const LeaderboardScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { users: rawUsers, loading, refreshUsers } = useUsers();

  // Fetch all users and calculate ranks when screen is focused
  useFocusEffect(
    useCallback(() => {
      refreshUsers();
    }, [refreshUsers])
  );

  // Process users with ranks (users are already sorted from UsersContext)
  const users = processUsers(rawUsers);

  const handleClose = () => {
    navigation.goBack();
  };

  const renderUserItem = ({ item }: { item: LeaderboardUser }) => {
    return (
      <View style={styles.userRow}>
        <View style={styles.rankContainer}>
          <Text style={styles.rankText}>#{item.rank}</Text>
        </View>
        <View style={styles.nameContainer}>
          <Text style={styles.nameText} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.playsText}>
            {t('leaderboard.plays')} {item.totalGamePlays ?? 0}
          </Text>
        </View>
        <View style={styles.levelContainer}>
          <Text style={styles.levelText}>
            {t('leaderboard.level')} {item.level}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <MaterialIcons name="close" size={32} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.title}>{t('leaderboard.title')}</Text>
          <View style={styles.closeButtonPlaceholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E10600" />
          <Text style={styles.loadingText}>
            {t('leaderboard.loadingLeaderboard')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
          <MaterialIcons name="close" size={32} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>{t('leaderboard.title')}</Text>
        <View style={styles.closeButtonPlaceholder} />
      </View>

      {users.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="emoji-events" size={64} color="#666" />
          <Text style={styles.emptyText}>{t('leaderboard.noPlayersYet')}</Text>
          <Text style={styles.emptySubtext}>
            {t('leaderboard.beFirstToPlay')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={users}
          renderItem={renderUserItem}
          keyExtractor={item => item.id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 20 },
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonPlaceholder: {
    width: 40,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#CCCCCC',
    fontSize: 16,
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#E10600',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
  },
  emptySubtext: {
    color: '#CCCCCC',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  rankContainer: {
    width: 50,
    alignItems: 'flex-start',
  },
  rankText: {
    color: '#E10600',
    fontSize: 16,
    fontWeight: 'bold',
  },
  nameContainer: {
    flex: 1,
    marginLeft: 12,
  },
  nameText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  playsText: {
    color: '#999999',
    fontSize: 12,
    marginTop: 2,
  },
  levelContainer: {
    alignItems: 'flex-end',
  },
  levelText: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default LeaderboardScreen;
