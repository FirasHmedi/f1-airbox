import React from 'react';
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface GamePreviewCardProps {
  title: string;
  emoji: string;
  onPress: () => void;
  imageSource?: ImageSourcePropType;
  isSelected?: boolean;
  gameId?: string;
  onDisplay?: (gameId: string, screen: string) => Promise<void> | void;
  screen?: string;
}

const GamePreviewCard: React.FC<GamePreviewCardProps> = ({
  title,
  emoji,
  onPress,
  imageSource,
  isSelected = false,
  gameId,
  onDisplay,
  screen,
}) => {
  const handlePress = () => {
    // Log analytics when card is clicked
    if (gameId && onDisplay && screen) {
      onDisplay(gameId, screen);
    }
    // Call the original onPress handler
    onPress();
  };

  return (
    <TouchableOpacity
      style={[styles.card, isSelected && styles.selectedCard]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        {imageSource ? (
          <Image
            source={imageSource}
            style={styles.fullImage}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.topSection}>
            <Text style={styles.emoji}>{emoji}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    overflow: 'hidden',
    aspectRatio: 1,
    elevation: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCard: {
    borderColor: '#E10600',
    borderWidth: 2,
    shadowColor: '#E10600',
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 12,
  },
  content: {
    flex: 1,
    alignItems: 'stretch',
    justifyContent: 'center',
    padding: 0,
  },
  topSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 10,
  },
  emoji: {
    fontSize: 48,
    color: '#FFFFFF',
  },
  fullImage: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
  },
});

export default GamePreviewCard;
