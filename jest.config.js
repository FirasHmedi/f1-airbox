module.exports = {
  preset: 'react-native',
  setupFilesAfterEnv: [
    '@testing-library/jest-native/extend-expect',
    '<rootDir>/jest.setup.ts',
  ],
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-vector-icons|@react-native-firebase|react-native-iap)/)',
  ],
  moduleNameMapper: {
    '^firebase/(.*)$': '<rootDir>/__mocks__/firebase.js',
    '^@firebase/(.*)$': '<rootDir>/__mocks__/firebase.js',
    '^@react-native-firebase/app$': '<rootDir>/__mocks__/firebase.js',
    '^@react-native-firebase/analytics$': '<rootDir>/__mocks__/firebase.js',
    '^@react-native-firebase/crashlytics$':
      '<rootDir>/__mocks__/@react-native-firebase/crashlytics.js',
    '^@react-native-firebase/messaging$': '<rootDir>/__mocks__/firebase.js',
    '^react-native-iap$': '<rootDir>/__mocks__/react-native-iap.js',
    '^@react-native-async-storage/async-storage$':
      '<rootDir>/__mocks__/async-storage.js',
  },
};
