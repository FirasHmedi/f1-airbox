import React from 'react';
import {
  Image,
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { useIAP } from '../contexts/IAPContext';

const { WidgetLauncher } = NativeModules;

interface ImageCardProps {
  imageData: {
    imageUrl: any; // Changed to any to accept require() statements
  };
  onPremiumRequired?: () => void;
}

const ImageCard: React.FC<ImageCardProps> = ({
  imageData,
  onPremiumRequired,
}) => {
  const { isProUser } = useIAP();
  const analytics = useAnalytics();

  const handleCardPress = async () => {
    if (!isProUser) {
      // Show premium modal instead of opening widget picker
      if (onPremiumRequired) {
        onPremiumRequired();
      }
      return;
    }

    try {
      await analytics.logWidgetClick('image', 'home');
      await WidgetLauncher.openImageWidgetPicker();
    } catch (error: any) {
      console.error('Failed to open widget picker:', error);
    }
  };

  return (
    <TouchableOpacity onPress={handleCardPress} activeOpacity={0.8}>
      <View style={styles.card}>
        <Image
          source={imageData.imageUrl}
          style={styles.cardImage}
          resizeMode="cover"
        />
        {/* Pro Banner */}
        {!isProUser && (
          <View style={styles.proTag}>
            <Text style={styles.proText}>PRO</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    height: 192, // 240 * 0.8 = 192
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  proTag: {
    position: 'absolute',
    top: '6%',
    right: '-10%',
    backgroundColor: '#c0392b',
    paddingHorizontal: 40,
    transform: [{ rotate: '45deg' }],
    zIndex: 10,
  },
  proText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default ImageCard;
