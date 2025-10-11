/**
 * News API
 * Handles fetching news from Firebase with version checking
 */

import { fetchNewsFromFirebase } from '../services/firebaseService';
import { News } from '../utils/types';

export async function fetchNews(): Promise<News | null> {
  try {
    console.log('📰 Fetching news from Firebase...');
    const news = await fetchNewsFromFirebase();

    if (!news) {
      throw new Error('No news found');
    }

    console.log(`✅ Successfully fetched news: ${news.title}`);
    return news;
  } catch (error) {
    console.error('Failed to fetch news from Firebase:', error);
    throw error;
  }
}
