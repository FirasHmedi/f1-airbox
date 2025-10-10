import React from 'react';
import {
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { WidgetLauncher } = NativeModules;

interface QuoteCardProps {
  quoteData: {
    readonly text: string;
    readonly driverName: string;
  };
}

const QuoteCard: React.FC<QuoteCardProps> = ({ quoteData }) => {
  const handleCardPress = async () => {
    try {
      await WidgetLauncher.openQuoteWidgetPicker();
    } catch (error: any) {
      console.error('Failed to open widget picker:', error);
    }
  };

  const { text, driverName } = quoteData;
  return (
    <TouchableOpacity onPress={handleCardPress} activeOpacity={0.8}>
      <View style={styles.card}>
        <Text style={styles.text}>"{text}"</Text>

        <View style={styles.divider} />

        <Text style={styles.driverName}>— {driverName}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'transparent',
    borderRadius: 20,
    padding: 20, // 25 * 0.8 = 20
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 5,
    overflow: 'hidden',
    minHeight: 120, // Add minimum height to maintain card structure
  },
  text: {
    color: '#fff',
    fontSize: 16, // 20 * 0.8 = 16
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 22, // 28 * 0.8 = 22.4, rounded to 22
    marginBottom: 12, // 15 * 0.8 = 12
  },
  divider: {
    width: '50%',
    height: 2, // 3 * 0.8 = 2.4, rounded to 2
    backgroundColor: 'gold',
    marginVertical: 12, // 15 * 0.8 = 12
    borderRadius: 2,
  },
  driverName: {
    color: 'gold',
    fontSize: 14, // 18 * 0.8 = 14.4, rounded to 14
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});

export default QuoteCard;
