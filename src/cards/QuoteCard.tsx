import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface QuoteCardProps {
  quoteData: {
    readonly text: string;
    readonly driverName: string;
  };
}

const QuoteCard: React.FC<QuoteCardProps> = ({ quoteData }) => {
  const { text, driverName } = quoteData;
  return (
    <View style={styles.card}>
      <Text style={styles.text}>"{text}"</Text>

      <View style={styles.divider} />

      <Text style={styles.driverName}>— {driverName}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'transparent',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 5,
  },
  text: {
    color: '#fff',
    fontSize: 20,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 15,
  },
  divider: {
    width: '50%',
    height: 3,
    backgroundColor: '#FF4D4D',
    marginVertical: 15,
    borderRadius: 2,
  },
  driverName: {
    color: '#FF4D4D',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});

export default QuoteCard;
