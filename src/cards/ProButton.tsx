import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useIAP } from '../contexts/IAPContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  getCurrentPrice,
  getFormattedPrice,
} from '../services/firebasePricingService';
import { logPremiumAction } from '../utils/analytics';

interface ProButtonProps {
  onPress?: () => void;
  style?: any;
  variant?: 'home' | 'pro'; // Different styles for home vs pro page
  isLoading?: boolean;
  onRestorePress?: () => void;
  showRestoreButton?: boolean;
}

const ProButton: React.FC<ProButtonProps> = ({
  onPress,
  style,
  variant = 'home',
  isLoading = false,
  onRestorePress,
  showRestoreButton = false,
}) => {
  const { t } = useTranslation();
  const { isProUser } = useIAP();
  const [price, setPrice] = useState<number>(1.99);

  // Fetch dynamic pricing on component mount
  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const currentPrice = await getCurrentPrice();
        setPrice(currentPrice);
      } catch (error) {
        console.error('Error fetching price:', error);
        // Keep default price of 1.99
      }
    };

    fetchPrice();
  }, []);

  const handlePress = useCallback(() => {
    logPremiumAction('pro_button_clicked', true);
    if (onPress) {
      onPress();
    }
  }, [onPress]);

  if (isProUser) {
    return (
      <View style={styles.proStatusContainer}>
        <View style={styles.proStatusBadge}>
          <Text style={styles.proStatusText}>{t('pro.proActive')}</Text>
        </View>
      </View>
    );
  }

  const isProVariant = variant === 'pro';
  const buttonStyle = isProVariant ? styles.proPageButton : styles.homeButton;
  const textStyle = isProVariant ? styles.proPageText : styles.homeText;

  return (
    <View style={[styles.buttonContainer, style]}>
      <TouchableOpacity
        style={[buttonStyle, isLoading && styles.buttonDisabled]}
        onPress={handlePress}
        activeOpacity={0.7}
        disabled={isLoading}
      >
        <Text style={textStyle}>
          {isLoading
            ? t('common.processing')
            : t('pro.goProPrice', { price: getFormattedPrice(price) })}
        </Text>
      </TouchableOpacity>

      {showRestoreButton && onRestorePress && (
        <TouchableOpacity
          style={styles.restoreButton}
          onPress={onRestorePress}
          activeOpacity={0.7}
        >
          <Text style={styles.restoreButtonText}>
            {t('pro.restorePurchase')}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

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
    backgroundColor: '#FF4D4D',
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
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonContainer: {
    alignItems: 'center',
  },
  proStatusContainer: {
    alignItems: 'center',
  },
  proStatusBadge: {
    backgroundColor: '#E10600',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C10500',
  },
  proStatusText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  restoreButton: {
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  restoreButtonText: {
    color: '#E10600',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});

export default ProButton;
