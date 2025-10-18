import React from 'react';
import {
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAnalytics } from '../contexts/AnalyticsContext';

const { WidgetLauncher } = NativeModules;

interface NewsCardProps {
  newsData: {
    readonly title: string;
    readonly date: string;
    readonly author: string;
  };
}

const NewsCard: React.FC<NewsCardProps> = ({ newsData }) => {
  const analytics = useAnalytics();

  const handleCardPress = async () => {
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
});

export default NewsCard;
