// Mock for @react-navigation/native
module.exports = {
  NavigationContainer: ({ children }) => children,
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
    dispatch: jest.fn(),
  }),
  useRoute: () => ({
    key: 'test',
    name: 'test',
    params: {},
  }),
  useFocusEffect: jest.fn(),
  useIsFocused: () => true,
  createNavigationContainerRef: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
    dispatch: jest.fn(),
    isReady: () => true,
  }),
};
