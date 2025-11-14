import React, { createContext, useContext } from 'react';
import {
  logCustomEvent,
  logGameCardClick,
  logScreenView,
  logTabSwitch,
  logWidgetClick,
} from '../utils/analytics';
import { useUser } from './UserContext';

interface AnalyticsContextType {
  logScreenView: (screenName: string, screenClass?: string) => Promise<void>;
  logTabSwitch: (screenName: string, tabName: string) => Promise<void>;
  logWidgetClick: (widgetType: string, page: string) => Promise<void>;
  logGameCardClick: (gameId: string, screenName: string) => Promise<void>;
  logCustomEvent: (
    eventName: string,
    parameters?: { [key: string]: any }
  ) => Promise<void>;
}

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(
  undefined
);

export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (context === undefined) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
};

interface AnalyticsProviderProps {
  children: React.ReactNode;
}

export const AnalyticsProvider: React.FC<AnalyticsProviderProps> = ({
  children,
}) => {
  const { currentUser } = useUser();

  const analytics = {
    logScreenView: async (screenName: string, screenClass?: string) => {
      if (__DEV__) {
        console.log(
          `📊 Analytics: Skipped in dev mode - logScreenView called - ${screenName}`
        );
        return;
      }
      await logScreenView(screenName, screenClass, currentUser);
    },
    logTabSwitch: async (screenName: string, tabName: string) => {
      if (__DEV__) {
        console.log(
          `📊 Analytics: Skipped in dev mode - logTabSwitch called - ${screenName} -> ${tabName}`
        );
        return;
      }
      await logTabSwitch(screenName, tabName, currentUser);
    },
    logWidgetClick: async (widgetType: string, page: string) => {
      if (__DEV__) {
        console.log(
          `📊 Analytics: Skipped in dev mode - logWidgetClick called - ${widgetType} on ${page}`
        );
        return;
      }
      await logWidgetClick(widgetType, page, currentUser);
    },
    logGameCardClick: async (gameId: string, screenName: string) => {
      // Always call logGameCardClick - it handles dev mode internally
      // (skips Firebase Analytics but still logs to database)
      await logGameCardClick(gameId, screenName, currentUser);
    },
    logCustomEvent: async (
      eventName: string,
      parameters?: { [key: string]: any }
    ) => {
      if (__DEV__) {
        console.log(
          `📊 Analytics: Skipped in dev mode - logCustomEvent called - ${eventName}`,
          parameters
        );
        return;
      }
      await logCustomEvent(eventName, parameters);
    },
  };

  return (
    <AnalyticsContext.Provider value={analytics}>
      {children}
    </AnalyticsContext.Provider>
  );
};
