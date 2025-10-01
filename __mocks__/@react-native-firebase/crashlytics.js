// Mock React Native Firebase Crashlytics for Jest testing
const crashlyticsMock = jest.fn(() => ({
  setUserId: jest.fn(),
  setAttribute: jest.fn(),
  log: jest.fn(),
  recordError: jest.fn(),
}));

export default crashlyticsMock;
