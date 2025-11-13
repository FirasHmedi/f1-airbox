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

interface LevelContextType {
  levelInfo: LevelInfo | null;
  refreshLevel: () => Promise<void>;
  showLevelUp: boolean;
  newLevel: number | null;
  dismissLevelUp: () => void;
}

const LevelContext = createContext<LevelContextType | undefined>(undefined);

interface LevelProviderProps {
  children: ReactNode;
}

// Global refresh function that can be called from anywhere
let globalRefreshLevel: (() => Promise<void>) | null = null;

export const LevelProvider: React.FC<LevelProviderProps> = ({ children }) => {
  const [levelInfo, setLevelInfo] = useState<LevelInfo | null>(null);
  const [previousLevel, setPreviousLevel] = useState<number | null>(null);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState<number | null>(null);

  const refreshLevel = useCallback(async () => {
    try {
      const gamesPlayed = await getTotalGamePlays();
      const info = calculateLevel(gamesPlayed);

      // Check if level increased (only if we have a previous level to compare)
      if (previousLevel !== null && info.level > previousLevel) {
        setNewLevel(info.level);
        setShowLevelUp(true);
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
  }, [previousLevel]);

  const dismissLevelUp = useCallback(() => {
    setShowLevelUp(false);
    setNewLevel(null);
  }, []);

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
