import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface GamePreviewCardProps {
  title: string;
  emoji: string;
  onPress: () => void;
}

const GamePreviewCard: React.FC<GamePreviewCardProps> = ({
  title,
  emoji,
  onPress,
}) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.content}>
        <Text style={styles.emoji}>{emoji}</Text>
        <Text style={styles.title}>{title}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E10600',
    overflow: 'hidden',
    aspectRatio: 1,
    shadowColor: '#E10600',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 10,
  },
  emoji: {
    fontSize: 32,
    marginBottom: 6,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 0.8,
  },
});

export default GamePreviewCard;
