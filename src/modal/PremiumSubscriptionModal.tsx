import React, { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIAP } from '../contexts/IAPContext';
import { useTranslation } from '../hooks/useTranslation';
import {
  getCurrentPrice,
  getFormattedPrice,
} from '../services/firebasePricingService';

interface PremiumSubscriptionModalProps {
  visible: boolean;
  onClose: () => void;
}

const { width } = Dimensions.get('window');

const PremiumSubscriptionModal: React.FC<PremiumSubscriptionModalProps> = ({
  visible,
  onClose,
}) => {
  const { t } = useTranslation();
  const { purchaseProVersion, restorePurchases, isLoading } = useIAP();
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

  const handlePurchase = async () => {
    try {
      await purchaseProVersion();
      onClose();
    } catch (error) {
      console.error('Purchase failed:', error);
    }
  };

  const handleRestore = async () => {
    try {
      const result = await restorePurchases();

      if (result.success) {
        // Show success message
        Alert.alert(t('common.success'), t('errors.restoreSuccess'), [
          {
            text: 'OK',
            onPress: () => {
              // Close modal after a short delay to allow state to update
              setTimeout(() => {
                onClose();
              }, 500);
            },
          },
        ]);
      } else if (result.purchasesFound === false) {
        // No purchases found
        Alert.alert(t('pro.restorePurchase'), t('errors.restoreNoPurchases'), [
          { text: 'OK' },
        ]);
      } else {
        // Error occurred
        Alert.alert(
          t('common.error'),
          result.message || t('errors.restoreFailed'),
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Restore failed:', error);
      Alert.alert(t('common.error'), t('errors.restoreFailed'), [
        { text: t('common.ok') },
      ]);
    }
  };

  const premiumFeatures = [
    t('pro.allF1Drivers'),
    t('pro.allF1Teams'),
    t('pro.f1Legends'),
    t('pro.noAds'),
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <View style={styles.container}>
        {/* Close Button */}
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Text style={styles.title}>{t('pro.goPro')}</Text>

          {/* Features Grid - 2 columns */}
          <View style={styles.featuresContainer}>
            {premiumFeatures.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <Text style={styles.checkmark}>✓</Text>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>

          {/* Purchase Button */}
          <TouchableOpacity
            style={[styles.purchaseButton, isLoading && styles.buttonDisabled]}
            onPress={handlePurchase}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            <Text style={styles.purchaseButtonText}>
              {isLoading
                ? t('common.processing')
                : t('pro.goProPrice', { price: getFormattedPrice(price) })}
            </Text>
          </TouchableOpacity>

          {/* Restore Purchase Link */}
          <TouchableOpacity
            style={styles.restoreLink}
            onPress={handleRestore}
            disabled={isLoading}
            activeOpacity={0.7}
          >
            <Text style={styles.restoreLinkText}>
              {isLoading ? t('common.processing') : t('pro.restorePurchase')}
            </Text>
          </TouchableOpacity>

          {/* Device Image */}
          <Image
            source={require('../assets/img/device.jpg')}
            style={styles.deviceImage}
            resizeMode="contain"
          />
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    padding: 10,
    zIndex: 1,
  },
  closeText: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '300',
  },
  scrollView: {
    paddingHorizontal: 30,
    paddingTop: 100,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 20,
  },
  featuresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    maxWidth: width * 0.8,
    alignSelf: 'center',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
    marginBottom: 12,
    paddingHorizontal: 10,
  },
  checkmark: {
    color: '#00D4FF',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: '500',
    flex: 1,
  },
  deviceImage: {
    width: width * 0.8,
    height: width * 1.2,
    alignSelf: 'center',
    marginBottom: 30,
  },
  purchaseButton: {
    backgroundColor: '#FF4D4D',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 10,
  },
  restoreLink: {
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  purchaseButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  restoreLinkText: {
    color: '#FF4D4D',
    fontSize: 14,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  pricingText: {
    color: '#999',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 20,
  },
});

export default PremiumSubscriptionModal;
