/**
 * Users Context
 * Fetches and provides all users data once at app start
 * Shared between LevelContext and LeaderboardScreen
 */

import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { get, ref } from 'firebase/database';
import { database } from '../config/firebase';
import { User } from '../services/userService';

interface UsersContextType {
  users: User[];
  loading: boolean;
  refreshUsers: () => Promise<void>;
}

const UsersContext = createContext<UsersContextType | undefined>(undefined);

interface UsersProviderProps {
  children: ReactNode;
}

// Process users data: sort by level and assign ranks
const processUsers = (users: User[]): User[] => {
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
    });
};

export const UsersProvider: React.FC<UsersProviderProps> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshUsers = useCallback(async () => {
    try {
      setLoading(true);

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

      const processedUsers = processUsers(rawUsers);
      setUsers(processedUsers);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch users once on mount
  useEffect(() => {
    refreshUsers();
  }, [refreshUsers]);

  const value: UsersContextType = {
    users,
    loading,
    refreshUsers,
  };

  return (
    <UsersContext.Provider value={value}>{children}</UsersContext.Provider>
  );
};

export const useUsers = (): UsersContextType => {
  const context = useContext(UsersContext);
  if (context === undefined) {
    throw new Error('useUsers must be used within a UsersProvider');
  }
  return context;
};
