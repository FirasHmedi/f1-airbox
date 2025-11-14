/**
 * Level Context
 * Provides level information and refresh functionality
 */

import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { calculateLevel, LevelInfo } from '../utils/levelUtils';
import { getTotalGamePlays } from '../utils/storage';
import { useUser } from './UserContext';
import { useUsers } from './UsersContext';

interface LevelContextType {
  levelInfo: LevelInfo | null;
  refreshLevel: () => Promise<void>;
  showLevelUp: boolean;
  newLevel: number | null;
  userRank: number | null;
  dismissLevelUp: () => void;
}

const LevelContext = createContext<LevelContextType | undefined>(undefined);

interface LevelProviderProps {
  children: ReactNode;
}

// Global refresh function that can be called from anywhere
let globalRefreshLevel: (() => Promise<void>) | null = null;

export const LevelProvider: React.FC<LevelProviderProps> = ({ children }) => {
  const { currentUser } = useUser();
  const { users } = useUsers();
  const [levelInfo, setLevelInfo] = useState<LevelInfo | null>(null);
  const [previousLevel, setPreviousLevel] = useState<number | null>(null);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState<number | null>(null);
  const [userRank, setUserRank] = useState<number | null>(null);

  // Function to calculate user rank from shared users data
  const calculateUserRank = useCallback((): number | null => {
    if (!currentUser?.id || users.length === 0) {
      console.log('Cannot calculate rank: currentUser or users missing', {
        hasCurrentUser: !!currentUser?.id,
        usersCount: users.length,
      });
      return null;
    }

    // Users are already sorted by level and totalGamePlays from UsersContext
    const rank = users.findIndex(user => user.id === currentUser.id) + 1;
    const calculatedRank = rank > 0 ? rank : null;
    console.log(
      'Calculated user rank:',
      calculatedRank,
      'out of',
      users.length,
      'users'
    );
    return calculatedRank;
  }, [currentUser, users]);

  const refreshLevel = useCallback(async () => {
    try {
      const gamesPlayed = await getTotalGamePlays();
      const info = calculateLevel(gamesPlayed);

      // Check if level increased (only if we have a previous level to compare)
      if (previousLevel !== null && info.level > previousLevel) {
        setNewLevel(info.level);
        setShowLevelUp(true);
        // Calculate rank immediately if users are available
        if (users.length > 0 && currentUser?.id) {
          const rank = calculateUserRank();
          if (rank !== null) {
            setUserRank(rank);
          }
        }
        // Rank will also be recalculated via useEffect when users are loaded
      }

      // Update previous level and current level info
      setPreviousLevel(info.level);
      setLevelInfo(info);
    } catch (error) {
      console.error('Failed to refresh level:', error);
      const fallbackInfo = calculateLevel(0);
      setLevelInfo(fallbackInfo);
      // Only set previous level if it's null (initial load)
      if (previousLevel === null) {
        setPreviousLevel(fallbackInfo.level);
      }
    }
  }, [previousLevel, calculateUserRank, users, currentUser]);

  const dismissLevelUp = useCallback(() => {
    setShowLevelUp(false);
    setNewLevel(null);
    setUserRank(null);
  }, []);

  // Recalculate rank when users are loaded and we have a level up showing
  useEffect(() => {
    if (showLevelUp && users.length > 0 && currentUser?.id) {
      const rank = calculateUserRank();
      if (rank !== null && userRank !== rank) {
        console.log('Updating user rank from useEffect:', rank);
        setUserRank(rank);
      }
    }
  }, [users, showLevelUp, currentUser, calculateUserRank, userRank]);

  // Store global refresh function
  useEffect(() => {
    globalRefreshLevel = refreshLevel;
    return () => {
      globalRefreshLevel = null;
    };
  }, [refreshLevel]);

  // Load level on mount and set initial previous level
  useEffect(() => {
    const loadInitialLevel = async () => {
      try {
        const gamesPlayed = await getTotalGamePlays();
        const info = calculateLevel(gamesPlayed);
        setLevelInfo(info);
        // Set previous level to current level on initial load (so we don't show level up)
        setPreviousLevel(info.level);
      } catch (error) {
        console.error('Failed to load initial level:', error);
        const fallbackInfo = calculateLevel(0);
        setLevelInfo(fallbackInfo);
        setPreviousLevel(fallbackInfo.level);
      }
    };

    loadInitialLevel();
  }, []);

  const value: LevelContextType = {
    levelInfo,
    refreshLevel,
    showLevelUp,
    newLevel,
    userRank,
    dismissLevelUp,
  };

  return (
    <LevelContext.Provider value={value}>{children}</LevelContext.Provider>
  );
};

export const useLevel = (): LevelContextType => {
  const context = useContext(LevelContext);
  if (context === undefined) {
    throw new Error('useLevel must be used within a LevelProvider');
  }
  return context;
};

// Export function to refresh level from anywhere (e.g., from storage utils)
export const refreshLevelGlobal = async (): Promise<void> => {
  if (globalRefreshLevel) {
    await globalRefreshLevel();
  }
};
