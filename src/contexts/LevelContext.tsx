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
  useRef,
  useState,
} from 'react';
import { calculateLevel, LevelInfo } from '../utils/levelUtils';
import { getTotalGamePlays } from '../utils/storage';
import { useUser } from './UserContext';
import { useUsers } from './UsersContext';

interface LevelContextType {
  levelInfo: LevelInfo | null;
  refreshLevel: (
    refreshFromFirebase?: boolean,
    newTotalGamePlays?: number
  ) => Promise<void>;
  showLevelUp: boolean;
  newLevel: number | null;
  userRank: number | null;
  dismissLevelUp: () => void;
  totalGamePlays: number;
  setTotalGamePlays: (count: number) => void;
}

const LevelContext = createContext<LevelContextType | undefined>(undefined);

interface LevelProviderProps {
  children: ReactNode;
  initialTotalGamePlays?: number;
}

// Global refresh function that can be called from anywhere
let globalRefreshLevel:
  | ((
      refreshFromFirebase?: boolean,
      newTotalGamePlays?: number
    ) => Promise<void>)
  | null = null;
let globalSetTotalGamePlays: ((count: number) => void) | null = null;
let globalGetTotalGamePlays: (() => number) | null = null;

export const LevelProvider: React.FC<LevelProviderProps> = ({
  children,
  initialTotalGamePlays = 0,
}) => {
  const { currentUser } = useUser();
  const { users } = useUsers();
  const [levelInfo, setLevelInfo] = useState<LevelInfo | null>(null);
  const [previousLevel, setPreviousLevel] = useState<number | null>(null);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState<number | null>(null);
  const [userRank, setUserRank] = useState<number | null>(null);
  const [totalGamePlays, setTotalGamePlays] = useState<number>(
    initialTotalGamePlays
  );
  // Use ref to track current totalGamePlays to avoid dependency issues
  const totalGamePlaysRef = useRef<number>(initialTotalGamePlays);

  // Keep ref in sync with state
  useEffect(() => {
    totalGamePlaysRef.current = totalGamePlays;
  }, [totalGamePlays]);

  // Function to calculate user rank from shared users data
  const calculateUserRank = useCallback((): number | null => {
    if (!currentUser?.id || users.length === 0) {
      return null;
    }

    // Users are already sorted by level and totalGamePlays from UsersContext
    const rank = users.findIndex(user => user.id === currentUser.id) + 1;
    return rank > 0 ? rank : null;
  }, [currentUser, users]);

  const refreshLevel = useCallback(
    async (refreshFromFirebase = false, newTotalGamePlays?: number) => {
      try {
        // Use ref to get current value without dependency
        let gamesPlayed = totalGamePlaysRef.current;

        // If newTotalGamePlays is provided, use it (for immediate updates)
        if (newTotalGamePlays !== undefined) {
          gamesPlayed = newTotalGamePlays;
          setTotalGamePlays(newTotalGamePlays);
        } else if (refreshFromFirebase) {
          // Optionally refresh from Firebase if requested
          try {
            gamesPlayed = await getTotalGamePlays();
            setTotalGamePlays(gamesPlayed);
          } catch (error) {
            // Continue with current value
            gamesPlayed = totalGamePlaysRef.current;
          }
        }

        const info = calculateLevel(gamesPlayed);

        // Only show level up celebration if level actually increased
        // Check if level increased BEFORE updating previousLevel
        const levelIncreased =
          previousLevel !== null && info.level > previousLevel;

        // Update previous level and current level info FIRST
        // This ensures we track the level correctly for next comparison
        if (previousLevel !== info.level) {
          setPreviousLevel(info.level);
        }
        setLevelInfo(info);

        // Show celebration only if level actually increased
        if (levelIncreased) {
          setNewLevel(info.level);
          setShowLevelUp(true);
          // Calculate rank immediately if users are available
          if (users.length > 0 && currentUser?.id) {
            const rank = calculateUserRank();
            if (rank !== null) {
              setUserRank(rank);
            }
          }
        } else if (!refreshFromFirebase) {
          // Only hide celebration if we're not refreshing from Firebase
          // (when refreshing from Firebase on focus, don't hide existing celebration)
          if (showLevelUp && previousLevel === info.level) {
            // Only hide if level hasn't changed and we're not in a refresh
            setShowLevelUp(false);
            setNewLevel(null);
            setUserRank(null);
          }
        }
      } catch (error) {
        console.error('Failed to refresh level:', error);
        const fallbackInfo = calculateLevel(0);
        setLevelInfo(fallbackInfo);
        // Only set previous level if it's null (initial load)
        if (previousLevel === null) {
          setPreviousLevel(fallbackInfo.level);
        }
      }
    },
    [previousLevel, calculateUserRank, users, currentUser, showLevelUp]
  );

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
        setUserRank(rank);
      }
    }
  }, [users, showLevelUp, currentUser, calculateUserRank, userRank]);

  // Store global refresh function and setTotalGamePlays
  useEffect(() => {
    globalRefreshLevel = refreshLevel;
    globalSetTotalGamePlays = setTotalGamePlays;
    globalGetTotalGamePlays = () => totalGamePlays;
    return () => {
      globalRefreshLevel = null;
      globalSetTotalGamePlays = null;
      globalGetTotalGamePlays = null;
    };
  }, [refreshLevel, setTotalGamePlays, totalGamePlays]);

  // Load level on mount and set initial previous level
  useEffect(() => {
    const info = calculateLevel(initialTotalGamePlays);
    setLevelInfo(info);
    // Set previous level to current level on initial load (so we don't show level up)
    setPreviousLevel(info.level);
  }, [initialTotalGamePlays]);

  // Note: levelInfo is updated directly in refreshLevel() when totalGamePlays changes
  // This useEffect is removed to avoid race conditions with immediate updates

  // Sync totalGamePlays from currentUser when user changes
  // Only update if different to avoid infinite loops
  useEffect(() => {
    if (currentUser?.totalGamePlays !== undefined) {
      const userTotalGamePlays = currentUser.totalGamePlays;
      // Only update if different from ref (avoid unnecessary updates and loops)
      if (userTotalGamePlays !== totalGamePlaysRef.current) {
        setTotalGamePlays(userTotalGamePlays);
      }
    }
  }, [currentUser?.totalGamePlays]); // Removed totalGamePlays from deps to avoid loop

  const value: LevelContextType = {
    levelInfo,
    refreshLevel,
    showLevelUp,
    newLevel,
    userRank,
    dismissLevelUp,
    totalGamePlays,
    setTotalGamePlays,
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
export const refreshLevelGlobal = async (
  newTotalGamePlays?: number
): Promise<void> => {
  if (globalRefreshLevel) {
    await globalRefreshLevel(false, newTotalGamePlays);
  }
};

// Export function to update totalGamePlays from anywhere (e.g., from storage utils)
export const updateTotalGamePlaysGlobal = (count: number): void => {
  if (globalSetTotalGamePlays) {
    globalSetTotalGamePlays(count);
  }
};

// Export function to get current totalGamePlays from context (faster than Firebase read)
export const getTotalGamePlaysFromContext = (): number | null => {
  if (globalGetTotalGamePlays) {
    return globalGetTotalGamePlays();
  }
  return null;
};
