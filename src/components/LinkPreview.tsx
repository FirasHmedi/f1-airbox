import { getLinkPreview } from 'link-preview-js';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface LinkPreviewData {
  url: string;
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
}

interface LinkPreviewProps {
  url: string;
}

const LinkPreview: React.FC<LinkPreviewProps> = ({ url }) => {
  const [previewData, setPreviewData] = useState<LinkPreviewData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPreview = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await getLinkPreview(url);
        setPreviewData({
          url,
          title: data.title,
          description: data.description,
          image: data.images?.[0],
          siteName: data.siteName,
        });
      } catch (err) {
        console.error('Error fetching link preview:', err);
        setError('Failed to load preview');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPreview();
  }, [url]);

  const handlePress = () => {
    Linking.openURL(url);
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#E10600" />
          <Text style={styles.loadingText}>Loading preview...</Text>
        </View>
      </View>
    );
  }

  if (error || !previewData) {
    return (
      <TouchableOpacity style={styles.linkContainer} onPress={handlePress}>
        <Text style={styles.linkText}>{url}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.previewContainer} onPress={handlePress}>
      {previewData.image && (
        <Image
          source={{ uri: previewData.image }}
          style={styles.previewImage}
        />
      )}
      <View style={styles.previewContent}>
        <Text style={styles.previewTitle} numberOfLines={2}>
          {previewData.title || previewData.siteName || 'Link Preview'}
        </Text>
        {previewData.description && (
          <Text style={styles.previewDescription} numberOfLines={2}>
            {previewData.description}
          </Text>
        )}
        <Text style={styles.previewUrl} numberOfLines={1}>
          {url}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#111',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  loadingText: {
    color: '#666',
    fontSize: 14,
    marginLeft: 8,
  },
  linkContainer: {
    padding: 12,
    backgroundColor: '#111',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    marginVertical: 8,
  },
  linkText: {
    color: '#E10600',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  previewContainer: {
    flexDirection: 'row',
    backgroundColor: '#111',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    marginVertical: 8,
    overflow: 'hidden',
  },
  previewImage: {
    width: 80,
    height: 80,
    resizeMode: 'cover',
  },
  previewContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  previewTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  previewDescription: {
    color: '#ccc',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 4,
  },
  previewUrl: {
    color: '#666',
    fontSize: 12,
  },
});

export default LinkPreview;
