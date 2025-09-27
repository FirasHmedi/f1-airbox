import React, { useCallback } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useIAPService } from '../services/iapService';

interface ProButtonProps {
  onPress?: () => void;
  style?: any;
  variant?: 'home' | 'pro'; // Different styles for home vs pro page
}

const ProButton: React.FC<ProButtonProps> = React.memo(
  ({ onPress, style, variant = 'home' }) => {
    const { isProUser } = useIAPService();

    const handlePress = useCallback(() => {
      if (onPress) {
        onPress();
      }
    }, [onPress]);

    if (isProUser) {
      return (
        <TouchableOpacity
          style={[styles.button, styles.proButton, style]}
          onPress={handlePress}
          activeOpacity={0.7}
        >
          <Text style={styles.proText}>✓ PRO</Text>
        </TouchableOpacity>
      );
    }

    const isProVariant = variant === 'pro';
    const buttonStyle = isProVariant ? styles.proPageButton : styles.homeButton;
    const textStyle = isProVariant ? styles.proPageText : styles.homeText;

    return (
      <TouchableOpacity
        style={[buttonStyle, style]}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <Text style={textStyle}>
          {isProVariant ? 'Get Pro - $4.99' : 'Get Pro'}
        </Text>
      </TouchableOpacity>
    );
  }
);

ProButton.displayName = 'ProButton';

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  homeButton: {
    backgroundColor: '#FF4D4D',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proPageButton: {
    backgroundColor: '#FF4D4D',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF4D4D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  proButton: {
    backgroundColor: '#00d4aa',
  },
  homeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  proPageText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  proText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default ProButton;
