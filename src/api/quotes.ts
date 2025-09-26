/**
 * Quotes API
 * Handles fetching quotes from Firebase with version checking
 */

import { fetchQuotesFromFirebase } from '../services/firebaseService';
import { Quote } from '../utils/types';

export async function fetchQuotes(): Promise<Quote[]> {
  try {
    console.log('💬 Fetching quotes from Firebase...');
    const quotes = await fetchQuotesFromFirebase();

    if (quotes.length === 0) {
      throw new Error('No quotes found');
    }

    console.log(`✅ Successfully fetched ${quotes.length} quotes`);
    return quotes;
  } catch (error) {
    console.error('Failed to fetch quotes from Firebase:', error);
    throw error;
  }
}
