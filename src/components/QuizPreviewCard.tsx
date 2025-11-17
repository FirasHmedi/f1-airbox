import React from 'react';
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface QuizPreviewCardProps {
  title: string;
  emoji: string;
  onPress: () => void;
  imageSource?: ImageSourcePropType;
  isSelected?: boolean;
  gameId?: string;
  onDisplay?: (gameId: string, screen: string) => Promise<void> | void;
  screen?: string;
}

const QuizPreviewCard: React.FC<QuizPreviewCardProps> = ({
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
        <View style={styles.topSection}>
          {imageSource ? (
            <Image
              source={imageSource}
              style={styles.centerImage}
              resizeMode="contain"
            />
          ) : (
            <Text style={styles.emoji}>{emoji}</Text>
          )}
        </View>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{title}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    overflow: 'hidden',
    aspectRatio: 0.9,
    shadowColor: '#E10600',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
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
    justifyContent: 'space-between',
    paddingTop: 0,
    paddingHorizontal: 0,
    paddingBottom: 0,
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
  titleContainer: {
    backgroundColor: '#E10600',
    width: '100%',
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  centerImage: {
    width: '85%',
    height: '85%',
    maxWidth: '100%',
    maxHeight: '100%',
  },
});

export default QuizPreviewCard;
