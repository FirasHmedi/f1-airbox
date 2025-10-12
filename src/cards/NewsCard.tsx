import React from 'react';
import {
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIAP } from '../contexts/IAPContext';

const { WidgetLauncher } = NativeModules;

interface NewsCardProps {
  newsData: {
    readonly title: string;
    readonly date: string;
    readonly content: string;
  };
}

const NewsCard: React.FC<NewsCardProps> = ({ newsData }) => {
  const { isProUser } = useIAP();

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
        {/* Pro Banner */}
        {!isProUser && (
          <View style={styles.proTag}>
            <Text style={styles.proText}>PRO</Text>
          </View>
        )}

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
  proTag: {
    position: 'absolute',
    top: '6%', // Adjust this value to move the tag up or down
    right: '-10%', // Adjust this value to move the tag left or right
    backgroundColor: 'red', // Red color
    paddingHorizontal: 40,
    transform: [{ rotate: '45deg' }], // Rotate the tag by 45 degrees
  },
  proText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14, // 18 * 0.8 = 14.4, rounded to 14
  },
});

export default NewsCard;
