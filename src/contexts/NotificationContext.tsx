import React, { createContext, useContext, useEffect, useState } from 'react';
import FCMService from '../services/fcmService';

interface NotificationContextType {
  isInitialized: boolean;
  hasPermission: boolean;
  fcmToken: string | null;
  initializeNotifications: () => Promise<boolean>;
  subscribeToTopic: (topic: string) => Promise<boolean>;
  unsubscribeFromTopic: (topic: string) => Promise<boolean>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [fcmToken, setFcmToken] = useState<string | null>(null);

  const initializeNotifications = async (): Promise<boolean> => {
    try {
      const success = await FCMService.initialize();
      if (success) {
        setIsInitialized(true);
        setHasPermission(true);
        const token = FCMService.getCurrentToken();
        setFcmToken(token);
        console.log('Notifications initialized successfully');
      } else {
        setHasPermission(false);
        console.log('Failed to initialize notifications');
      }
      return success;
    } catch (error) {
      console.error('Error initializing notifications:', error);
      setHasPermission(false);
      return false;
    }
  };

  const subscribeToTopic = async (topic: string): Promise<boolean> => {
    return await FCMService.subscribeToTopic(topic);
  };

  const unsubscribeFromTopic = async (topic: string): Promise<boolean> => {
    return await FCMService.unsubscribeFromTopic(topic);
  };

  // Initialize notifications on mount
  useEffect(() => {
    initializeNotifications();
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        isInitialized,
        hasPermission,
        fcmToken,
        initializeNotifications,
        subscribeToTopic,
        unsubscribeFromTopic,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error(
      'useNotifications must be used within a NotificationProvider'
    );
  }
  return context;
};
