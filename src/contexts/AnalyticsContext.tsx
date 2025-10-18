import React, { createContext, useContext } from 'react';
import {
  logScreenView,
  logTabSwitch,
  logWidgetClick,
} from '../utils/analytics';
import { useUser } from './UserContext';

interface AnalyticsContextType {
  logScreenView: (screenName: string, screenClass?: string) => Promise<void>;
  logTabSwitch: (screenName: string, tabName: string) => Promise<void>;
  logWidgetClick: (widgetType: string, page: string) => Promise<void>;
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
      await logScreenView(screenName, screenClass, currentUser);
    },
    logTabSwitch: async (screenName: string, tabName: string) => {
      await logTabSwitch(screenName, tabName, currentUser);
    },
    logWidgetClick: async (widgetType: string, page: string) => {
      await logWidgetClick(widgetType, page, currentUser);
    },
  };

  return (
    <AnalyticsContext.Provider value={analytics}>
      {children}
    </AnalyticsContext.Provider>
  );
};
