/**
 * Network Context
 * Tracks internet connectivity status
 */

import NetInfo from '@react-native-community/netinfo';
import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

interface NetworkContextType {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  refreshConnection: () => Promise<void>;
}

const NetworkContext = createContext<NetworkContextType | undefined>(undefined);

interface NetworkProviderProps {
  children: ReactNode;
}

export const NetworkProvider: React.FC<NetworkProviderProps> = ({
  children,
}) => {
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [isInternetReachable, setIsInternetReachable] = useState<
    boolean | null
  >(true);

  const checkConnection = useCallback(async () => {
    try {
      const state = await NetInfo.fetch();
      setIsConnected(state.isConnected ?? false);
      setIsInternetReachable(state.isInternetReachable);
    } catch (error) {
      console.error('Failed to check network connection:', error);
      setIsConnected(false);
      setIsInternetReachable(false);
    }
  }, []);

  useEffect(() => {
    // Check connection on mount
    checkConnection();

    // Subscribe to network state changes
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected ?? false);
      setIsInternetReachable(state.isInternetReachable);
    });

    return () => {
      unsubscribe();
    };
  }, [checkConnection]);

  const refreshConnection = useCallback(async () => {
    await checkConnection();
  }, [checkConnection]);

  const value: NetworkContextType = {
    isConnected,
    isInternetReachable,
    refreshConnection,
  };

  return (
    <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>
  );
};

export const useNetwork = (): NetworkContextType => {
  const context = useContext(NetworkContext);
  if (context === undefined) {
    throw new Error('useNetwork must be used within a NetworkProvider');
  }
  return context;
};
