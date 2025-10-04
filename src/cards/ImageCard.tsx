import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

interface ImageCardProps {
  imageData: {
    imageUrl: any; // Changed to any to accept require() statements
  };
}

const ImageCard: React.FC<ImageCardProps> = ({ imageData }) => {
  return (
    <View style={styles.card}>
      <Image
        source={imageData.imageUrl}
        style={styles.cardImage}
        resizeMode="cover"
      />
    </View>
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
