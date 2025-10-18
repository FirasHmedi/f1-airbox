import React from 'react';
import {
  Image,
  NativeModules,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAnalytics } from '../contexts/AnalyticsContext';

const { WidgetLauncher } = NativeModules;

interface ImageCardProps {
  imageData: {
    imageUrl: any; // Changed to any to accept require() statements
  };
}

const ImageCard: React.FC<ImageCardProps> = ({ imageData }) => {
  const analytics = useAnalytics();

  const handleCardPress = async () => {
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
});

export default ImageCard;
