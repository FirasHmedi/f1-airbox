// Mock Firebase modules for Jest testing
export const child = jest.fn();
export const get = jest.fn();
export const ref = jest.fn();
export const onValue = jest.fn();
export const off = jest.fn();
export const push = jest.fn();
export const set = jest.fn();
export const update = jest.fn();
export const remove = jest.fn();

// Mock Firebase database
export const database = {
  ref: jest.fn(),
  child: jest.fn(),
  get: jest.fn(),
  onValue: jest.fn(),
  off: jest.fn(),
  push: jest.fn(),
  set: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

// Mock Firebase app
export const initializeApp = jest.fn();
export const getApp = jest.fn();
export const getApps = jest.fn();
export const getDatabase = jest.fn(() => database);

// Mock Firebase auth
export const getAuth = jest.fn();
export const signInWithEmailAndPassword = jest.fn();
export const createUserWithEmailAndPassword = jest.fn();
export const signOut = jest.fn();
export const onAuthStateChanged = jest.fn();

// Mock Firebase firestore
export const getFirestore = jest.fn();
export const collection = jest.fn();
export const doc = jest.fn();
export const getDoc = jest.fn();
export const getDocs = jest.fn();
export const addDoc = jest.fn();
export const updateDoc = jest.fn();
export const deleteDoc = jest.fn();
export const onSnapshot = jest.fn();

// Mock React Native Firebase Crashlytics
const crashlyticsMock = jest.fn(() => ({
  setUserId: jest.fn(),
  setAttribute: jest.fn(),
  log: jest.fn(),
  recordError: jest.fn(),
}));

export const crashlytics = crashlyticsMock;

// Mock React Native Firebase Messaging
export const messaging = jest.fn(() => ({
  requestPermission: jest.fn(() => Promise.resolve(1)), // AUTHORIZED
  getToken: jest.fn(() => Promise.resolve('mock-fcm-token')),
  subscribeToTopic: jest.fn(() => Promise.resolve()),
  unsubscribeFromTopic: jest.fn(() => Promise.resolve()),
  setBackgroundMessageHandler: jest.fn(),
  onMessage: jest.fn(),
  onNotificationOpenedApp: jest.fn(),
  getInitialNotification: jest.fn(() => Promise.resolve(null)),
  AuthorizationStatus: {
    AUTHORIZED: 1,
    DENIED: 0,
    NOT_DETERMINED: -1,
    PROVISIONAL: 2,
  },
}));

// Mock React Native Firebase Analytics
export const analytics = jest.fn(() => ({
  logEvent: jest.fn(() => Promise.resolve()),
  logScreenView: jest.fn(() => Promise.resolve()),
  setUserId: jest.fn(() => Promise.resolve()),
  setUserProperties: jest.fn(() => Promise.resolve()),
  setAnalyticsCollectionEnabled: jest.fn(() => Promise.resolve()),
  resetAnalyticsData: jest.fn(() => Promise.resolve()),
}));

// Default export for Firebase
export default {
  database,
  initializeApp,
  getApp,
  getApps,
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  crashlytics: crashlyticsMock,
  messaging,
  analytics,
};
