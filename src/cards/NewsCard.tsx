import React from 'react';
import {
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { WidgetLauncher } = NativeModules;

interface NewsCardProps {
  newsData: {
    readonly title: string;
    readonly date: string;
    readonly content: string;
  };
}

const NewsCard: React.FC<NewsCardProps> = ({ newsData }) => {
  const handleCardPress = async () => {
    try {
      await WidgetLauncher.openNewsWidgetPicker();
    } catch (error: any) {
      console.error('Failed to open widget picker:', error);
    }
  };

  const { title, date, content } = newsData;
  return (
    <TouchableOpacity onPress={handleCardPress} activeOpacity={0.8}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.date}>{date}</Text>
        </View>

        {/* Content */}
        <Text style={styles.content}>{content}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'transparent',
    borderRadius: 20,
    padding: 20,
    minHeight: 140,
    justifyContent: 'flex-start',
  },
  header: {
    marginBottom: 12,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  date: {
    color: '#FF4D4D',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  content: {
    color: '#CCCCCC',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.3,
  },
});

export default NewsCard;
