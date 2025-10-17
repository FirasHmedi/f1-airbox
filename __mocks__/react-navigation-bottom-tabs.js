// Mock for @react-navigation/bottom-tabs
module.exports = {
  createBottomTabNavigator: () => ({
    Navigator: ({ children }) => children,
    Screen: ({ children }) => children,
  }),
};
