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
}

const LevelContext = createContext<LevelContextType | undefined>(undefined);

interface LevelProviderProps {
  children: ReactNode;
}

// Global refresh function that can be called from anywhere
let globalRefreshLevel: (() => Promise<void>) | null = null;

export const LevelProvider: React.FC<LevelProviderProps> = ({ children }) => {
  const [levelInfo, setLevelInfo] = useState<LevelInfo | null>(null);

  const refreshLevel = useCallback(async () => {
    try {
      const gamesPlayed = await getTotalGamePlays();
      const info = calculateLevel(gamesPlayed);
      setLevelInfo(info);
    } catch (error) {
      console.error('Failed to refresh level:', error);
      setLevelInfo(calculateLevel(0));
    }
  }, []);

  // Store global refresh function
  useEffect(() => {
    globalRefreshLevel = refreshLevel;
    return () => {
      globalRefreshLevel = null;
    };
  }, [refreshLevel]);

  // Load level on mount
  useEffect(() => {
    refreshLevel();
  }, [refreshLevel]);

  const value: LevelContextType = {
    levelInfo,
    refreshLevel,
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
