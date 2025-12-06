/**
 * Rate Us Popup Component
 * Displays a popup asking users to rate the app on Play Store
 */

import React, { useEffect } from 'react';
import {
  Dimensions,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from '../hooks/useTranslation';
import { fetchRateLinkFromFirebase } from '../services/firebaseService';

interface RateUsPopupProps {
  visible: boolean;
  onDismiss: () => void;
  onRateUs: () => void;
}

const { width, height } = Dimensions.get('window');

const RateUsPopup: React.FC<RateUsPopupProps> = ({
  visible,
  onDismiss,
  onRateUs,
}) => {
  const { t } = useTranslation();

  const handleRateUs = async () => {
    try {
      // Fetch rate link from Firebase
      const rateLink = await fetchRateLinkFromFirebase();

      if (rateLink) {
        // Use the link from Firebase
        await Linking.openURL(rateLink);
        console.log('🔗 Opened rate link from Firebase:', rateLink);
      } else {
        // Fallback to generic Google Play Store search
        const fallbackUrl =
          'https://play.google.com/store/apps/details?id=com.widgis.carswidgis';
        await Linking.openURL(fallbackUrl);
        console.log('🔗 Opened fallback rate link:', fallbackUrl);
      }
      onRateUs();
    } catch (rateError) {
      console.error('❌ Failed to open rate link:', rateError);
      // Still call onRateUs to mark as shown even if opening failed
      onRateUs();
    }
  };

  // Auto-dismiss after 5 seconds if user doesn't interact
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        onDismiss();
      }, 5000);

      return () => {
        clearTimeout(timer);
      };
    }
  }, [visible, onDismiss]);

  if (!visible) {
    return null;
  }

  return (
    <TouchableOpacity
      style={styles.overlay}
      activeOpacity={1}
      onPress={onDismiss}
    >
      <TouchableOpacity
        style={styles.container}
        activeOpacity={1}
        onPress={e => e.stopPropagation()}
      >
        <View style={styles.content}>
          <Text style={styles.title}>{t('rateUs.title')}</Text>

          <TouchableOpacity
            style={[styles.button, styles.rateButton]}
            onPress={handleRateUs}
            activeOpacity={0.8}
          >
            <Text style={styles.rateButtonText}>{t('rateUs.rateUs')}</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: width,
    height: height,
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  container: {
    width: width * 0.65,
    maxWidth: 260,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#E10600',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 20,
    borderWidth: 2,
    borderColor: '#E10600',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    textShadowColor: '#E10600',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: 14,
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  button: {
    width: '100%',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rateButton: {
    backgroundColor: '#E10600',
    shadowColor: '#FFD700',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 8,
  },
  rateButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});

export default RateUsPopup;
