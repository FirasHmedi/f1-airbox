import React, { createContext, useContext, useEffect, useState } from 'react';
import { getUserSelections, saveUserSelections } from '../utils/storage';
import { UserSelections } from '../utils/types';

interface UserPreferencesContextType {
  userSelections: UserSelections;
  setUserSelections: (selections: UserSelections) => void;
  loadUserSelections: () => Promise<void>;
  clearUserSelections: () => Promise<void>;
  isLoading: boolean;
}

const UserPreferencesContext = createContext<
  UserPreferencesContextType | undefined
>(undefined);

export const useUserPreferences = () => {
  const context = useContext(UserPreferencesContext);
  if (context === undefined) {
    throw new Error(
      'useUserPreferences must be used within a UserPreferencesProvider'
    );
  }
  return context;
};

interface UserPreferencesProviderProps {
  children: React.ReactNode;
}

export const UserPreferencesProvider: React.FC<
  UserPreferencesProviderProps
> = ({ children }) => {
  const [userSelections, setUserSelectionsState] = useState<UserSelections>({});
  const [isLoading, setIsLoading] = useState(false);

  const loadUserSelections = async () => {
    try {
      setIsLoading(true);
      const selections = await getUserSelections();
      console.log('👤 User preferences loaded:', selections);
      setUserSelectionsState(selections);
    } catch (error) {
      console.error('Failed to load user preferences:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setUserSelections = async (selections: UserSelections) => {
    try {
      setIsLoading(true);
      await saveUserSelections(selections);
      setUserSelectionsState(selections);
      console.log('👤 User preferences saved:', selections);
    } catch (error) {
      console.error('Failed to save user preferences:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearUserSelections = async () => {
    try {
      setIsLoading(true);
      await saveUserSelections({});
      setUserSelectionsState({});
      console.log('👤 User preferences cleared');
    } catch (error) {
      console.error('Failed to clear user preferences:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load preferences on mount
  useEffect(() => {
    loadUserSelections();
  }, []);

  const value: UserPreferencesContextType = {
    userSelections,
    setUserSelections,
    loadUserSelections,
    clearUserSelections,
    isLoading,
  };

  return (
    <UserPreferencesContext.Provider value={value}>
      {children}
    </UserPreferencesContext.Provider>
  );
};
