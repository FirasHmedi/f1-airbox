import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { logWidgetAdded } from '../utils/analytics';
import { getUserSelections, saveUserSelections } from '../utils/storage';
import { UserSelections } from '../utils/types';
import { useUser } from './UserContext';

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
  const previousSelectionsRef = useRef<UserSelections>({});
  const { currentUser } = useUser();

  const loadUserSelections = async () => {
    try {
      setIsLoading(true);
      const selections = await getUserSelections();
      console.log('👤 User preferences loaded:', selections);
      setUserSelectionsState(selections);
      previousSelectionsRef.current = selections; // Initialize previous selections
    } catch (error) {
      console.error('Failed to load user preferences:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setUserSelections = async (selections: UserSelections) => {
    try {
      setIsLoading(true);
      const previousSelections = previousSelectionsRef.current;

      // Track new widgets added
      if (
        selections.driver1 &&
        (!previousSelections.driver1 ||
          previousSelections.driver1.id !== selections.driver1.id)
      ) {
        await logWidgetAdded('driver1', selections.driver1.name, currentUser);
        console.log(
          '📊 Analytics: Driver1 widget added -',
          selections.driver1.name
        );
      }

      if (
        selections.driver2 &&
        (!previousSelections.driver2 ||
          previousSelections.driver2.id !== selections.driver2.id)
      ) {
        await logWidgetAdded('driver2', selections.driver2.name, currentUser);
        console.log(
          '📊 Analytics: Driver2 widget added -',
          selections.driver2.name
        );
      }

      if (
        selections.team &&
        (!previousSelections.team ||
          previousSelections.team.id !== selections.team.id)
      ) {
        await logWidgetAdded('team', selections.team.name, currentUser);
        console.log('📊 Analytics: Team widget added -', selections.team.name);
      }

      await saveUserSelections(selections);
      setUserSelectionsState(selections);
      previousSelectionsRef.current = selections;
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
      previousSelectionsRef.current = {}; // Reset previous selections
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
