/**
 * Firebase Configuration
 * Real-time Database configuration for F1 data
 */

import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

// Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyCqxmDiLQeh9UJSX2c7E9OmpLz_9uOGFS8',
  authDomain: 'widgis.firebaseapp.com',
  databaseURL: 'https://widgis-default-rtdb.europe-west1.firebasedatabase.app/',
  projectId: 'widgis',
  storageBucket: 'widgis.firebasestorage.app',
  messagingSenderId: '924390121565',
  appId: '1:924390121565:android:173522519dd732e36eadb4',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database and get a reference to the service
export const database = getDatabase(app);

export default app;
