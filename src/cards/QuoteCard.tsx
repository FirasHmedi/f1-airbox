import React from 'react';
import {
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { useIAP } from '../contexts/IAPContext';

const { WidgetLauncher } = NativeModules;

interface QuoteCardProps {
  quoteData: {
    readonly text: string;
    readonly driverName: string;
  };
  onPremiumRequired?: () => void;
}

const QuoteCard: React.FC<QuoteCardProps> = ({
  quoteData,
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
      await analytics.logWidgetClick('quote', 'home');
      await WidgetLauncher.openQuoteWidgetPicker();
    } catch (error: any) {
      console.error('Failed to open widget picker:', error);
    }
  };

  const { text, driverName } = quoteData;
  return (
    <TouchableOpacity onPress={handleCardPress} activeOpacity={0.8}>
      <View style={styles.card}>
        <Text style={styles.text}>{text}</Text>
        <Text style={styles.driverName}>{driverName}</Text>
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
    backgroundColor: '#2980b9',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 5,
    overflow: 'hidden',
  },
  text: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 16,
  },
  driverName: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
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

export default QuoteCard;
