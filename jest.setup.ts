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
