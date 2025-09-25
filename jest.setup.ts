// Silence RN warnings that are noisy in tests
jest.spyOn(globalThis.console, 'warn').mockImplementation(() => {});
jest.spyOn(globalThis.console, 'error').mockImplementation(() => {});

// Mock safe area context to simplify rendering
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  return {
    SafeAreaProvider: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

// Mock React Navigation to avoid ESM parsing in tests
jest.mock('@react-navigation/native', () => {
  const React = require('react');
  return {
    NavigationContainer: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
  };
});

jest.mock('@react-navigation/bottom-tabs', () => {
  const React = require('react');
  return {
    createBottomTabNavigator: () => ({
      Navigator: ({ children }: { children?: React.ReactNode }) =>
        React.createElement(React.Fragment, null, children),
      Screen: ({ children }: { children?: React.ReactNode }) =>
        React.createElement(React.Fragment, null, children),
    }),
  };
});

// Mock vector icons (native module)
jest.mock('react-native-vector-icons/Ionicons', () => 'Icon');
