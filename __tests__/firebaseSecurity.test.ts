const mockSignIn = jest.fn(() => Promise.resolve());
const mockAuth: { currentUser: unknown; authStateReady: () => Promise<void> } =
  { currentUser: null, authStateReady: () => Promise.resolve() };
const mockNativeInit = jest.fn(() => Promise.resolve({}));
const mockWebInit = jest.fn();

jest.mock('../src/config/firebase', () => ({ __esModule: true, default: {} }));
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {},
}));
jest.mock('@react-native-firebase/app', () => ({ getApp: () => ({}) }));
jest.mock('@react-native-firebase/app-check', () => ({
  ReactNativeFirebaseAppCheckProvider: class {
    configure() {}
  },
  initializeAppCheck: () => mockNativeInit(),
  getToken: () => Promise.resolve({ token: 't' }),
}));
jest.mock('firebase/app-check', () => ({
  CustomProvider: class {},
  initializeAppCheck: (...args: unknown[]) => mockWebInit(...args),
}));
jest.mock('firebase/auth', () => ({
  getReactNativePersistence: () => ({}),
  initializeAuth: () => mockAuth,
  signInAnonymously: () => mockSignIn(),
}));

const flush = async () => {
  for (let i = 0; i < 5; i++) {
    await new Promise<void>(resolve => setTimeout(() => resolve(), 0));
  }
};

describe('initFirebaseSecurity', () => {
  beforeEach(() => {
    jest.resetModules();
    mockSignIn.mockClear();
    mockNativeInit.mockClear();
    mockWebInit.mockClear();
    mockAuth.currentUser = null;
  });

  it('signs in anonymously and starts App Check only once', async () => {
    const { initFirebaseSecurity } = require('../src/config/firebaseSecurity');
    initFirebaseSecurity();
    initFirebaseSecurity();
    await flush();
    expect(mockSignIn).toHaveBeenCalledTimes(1);
    expect(mockNativeInit).toHaveBeenCalledTimes(1);
    expect(mockWebInit).toHaveBeenCalledTimes(1);
  });

  it('keeps an existing anonymous session', async () => {
    mockAuth.currentUser = { uid: 'abc' };
    const { initFirebaseSecurity } = require('../src/config/firebaseSecurity');
    initFirebaseSecurity();
    await flush();
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('does not throw when App Check or sign-in fail', async () => {
    mockNativeInit.mockImplementationOnce(() => Promise.reject(new Error('x')));
    mockSignIn.mockImplementationOnce(() => Promise.reject(new Error('y')));
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { initFirebaseSecurity } = require('../src/config/firebaseSecurity');
    expect(() => initFirebaseSecurity()).not.toThrow();
    await flush();
    expect(mockWebInit).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
