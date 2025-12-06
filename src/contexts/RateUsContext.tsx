/**
 * Rate Us Context
 * Provides functionality to show/hide the rate us popup
 */

import React, { createContext, ReactNode, useContext, useState } from 'react';

interface RateUsContextType {
  showRateUsPopup: boolean;
  setShowRateUsPopup: (show: boolean) => void;
  triggerRateUsPopup: () => void;
}

const RateUsContext = createContext<RateUsContextType | undefined>(undefined);

interface RateUsProviderProps {
  children: ReactNode;
}

export const RateUsProvider: React.FC<RateUsProviderProps> = ({ children }) => {
  const [showRateUsPopup, setShowRateUsPopup] = useState(false);

  const triggerRateUsPopup = () => {
    setShowRateUsPopup(true);
  };

  const value: RateUsContextType = {
    showRateUsPopup,
    setShowRateUsPopup,
    triggerRateUsPopup,
  };

  return (
    <RateUsContext.Provider value={value}>{children}</RateUsContext.Provider>
  );
};

export const useRateUs = (): RateUsContextType => {
  const context = useContext(RateUsContext);
  if (context === undefined) {
    throw new Error('useRateUs must be used within a RateUsProvider');
  }
  return context;
};
