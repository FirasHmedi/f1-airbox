import React, { createContext, useContext, useEffect, useState } from 'react';
import userService from '../services/userService';

interface User {
  id: string;
  name: string;
}

interface UserContextType {
  currentUser: User | null;
  refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

interface UserProviderProps {
  children: React.ReactNode;
}

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const refreshUser = async () => {
    try {
      const user = await userService.initialize();
      setCurrentUser(user);
    } catch (error) {
      console.error('Failed to load user:', error);
      setCurrentUser(null);
    }
  };

  // Load user on mount
  useEffect(() => {
    refreshUser();
  }, []);

  const value: UserContextType = {
    currentUser,
    refreshUser,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
