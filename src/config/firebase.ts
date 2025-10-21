/**
 * Firebase Configuration
 * Real-time Database configuration for F1 data
 */

import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyCqxmDiLQeh9UJSX2c7E9OmpLz_9uOGFS8',
  authDomain: 'widgis.firebaseapp.com',
  databaseURL: __DEV__
    ? 'https://widgis-test.europe-west1.firebasedatabase.app/' // Test database for development
    : 'https://widgis-default-rtdb.europe-west1.firebasedatabase.app/', // Production database
  projectId: 'widgis',
  storageBucket: 'widgis.firebasestorage.app',
  messagingSenderId: '924390121565',
  appId: '1:924390121565:android:173522519dd732e36eadb4',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Log which database is being used in development
if (__DEV__) {
  console.log(
    '🔧 Development mode: Using test database at',
    firebaseConfig.databaseURL
  );
}

// Initialize Realtime Database and get a reference to the service
export const database = getDatabase(app);

// Initialize Storage and get a reference to the service
export const storage = getStorage(app);

export default app;
