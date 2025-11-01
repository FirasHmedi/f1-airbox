import { child, get, ref } from 'firebase/database';
import { database } from '../config/firebase';
import { logEvent, recordError } from '../utils/crashlytics';

const DEFAULT_PRICE = 1.99;

export interface PricingData {
  price: number;
  currency: string;
  lastUpdated: number; // Numeric timestamp for consistency
}

/**
 * Fetch pricing data from Firebase Realtime Database
 */
export const fetchPricingData = async (): Promise<PricingData> => {
  try {
    const dataRef = ref(database);
    const snapshot = await get(child(dataRef, 'price'));

    if (snapshot.exists()) {
      const data = snapshot.val();
      const price = parseFloat(data) || DEFAULT_PRICE;

      logEvent('Pricing: Fetched from Firebase Realtime Database');

      return {
        price,
        currency: 'USD',
        lastUpdated: Date.now(), // Numeric timestamp for consistency
      };
    } else {
      console.log(
        'Pricing data does not exist in Realtime Database, using default price'
      );
      logEvent(
        'Pricing: Using default price - data not found in Realtime Database'
      );

      return {
        price: DEFAULT_PRICE,
        currency: 'USD',
        lastUpdated: Date.now(), // Numeric timestamp for consistency
      };
    }
  } catch (error) {
    console.error('Error fetching pricing data from Realtime Database:', error);
    recordError(
      error instanceof Error
        ? error
        : new Error('Failed to fetch pricing data from Realtime Database')
    );
    logEvent('Pricing: Error fetching from Firebase Realtime Database');

    return {
      price: DEFAULT_PRICE,
      currency: 'USD',
      lastUpdated: new Date().toISOString(),
    };
  }
};

/**
 * Get formatted price string
 */
export const getFormattedPrice = (
  price: number,
  currency: string = 'USD'
): string => {
  return `$${price.toFixed(2)}`;
};

/**
 * Get the current price (with caching)
 */
let cachedPricing: PricingData | null = null;
let lastFetchTime: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const getCurrentPrice = async (): Promise<number> => {
  const now = Date.now();

  // Return cached data if it's still fresh
  if (cachedPricing && now - lastFetchTime < CACHE_DURATION) {
    return cachedPricing.price;
  }

  try {
    const pricingData = await fetchPricingData();
    cachedPricing = pricingData;
    lastFetchTime = now;
    return pricingData.price;
  } catch (error) {
    console.error('Error getting current price:', error);
    return DEFAULT_PRICE;
  }
};

/**
 * Clear pricing cache (useful for testing or forcing refresh)
 */
export const clearPricingCache = (): void => {
  cachedPricing = null;
  lastFetchTime = 0;
};
