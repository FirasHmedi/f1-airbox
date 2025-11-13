/**
 * Leaderboard Screen
 * Shows ranking of all players by level
 */

import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { get, ref } from 'firebase/database';
import React, { useCallback, useEffect, useState } from 'react';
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
import { database } from '../config/firebase';
import { useUser } from '../contexts/UserContext';
import { User } from '../services/userService';

interface LeaderboardUser extends User {
  rank: number;
}

// Process users data: sort by level and assign ranks
const processUsers = (users: User[]): LeaderboardUser[] => {
  return users
    .map(user => ({
      ...user,
      level: user.level ?? 1,
      totalGamePlays: user.totalGamePlays ?? 0,
    }))
    .filter(user => (user.totalGamePlays ?? 0) > 0) // Filter out users with 0 plays
    .sort((a, b) => {
      // Sort by level (descending), then by totalGamePlays (descending)
      if (b.level! !== a.level!) {
        return b.level! - a.level!;
      }
      return b.totalGamePlays! - a.totalGamePlays!;
    })
    .map((user, index) => ({
      ...user,
      rank: index + 1,
    }));
};

const LeaderboardScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { currentUser } = useUser();
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const usersRef = ref(database, 'users');
      const snapshot = await get(usersRef);

      if (!snapshot.exists()) {
        setUsers([]);
        setLoading(false);
        return;
      }

      const usersData = snapshot.val() as Record<string, User>;

      // Use Object.entries to preserve Firebase keys (user IDs)
      const rawUsers = Object.entries(usersData)
        .map(([userId, user]) => {
          // Ensure user has id field (use Firebase key if missing)
          if (user && typeof user === 'object') {
            return {
              ...user,
              id: user.id || userId, // Use Firebase key as fallback for id
              // Ensure name exists, use userName as fallback, then default
              name:
                user.name ||
                (user as any).userName ||
                `User_${userId.substring(0, 8)}`,
            };
          }
          return null;
        })
        .filter((user): user is User => {
          if (user === null) return false;
          if (typeof user !== 'object') return false;
          if (!user.id) {
            return false;
          }
          // Check if name exists (after fallback to userName)
          const displayName = user.name || (user as any).userName;
          if (!displayName || displayName.trim() === '') {
            return false;
          }
          return true;
        });

      const usersArray = processUsers(rawUsers);
      setUsers(usersArray);
    } catch (err) {
      console.error('Failed to fetch leaderboard:', err);
      setError('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  useFocusEffect(
    useCallback(() => {
      fetchLeaderboard();
    }, [fetchLeaderboard])
  );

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
          <Text style={styles.playsText}>Plays {item.totalGamePlays ?? 0}</Text>
        </View>
        <View style={styles.levelContainer}>
          <Text style={styles.levelText}>Level {item.level}</Text>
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
          <Text style={styles.title}>Leaderboard</Text>
          <View style={styles.closeButtonPlaceholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E10600" />
          <Text style={styles.loadingText}>Loading leaderboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <MaterialIcons name="close" size={32} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.title}>Leaderboard</Text>
          <View style={styles.closeButtonPlaceholder} />
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchLeaderboard}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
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
        <Text style={styles.title}>Leaderboard</Text>
        <View style={styles.closeButtonPlaceholder} />
      </View>

      {users.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="emoji-events" size={64} color="#666" />
          <Text style={styles.emptyText}>No players yet</Text>
          <Text style={styles.emptySubtext}>
            Be the first to play and appear on the leaderboard!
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
