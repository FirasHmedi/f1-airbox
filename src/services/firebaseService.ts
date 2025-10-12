/**
 * Firebase Service
 * Handles data fetching from Firebase Realtime Database with AsyncStorage caching
 * Uses AsyncStorage as the primary data store (no file system dependencies)
 */

// Temporarily disable AsyncStorage due to native module issues
// import AsyncStorage from '@react-native-async-storage/async-storage';
import { child, get, ref } from 'firebase/database';
import { database } from '../config/firebase';
import {
  ConstructorStanding,
  DriverStanding,
  News,
  Quote,
  RaceResult,
  RaceSchedule,
} from '../utils/types';

// In-memory storage to replace AsyncStorage
const memoryStorage: { [key: string]: any } = {};

// Storage keys for in-memory storage
const STORAGE_KEYS = {
  STANDINGS_VERSION: 'f1_standings_version',
  QUOTES_VERSION: 'f1_quotes_version',
  NEWS_VERSION: 'f1_news_version',
  WIDGETS_VERSION: 'f1_widgets_version',
  STANDINGS_DATA: 'f1_standings_data',
  QUOTES_DATA: 'f1_quotes_data',
  NEWS_DATA: 'f1_news_data',
  WIDGETS_DATA: 'f1_widgets_data',
};

// Helper function to get data from in-memory storage with data.json fallback
const getFromMemoryStorage = async (key: string) => {
  try {
    // Check if data exists in memory storage
    if (memoryStorage[key]) {
      console.log(`📱 Using in-memory data for ${key}`);
      return memoryStorage[key];
    }

    // Fallback to data.json if memory storage is empty
    console.log(
      `📄 Memory storage is empty for ${key}, falling back to data.json`
    );
    return await getFromDataJson(key);
  } catch (error) {
    console.error(`Error reading from memory storage for key ${key}:`, error);
    console.log('📄 Falling back to data.json due to memory storage error');
    // Try data.json fallback
    return await getFromDataJson(key);
  }
};

// Helper function to get data from data.json file (read-only fallback)
const getFromDataJson = async (key: string) => {
  try {
    console.log(`📄 Loading data from data.json for key: ${key}`);

    // Import the data.json file from assets (read-only)
    const dataJson = require('../assets/data.json');

    if (key === STORAGE_KEYS.STANDINGS_DATA) {
      return {
        drivers: dataJson.standings?.drivers || [],
        constructors: dataJson.standings?.constructors || [],
        races: dataJson.standings?.races || [],
      };
    } else if (key === STORAGE_KEYS.QUOTES_DATA) {
      return dataJson.quotes || [];
    } else if (key === STORAGE_KEYS.NEWS_DATA) {
      return dataJson.news || {};
    } else if (key === STORAGE_KEYS.WIDGETS_DATA) {
      return dataJson.widgets || {};
    } else if (key === STORAGE_KEYS.STANDINGS_VERSION) {
      return dataJson.standingsVersion || 'v1';
    } else if (key === STORAGE_KEYS.QUOTES_VERSION) {
      return dataJson.quotesVersion || 'v1';
    } else if (key === STORAGE_KEYS.NEWS_VERSION) {
      return dataJson.newsVersion || 'v1';
    } else if (key === STORAGE_KEYS.WIDGETS_VERSION) {
      return dataJson.widgetsVersion || 'v1';
    }

    return null;
  } catch (error) {
    console.error(`Error reading from data.json for key ${key}:`, error);
    return null;
  }
};

// Helper function to save data to in-memory storage
const saveToMemoryStorage = async (key: string, data: any) => {
  try {
    memoryStorage[key] = data;
    console.log(`✅ Data saved to memory storage for key: ${key}`);
  } catch (error) {
    console.error(`Error saving to memory storage for key ${key}:`, error);
    console.warn(
      '⚠️ Data not saved to memory storage, will use data.json fallback'
    );
  }
};

// Check if local data is up to date
const isDataUpToDate = (
  localVersion: string,
  remoteVersion: string
): boolean => {
  return localVersion === remoteVersion;
};

// Fetch data from Firebase
const fetchFromFirebase = async (path: string) => {
  try {
    const dataRef = ref(database);
    const snapshot = await get(child(dataRef, path));

    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      throw new Error(`No data found at path: ${path}`);
    }
  } catch (error) {
    console.error(`Error fetching from Firebase path ${path}:`, error);
    throw error;
  }
};

// Fetch version from Firebase
const fetchVersionFromFirebase = async (versionKey: string) => {
  try {
    const dataRef = ref(database);
    const snapshot = await get(child(dataRef, versionKey));

    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      throw new Error(`No version found for key: ${versionKey}`);
    }
  } catch (error) {
    console.error(`Error fetching version ${versionKey} from Firebase:`, error);
    throw error;
  }
};

// Initialize memory storage with data from data.json
const initializeMemoryStorage = async () => {
  try {
    console.log('📱 Initializing memory storage...');

    // Check if we already have data in memory storage
    const existingStandings = memoryStorage[STORAGE_KEYS.STANDINGS_DATA];
    const existingQuotes = memoryStorage[STORAGE_KEYS.QUOTES_DATA];
    const existingNews = memoryStorage[STORAGE_KEYS.NEWS_DATA];
    const existingWidgets = memoryStorage[STORAGE_KEYS.WIDGETS_DATA];

    if (
      !existingStandings ||
      !existingQuotes ||
      !existingNews ||
      !existingWidgets
    ) {
      console.log('📱 Memory storage is empty, loading data from data.json...');

      // Load data from assets/data.json (read-only)
      const dataJson = require('../assets/data.json');

      // Load standings data
      const standingsData = {
        drivers: dataJson.standings?.drivers || [],
        constructors: dataJson.standings?.constructors || [],
        races: dataJson.standings?.races || [],
      };

      // Load quotes data
      const quotesData = dataJson.quotes || [];

      // Load news data
      const newsData = dataJson.news || {};

      // Load widgets data
      const widgetsData = dataJson.widgets || {};

      // Load versions
      const standingsVersion = dataJson.standingsVersion || 'v1';
      const quotesVersion = dataJson.quotesVersion || 'v1';
      const newsVersion = dataJson.newsVersion || 'v1';
      const widgetsVersion = dataJson.widgetsVersion || 'v1';

      // Save to memory storage
      await saveToMemoryStorage(
        STORAGE_KEYS.STANDINGS_VERSION,
        standingsVersion
      );
      await saveToMemoryStorage(STORAGE_KEYS.QUOTES_VERSION, quotesVersion);
      await saveToMemoryStorage(STORAGE_KEYS.NEWS_VERSION, newsVersion);
      await saveToMemoryStorage(STORAGE_KEYS.WIDGETS_VERSION, widgetsVersion);
      await saveToMemoryStorage(STORAGE_KEYS.STANDINGS_DATA, standingsData);
      await saveToMemoryStorage(STORAGE_KEYS.QUOTES_DATA, quotesData);
      await saveToMemoryStorage(STORAGE_KEYS.NEWS_DATA, newsData);
      await saveToMemoryStorage(STORAGE_KEYS.WIDGETS_DATA, widgetsData);

      console.log('✅ Memory storage initialized with data from data.json');
      console.log(`   - ${standingsData.drivers.length} drivers`);
      console.log(`   - ${standingsData.constructors.length} constructors`);
      console.log(`   - ${standingsData.races.length} races`);
      console.log(`   - ${quotesData.length} quotes`);
      console.log(`   - News data loaded`);
      console.log(`   - Widgets data loaded`);
      console.log('📡 App will check Firebase for updates on first load');
    } else {
      console.log(
        '✅ Memory storage already has data, skipping initialization'
      );
    }
  } catch (error) {
    console.error('Error initializing memory storage:', error);
    console.warn(
      '⚠️ Memory storage initialization failed, app will use data.json fallback'
    );
  }
};

// Fetch driver standings with version checking
export const fetchDriverStandingsFromFirebase = async (): Promise<
  DriverStanding[]
> => {
  try {
    console.log('🔥 Fetching driver standings from Firebase...');

    // Initialize memory storage if empty
    await initializeMemoryStorage();

    // Get version from Firebase
    const remoteVersion = await fetchVersionFromFirebase('standingsVersion');

    if (!remoteVersion) {
      throw new Error('No version information found in Firebase');
    }

    // Check local version
    const localVersion = await getFromMemoryStorage(
      STORAGE_KEYS.STANDINGS_VERSION
    );

    if (isDataUpToDate(localVersion, remoteVersion)) {
      console.log(
        '✅ Local driver standings data is up to date, using cached data'
      );
      const cachedData = await getFromMemoryStorage(
        STORAGE_KEYS.STANDINGS_DATA
      );
      return cachedData?.drivers || [];
    }

    // Fetch fresh data from Firebase
    console.log('📡 Fetching fresh driver standings data from Firebase...');
    const data = await fetchFromFirebase('standings');
    const drivers = data?.drivers || [];

    // Save to memory storage
    await saveToMemoryStorage(STORAGE_KEYS.STANDINGS_VERSION, remoteVersion);
    await saveToMemoryStorage(STORAGE_KEYS.STANDINGS_DATA, data);

    console.log(`✅ Fetched ${drivers.length} drivers from Firebase`);
    return drivers;
  } catch (error) {
    console.error('Failed to fetch driver standings from Firebase:', error);

    // Fallback to local storage if available
    const cachedData = await getFromMemoryStorage(STORAGE_KEYS.STANDINGS_DATA);
    if (cachedData?.drivers) {
      console.log('📱 Using cached driver standings data as fallback');
      return cachedData.drivers;
    }

    // Final fallback: return empty array instead of throwing error
    console.warn('⚠️ All fallbacks failed, returning empty array');
    return [];
  }
};

// Fetch constructor standings with version checking
export const fetchConstructorStandingsFromFirebase = async (): Promise<
  ConstructorStanding[]
> => {
  try {
    console.log('🔥 Fetching constructor standings from Firebase...');

    // Initialize memory storage if empty
    await initializeMemoryStorage();

    // Get version from Firebase
    const remoteVersion = await fetchVersionFromFirebase('standingsVersion');

    if (!remoteVersion) {
      throw new Error('No version information found in Firebase');
    }

    // Check local version
    const localVersion = await getFromMemoryStorage(
      STORAGE_KEYS.STANDINGS_VERSION
    );

    if (isDataUpToDate(localVersion, remoteVersion)) {
      console.log(
        '✅ Local constructor standings data is up to date, using cached data'
      );
      const cachedData = await getFromMemoryStorage(
        STORAGE_KEYS.STANDINGS_DATA
      );
      return cachedData?.constructors || [];
    }

    // Fetch fresh data from Firebase
    console.log(
      '📡 Fetching fresh constructor standings data from Firebase...'
    );
    const data = await fetchFromFirebase('standings');
    const constructors = data?.constructors || [];

    // Save to memory storage
    await saveToMemoryStorage(STORAGE_KEYS.STANDINGS_VERSION, remoteVersion);
    await saveToMemoryStorage(STORAGE_KEYS.STANDINGS_DATA, data);

    console.log(`✅ Fetched ${constructors.length} constructors from Firebase`);
    return constructors;
  } catch (error) {
    console.error(
      'Failed to fetch constructor standings from Firebase:',
      error
    );

    // Fallback to local storage if available
    const cachedData = await getFromMemoryStorage(STORAGE_KEYS.STANDINGS_DATA);
    if (cachedData?.constructors) {
      console.log('📱 Using cached constructor standings data as fallback');
      return cachedData.constructors;
    }

    throw error;
  }
};

// Fetch race results with version checking
export const fetchRaceResultsFromFirebase = async (): Promise<RaceResult[]> => {
  try {
    console.log('🔥 Fetching race results from Firebase...');

    // Initialize memory storage if empty
    await initializeMemoryStorage();

    // Get version from Firebase
    const remoteVersion = await fetchVersionFromFirebase('standingsVersion');

    if (!remoteVersion) {
      throw new Error('No version information found in Firebase');
    }

    // Check local version
    const localVersion = await getFromMemoryStorage(
      STORAGE_KEYS.STANDINGS_VERSION
    );

    if (isDataUpToDate(localVersion, remoteVersion)) {
      console.log(
        '✅ Local race results data is up to date, using cached data'
      );
      const cachedData = await getFromMemoryStorage(
        STORAGE_KEYS.STANDINGS_DATA
      );
      return cachedData?.races || [];
    }

    // Fetch fresh data from Firebase
    console.log('📡 Fetching fresh race results data from Firebase...');
    const data = await fetchFromFirebase('standings');
    const races = data?.races || [];

    // Save to memory storage
    await saveToMemoryStorage(STORAGE_KEYS.STANDINGS_VERSION, remoteVersion);
    await saveToMemoryStorage(STORAGE_KEYS.STANDINGS_DATA, data);

    console.log(`✅ Fetched ${races.length} races from Firebase`);
    return races;
  } catch (error) {
    console.error('Failed to fetch race results from Firebase:', error);

    // Fallback to local storage if available
    const cachedData = await getFromMemoryStorage(STORAGE_KEYS.STANDINGS_DATA);
    if (cachedData?.races) {
      console.log('📱 Using cached race results data as fallback');
      return cachedData.races;
    }

    throw error;
  }
};

// Fetch quotes with version checking
export const fetchQuotesFromFirebase = async (): Promise<Quote[]> => {
  try {
    console.log('🔥 Fetching quotes from Firebase...');

    // Initialize memory storage if empty
    await initializeMemoryStorage();

    // Get version from Firebase
    const remoteVersion = await fetchVersionFromFirebase('quotesVersion');

    if (!remoteVersion) {
      throw new Error('No version information found in Firebase');
    }

    // Check local version
    const localVersion = await getFromMemoryStorage(
      STORAGE_KEYS.QUOTES_VERSION
    );

    if (isDataUpToDate(localVersion, remoteVersion)) {
      console.log('✅ Local quotes data is up to date, using cached data');
      const cachedData = await getFromMemoryStorage(STORAGE_KEYS.QUOTES_DATA);
      return cachedData || [];
    }

    // Fetch fresh data from Firebase
    console.log('📡 Fetching fresh quotes data from Firebase...');
    const quotes = await fetchFromFirebase('quotes');

    // Save to memory storage
    await saveToMemoryStorage(STORAGE_KEYS.QUOTES_VERSION, remoteVersion);
    await saveToMemoryStorage(STORAGE_KEYS.QUOTES_DATA, quotes);

    console.log(`✅ Fetched ${quotes?.length || 0} quotes from Firebase`);
    return quotes || [];
  } catch (error) {
    console.error('Failed to fetch quotes from Firebase:', error);

    // Fallback to local storage if available
    const cachedData = await getFromMemoryStorage(STORAGE_KEYS.QUOTES_DATA);
    if (cachedData) {
      console.log('📱 Using cached quotes data as fallback');
      return cachedData;
    }

    throw error;
  }
};

// Helper function to format ISO date to readable format
const formatNewsDate = (isoDate: string): string => {
  if (!isoDate) return '';

  try {
    const date = new Date(isoDate);
    // Format as "October 11, 2025"
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch (error) {
    console.error('Failed to parse date:', isoDate, error);
    return isoDate;
  }
};

// Fetch news with version checking
export const fetchNewsFromFirebase = async (): Promise<News[]> => {
  try {
    console.log('🔥 Fetching news from Firebase...');

    // Initialize memory storage if empty
    await initializeMemoryStorage();

    // Get version from Firebase
    const remoteVersion = await fetchVersionFromFirebase('newsVersion');

    if (!remoteVersion) {
      throw new Error('No version information found in Firebase');
    }

    // Check local version
    const localVersion = await getFromMemoryStorage(STORAGE_KEYS.NEWS_VERSION);

    if (isDataUpToDate(localVersion, remoteVersion)) {
      console.log('✅ Local news data is up to date, using cached data');
      const cachedData = await getFromMemoryStorage(STORAGE_KEYS.NEWS_DATA);
      // Convert object to array and format dates
      const newsArray = cachedData
        ? (Object.values(cachedData) as any[]).map((item: any) => ({
            title: item.title || '',
            author: item.author || 'F1 News Team',
            date: formatNewsDate(item.publishedAt || item.date || ''),
            content: item.content || '',
          }))
        : [];
      return newsArray;
    }

    // Fetch fresh data from Firebase
    console.log('📡 Fetching fresh news data from Firebase...');
    const news = await fetchFromFirebase('news');

    // Save to memory storage
    await saveToMemoryStorage(STORAGE_KEYS.NEWS_VERSION, remoteVersion);
    await saveToMemoryStorage(STORAGE_KEYS.NEWS_DATA, news);

    // Convert object to array and format dates
    const newsArray = news
      ? (Object.values(news) as any[]).map((item: any) => ({
          title: item.title || '',
          author: item.author || 'F1 News Team',
          date: formatNewsDate(item.publishedAt || item.date || ''),
          content: item.content || '',
        }))
      : [];
    console.log(`✅ Fetched ${newsArray.length} news items from Firebase`);
    return newsArray;
  } catch (error) {
    console.error('Failed to fetch news from Firebase:', error);

    // Fallback to local storage if available
    const cachedData = await getFromMemoryStorage(STORAGE_KEYS.NEWS_DATA);
    if (cachedData) {
      console.log('📱 Using cached news data as fallback');
      return (Object.values(cachedData) as any[]).map((item: any) => ({
        title: item.title || '',
        author: item.author || 'F1 News Team',
        date: formatNewsDate(item.publishedAt || item.date || ''),
        content: item.content || '',
      }));
    }

    throw error;
  }
};

// Fetch race schedule with version checking
export const fetchRaceScheduleFromFirebase =
  async (): Promise<RaceSchedule | null> => {
    try {
      console.log('🔥 Fetching race schedule from Firebase...');

      // Initialize memory storage if empty
      await initializeMemoryStorage();

      // Get version from Firebase
      const remoteVersion = await fetchVersionFromFirebase('widgetsVersion');

      if (!remoteVersion) {
        throw new Error('No version information found in Firebase');
      }

      // Check local version
      const localVersion = await getFromMemoryStorage(
        STORAGE_KEYS.WIDGETS_VERSION
      );

      if (isDataUpToDate(localVersion, remoteVersion)) {
        console.log(
          '✅ Local race schedule data is up to date, using cached data'
        );
        const cachedData = await getFromMemoryStorage(
          STORAGE_KEYS.WIDGETS_DATA
        );
        return cachedData?.raceSchedule || null;
      }

      // Fetch fresh data from Firebase
      console.log('📡 Fetching fresh race schedule data from Firebase...');
      const data = await fetchFromFirebase('widgets');
      const raceSchedule = data?.raceSchedule || null;

      // Save to memory storage
      await saveToMemoryStorage(STORAGE_KEYS.WIDGETS_VERSION, remoteVersion);
      await saveToMemoryStorage(STORAGE_KEYS.WIDGETS_DATA, data);

      console.log(`✅ Fetched race schedule from Firebase`);
      return raceSchedule;
    } catch (error) {
      console.error('Failed to fetch race schedule from Firebase:', error);

      // Fallback to local storage if available
      const cachedData = await getFromMemoryStorage(STORAGE_KEYS.WIDGETS_DATA);
      if (cachedData?.raceSchedule) {
        console.log('📱 Using cached race schedule data as fallback');
        return cachedData.raceSchedule;
      }

      throw error;
    }
  };

// Fetch news with version checking
// Fetch widgets drivers with version checking
export const fetchWidgetsDriversFromFirebase = async (): Promise<
  DriverStanding[]
> => {
  try {
    console.log('🔥 Fetching widgets drivers from Firebase...');

    // Initialize memory storage if empty
    await initializeMemoryStorage();

    // Get version from Firebase
    const remoteVersion = await fetchVersionFromFirebase('widgetsVersion');

    if (!remoteVersion) {
      throw new Error('No version information found in Firebase');
    }

    // Check local version
    const localVersion = await getFromMemoryStorage(
      STORAGE_KEYS.WIDGETS_VERSION
    );

    if (isDataUpToDate(localVersion, remoteVersion)) {
      console.log(
        '✅ Local widgets drivers data is up to date, using cached data'
      );
      const cachedData = await getFromMemoryStorage(STORAGE_KEYS.WIDGETS_DATA);
      return cachedData?.drivers || [];
    }

    // Fetch fresh data from Firebase
    console.log('📡 Fetching fresh widgets drivers data from Firebase...');
    const data = await fetchFromFirebase('widgets');
    const drivers = data?.drivers || [];

    // Save to memory storage
    await saveToMemoryStorage(STORAGE_KEYS.WIDGETS_VERSION, remoteVersion);
    await saveToMemoryStorage(STORAGE_KEYS.WIDGETS_DATA, data);

    console.log(`✅ Fetched ${drivers.length} drivers from Firebase`);
    return drivers;
  } catch (error) {
    console.error('Failed to fetch widgets drivers from Firebase:', error);

    // Fallback to local storage if available
    const cachedData = await getFromMemoryStorage(STORAGE_KEYS.WIDGETS_DATA);
    if (cachedData?.drivers) {
      console.log('📱 Using cached widgets drivers data as fallback');
      return cachedData.drivers;
    }

    throw error;
  }
};

// Fetch widgets teams with version checking
export const fetchWidgetsTeamsFromFirebase = async (): Promise<
  ConstructorStanding[]
> => {
  try {
    console.log('🔥 Fetching widgets teams from Firebase...');

    // Initialize memory storage if empty
    await initializeMemoryStorage();

    // Get version from Firebase
    const remoteVersion = await fetchVersionFromFirebase('widgetsVersion');

    if (!remoteVersion) {
      throw new Error('No version information found in Firebase');
    }

    // Check local version
    const localVersion = await getFromMemoryStorage(
      STORAGE_KEYS.WIDGETS_VERSION
    );

    if (isDataUpToDate(localVersion, remoteVersion)) {
      console.log(
        '✅ Local widgets teams data is up to date, using cached data'
      );
      const cachedData = await getFromMemoryStorage(STORAGE_KEYS.WIDGETS_DATA);
      return cachedData?.teams || [];
    }

    // Fetch fresh data from Firebase
    console.log('📡 Fetching fresh widgets teams data from Firebase...');
    const data = await fetchFromFirebase('widgets');
    const teams = data?.teams || [];

    // Save to memory storage
    await saveToMemoryStorage(STORAGE_KEYS.WIDGETS_VERSION, remoteVersion);
    await saveToMemoryStorage(STORAGE_KEYS.WIDGETS_DATA, data);

    console.log(`✅ Fetched ${teams.length} teams from Firebase`);
    return teams;
  } catch (error) {
    console.error('Failed to fetch widgets teams from Firebase:', error);

    // Fallback to local storage if available
    const cachedData = await getFromMemoryStorage(STORAGE_KEYS.WIDGETS_DATA);
    if (cachedData?.teams) {
      console.log('📱 Using cached widgets teams data as fallback');
      return cachedData.teams;
    }

    throw error;
  }
};

// Utility function to clear all cached data
export const clearCache = async () => {
  try {
    // Clear memory storage
    delete memoryStorage[STORAGE_KEYS.STANDINGS_VERSION];
    delete memoryStorage[STORAGE_KEYS.QUOTES_VERSION];
    delete memoryStorage[STORAGE_KEYS.WIDGETS_VERSION];
    delete memoryStorage[STORAGE_KEYS.STANDINGS_DATA];
    delete memoryStorage[STORAGE_KEYS.QUOTES_DATA];
    delete memoryStorage[STORAGE_KEYS.WIDGETS_DATA];
    console.log('✅ All cached data cleared from memory storage');
  } catch (error) {
    console.error('Failed to clear cache:', error);
  }
};

// Utility function to get current cached versions
export const getCachedVersions = async () => {
  try {
    const standingsVersion = await getFromMemoryStorage(
      STORAGE_KEYS.STANDINGS_VERSION
    );
    const quotesVersion = await getFromMemoryStorage(
      STORAGE_KEYS.QUOTES_VERSION
    );
    const newsVersion = await getFromMemoryStorage(STORAGE_KEYS.NEWS_VERSION);
    const widgetsVersion = await getFromMemoryStorage(
      STORAGE_KEYS.WIDGETS_VERSION
    );

    return {
      standingsVersion,
      quotesVersion,
      newsVersion,
      widgetsVersion,
    };
  } catch (error) {
    console.error('Failed to get cached versions:', error);
    return {
      standingsVersion: null,
      quotesVersion: null,
      newsVersion: null,
      widgetsVersion: null,
    };
  }
};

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

// Export the initialization function
export { initializeMemoryStorage };
