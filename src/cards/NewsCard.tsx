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

interface NewsCardProps {
  newsData: {
    readonly title: string;
    readonly date: string;
    readonly author: string;
  };
  onPremiumRequired?: () => void;
}

const NewsCard: React.FC<NewsCardProps> = ({ newsData, onPremiumRequired }) => {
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
      await analytics.logWidgetClick('news', 'home');
      await WidgetLauncher.openNewsWidgetPicker();
    } catch (error: any) {
      console.error('Failed to open widget picker:', error);
    }
  };

  const { title, date, author } = newsData;
  return (
    <TouchableOpacity onPress={handleCardPress} activeOpacity={0.8}>
      <View style={styles.card}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.metadata}>
          <View style={styles.authorBadge}>
            <Text style={styles.author}>{author}</Text>
          </View>
          <Text style={styles.date}>{date}</Text>
        </View>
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
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    lineHeight: 25,
    marginBottom: 10,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  authorBadge: {
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  author: {
    color: 'gold',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  separator: {
    color: '#888',
    fontSize: 12,
    marginHorizontal: 8,
  },
  date: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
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

export default NewsCard;
