import React from 'react';
import {
  Image,
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIAP } from '../contexts/IAPContext';

const { WidgetLauncher } = NativeModules;

interface ImageCardProps {
  imageData: {
    imageUrl: any; // Changed to any to accept require() statements
  };
}

const ImageCard: React.FC<ImageCardProps> = ({ imageData }) => {
  const { isProUser } = useIAP();

  const handleCardPress = async () => {
    try {
      await WidgetLauncher.openImageWidgetPicker();
    } catch (error: any) {
      console.error('Failed to open widget picker:', error);
    }
  };

  return (
    <TouchableOpacity onPress={handleCardPress} activeOpacity={0.8}>
      <View style={styles.card}>
        {/* Pro Banner */}
        {!isProUser && (
          <View style={styles.proTag}>
            <Text style={styles.proText}>PRO</Text>
          </View>
        )}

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
  proTag: {
    position: 'absolute',
    top: '6%', // Adjust this value to move the tag up or down
    right: '-10%', // Adjust this value to move the tag left or right
    backgroundColor: 'red', // Red color
    paddingHorizontal: 40,
    transform: [{ rotate: '45deg' }], // Rotate the tag by 45 degrees
    zIndex: 10,
  },
  proText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14, // 18 * 0.8 = 14.4, rounded to 14
  },
});

export default ImageCard;
