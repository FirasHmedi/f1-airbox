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

// Import platform logos
const FacebookLogo = require('../assets/logos/fb.png');
const InstagramLogo = require('../assets/logos/instagram.png');
const TwitterLogo = require('../assets/logos/twitter.png');
const GoogleLogo = require('../assets/logos/google.png');
const TikTokLogo = require('../assets/logos/tiktok.png');

interface LinkPreviewData {
  url: string;
  title?: string;
  description?: string;
  image?: string | number; // string for URLs, number for local images
  siteName?: string;
}

interface LinkPreviewProps {
  url: string;
  lazy?: boolean;
  disableTouch?: boolean;
}

// Simple custom link preview function
const fetchLinkPreview = async (url: string): Promise<LinkPreviewData> => {
  try {
    // Create a timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), 10000);
    });

    // Create the fetch promise with headers that might bypass basic detection
    const fetchPromise = fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; LinkPreview/1.0)',
      },
    });

    // Race between fetch and timeout
    const response = (await Promise.race([
      fetchPromise,
      timeoutPromise,
    ])) as Response;

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();
    let description = '';

    // Extract title - try multiple patterns for better YouTube support
    let title = '';
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch) {
      title = titleMatch[1].trim();
    }

    // Try Open Graph title for YouTube
    if (!title) {
      const ogTitleMatch =
        html.match(
          /<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i
        ) ||
        html.match(
          /<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:title["']/i
        );
      if (ogTitleMatch) {
        title = ogTitleMatch[1].trim();
      }
    }

    // Clean up YouTube title (remove " - YouTube" suffix)
    if (title && url.includes('youtube.com')) {
      title = title.replace(/\s*-\s*YouTube\s*$/, '');
    }

    // Check if we got a generic YouTube page (likely blocked)
    if (
      url.includes('youtube.com') &&
      (title === 'YouTube' || title === 'Watch YouTube videos' || !title)
    ) {
      // Try to extract video ID and construct a better title
      const videoIdMatch = url.match(
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/
      );
      if (videoIdMatch) {
        const videoId = videoIdMatch[1];
        title = `YouTube Video (${videoId})`;
        description = 'Watch this video on YouTube';
      }
    }

    // Check if we got a Facebook login page (likely blocked)
    if (
      (url.includes('facebook.com') || url.includes('fb.com')) &&
      (title.includes('Log in to Facebook') ||
        title.includes('Login to Facebook') ||
        title === 'Facebook' ||
        title === 'Log in')
    ) {
      title = 'Facebook Post';
      description = 'View this post on Facebook';
    }

    // Extract description - try multiple patterns
    const descMatch =
      html.match(
        /<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i
      ) ||
      html.match(
        /<meta[^>]*content=["']([^"']+)["'][^>]*name=["']description["']/i
      );
    if (descMatch) {
      description = descMatch[1].trim();
    }

    // Try Open Graph description for YouTube
    if (!description) {
      const ogDescMatch =
        html.match(
          /<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i
        ) ||
        html.match(
          /<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:description["']/i
        );
      if (ogDescMatch) {
        description = ogDescMatch[1].trim();
      }
    }

    // Extract image
    const imgMatch =
      html.match(
        /<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i
      ) ||
      html.match(
        /<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i
      ) ||
      html.match(/<img[^>]*src=["']([^"']+)["'][^>]*>/i);
    const image = imgMatch ? imgMatch[1].trim() : '';

    // Extract site name
    const siteMatch =
      html.match(
        /<meta[^>]*property=["']og:site_name["'][^>]*content=["']([^"']+)["']/i
      ) ||
      html.match(
        /<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:site_name["']/i
      );
    const siteName = siteMatch ? siteMatch[1].trim() : '';

    // Check if this is a platform that might block requests or need fallback
    // Note: YouTube works well with metadata extraction, so we don't include it here
    const isPlatform =
      url.includes('facebook.com') ||
      url.includes('fb.com') ||
      url.includes('instagram.com') ||
      url.includes('twitter.com') ||
      url.includes('x.com') ||
      url.includes('google.com') ||
      url.includes('tiktok.com');

    // For platforms, provide fallback image if no image found (but keep title/description if available)
    let fallbackImage;

    if (isPlatform && !image) {
      if (url.includes('facebook.com') || url.includes('fb.com')) {
        fallbackImage = FacebookLogo;
      } else if (url.includes('instagram.com')) {
        fallbackImage = InstagramLogo;
      } else if (url.includes('twitter.com') || url.includes('x.com')) {
        fallbackImage = TwitterLogo;
      } else if (url.includes('google.com')) {
        fallbackImage = GoogleLogo;
      } else if (url.includes('tiktok.com')) {
        fallbackImage = TikTokLogo;
      }
    }

    // Force platform logos for Facebook, Google, and Instagram (always use logos as thumbnails)
    if (url.includes('facebook.com') || url.includes('fb.com')) {
      fallbackImage = FacebookLogo;
    } else if (url.includes('instagram.com')) {
      fallbackImage = InstagramLogo;
    } else if (url.includes('google.com')) {
      fallbackImage = GoogleLogo;
    }

    // For Facebook and Instagram, always use logos (ignore real images)
    let finalImage;
    if (
      url.includes('facebook.com') ||
      url.includes('fb.com') ||
      url.includes('instagram.com')
    ) {
      finalImage = fallbackImage; // Use platform logo
    } else {
      finalImage =
        fallbackImage ||
        (image
          ? image.startsWith('http')
            ? image
            : new URL(image, url).href
          : undefined);
    }

    const result = {
      url,
      title: title || siteName || url,
      description,
      image: finalImage,
      siteName,
    };

    return result;
  } catch (error) {
    console.error('Error fetching link preview:', error);
    throw error;
  }
};

const LinkPreview: React.FC<LinkPreviewProps> = ({
  url,
  lazy = false,
  disableTouch = false,
}) => {
  const [previewData, setPreviewData] = useState<LinkPreviewData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If lazy loading is enabled, don't fetch immediately
    if (lazy) {
      return;
    }

    const fetchPreview = async () => {
      console.log('🔍 LinkPreview: Starting fetch for URL:', url);
      setIsLoading(true);
      setError(null);

      try {
        // Use custom link preview function
        console.log('🔍 LinkPreview: Calling fetchLinkPreview...');
        const data = await fetchLinkPreview(url);
        console.log('🔍 LinkPreview: Received data:', data);

        setPreviewData(data);
        console.log('✅ LinkPreview: Preview data set successfully');
      } catch (err) {
        console.error('❌ LinkPreview: Error fetching link preview:', err);
        // Provide more specific error messages
        if (err instanceof Error) {
          if (err.message.includes('timeout')) {
            setError('Preview request timed out');
          } else if (err.message.includes('network')) {
            setError('Network error - check your connection');
          } else {
            setError('Failed to load preview');
          }
        } else {
          setError('Failed to load preview');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchPreview();
  }, [url, lazy]);

  const handlePress = () => {
    if (!disableTouch) {
      Linking.openURL(url);
    }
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
      <TouchableOpacity
        style={styles.linkContainer}
        onPress={handlePress}
        disabled={disableTouch}
      >
        <Text style={styles.linkText}>{url}</Text>
        {error && <Text style={styles.errorText}>{error}</Text>}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.previewContainer}
      onPress={handlePress}
      disabled={disableTouch}
    >
      {previewData.image && (
        <Image
          source={
            typeof previewData.image === 'string'
              ? { uri: previewData.image }
              : previewData.image
          }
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
  },
  linkText: {
    color: '#E10600',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
  },
  previewContainer: {
    flexDirection: 'row',
    backgroundColor: '#111',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    overflow: 'hidden',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  previewImage: {
    width: 42,
    height: 42,
    resizeMode: 'cover',
    paddingVertical: 0,
  },
  previewContent: {
    flex: 1,
    padding: 8,
    justifyContent: 'center',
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
