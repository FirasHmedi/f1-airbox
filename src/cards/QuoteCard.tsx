import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface QuoteCardProps {
  quoteData: {
    readonly text: string;
    readonly driverName: string;
  };
}

const QuoteCard: React.FC<QuoteCardProps> = ({ quoteData }) => {
  const { text, driverName } = quoteData;
  return (
    <TouchableOpacity style={styles.card}>
      <Text style={styles.text}>"{text}"</Text>

      <View style={styles.divider} />

      <Text style={styles.driverName}>— {driverName}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#000000',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 5,
    marginVertical: 10,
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
    width: '40%',
    height: 2,
    backgroundColor: '#FFD700',
    marginVertical: 10,
    borderRadius: 2,
  },
  driverName: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default QuoteCard;
