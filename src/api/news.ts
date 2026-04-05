/**
 * News API
 * Handles fetching news from Firebase with version checking
 */

import { fetchNewsFromFirebase } from '../services/firebaseService';
import { News } from '../utils/types';

export async function fetchNews(): Promise<News | null> {
  try {
    console.log('📰 Fetching news from Firebase...');
    const newsArray = await fetchNewsFromFirebase();

    if (!newsArray || newsArray.length === 0) {
      throw new Error('No news found');
    }

    // Get a random news item from the array
    const randomNews = newsArray[Math.floor(Math.random() * newsArray.length)];
    console.log(`✅ Successfully fetched news: ${randomNews.title}`);
    return randomNews;
  } catch (error) {
    console.error('Failed to fetch news from Firebase:', error);
    throw error;
  }
}
