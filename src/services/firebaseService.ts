/**
 * Firebase Service
 * Handles data fetching from Firebase Realtime Database
 */

import { get, ref } from 'firebase/database';
import { database } from '../config/firebase';

// Fetch rate link from Firebase
export const fetchRateLinkFromFirebase = async (): Promise<string | null> => {
  try {
    console.log('🔗 Fetching rate link from Firebase...');
    const rateLinkRef = ref(database, 'app/rateLink');
    const snapshot = await get(rateLinkRef);

    if (snapshot.exists()) {
      const rateLink = snapshot.val();
      console.log('🔗 Rate link fetched:', rateLink);
      return rateLink;
    } else {
      console.log('⚠️ No rate link found in Firebase');
      return null;
    }
  } catch (error) {
    console.error('❌ Failed to fetch rate link from Firebase:', error);
    return null;
  }
};
