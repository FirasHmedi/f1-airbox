import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useIAP } from '../contexts/IAPContext';

interface GoProButtonProps {
  onPress?: () => void;
  style?: any;
}

const GoProButton: React.FC<GoProButtonProps> = ({ onPress, style }) => {
  const { isProUser, purchaseProVersion } = useIAP();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      // Default action - open purchase flow
      purchaseProVersion();
    }
  };

  // Don't show the button if user is already pro
  if (isProUser) {
    return null;
  }

  return (
    <TouchableOpacity
      style={[styles.button, style]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <Text style={styles.buttonText}>Go Pro</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#FF4D4D',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    minWidth: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
});

export default GoProButton;
