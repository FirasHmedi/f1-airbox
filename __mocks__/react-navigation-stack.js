// Mock for @react-navigation/stack
module.exports = {
  createStackNavigator: () => ({
    Navigator: ({ children }) => children,
    Screen: ({ children }) => children,
  }),
  CardStyleInterpolators: {
    forHorizontalIOS: jest.fn(),
    forVerticalIOS: jest.fn(),
    forModalPresentationIOS: jest.fn(),
    forFadeFromBottomAndroid: jest.fn(),
    forRevealFromBottomAndroid: jest.fn(),
  },
  TransitionPresets: {
    SlideFromRightIOS: {},
    ModalSlideFromBottomIOS: {},
    ModalPresentationIOS: {},
    FadeFromBottomAndroid: {},
    RevealFromBottomAndroid: {},
    ScaleFromCenterAndroid: {},
    DefaultTransition: {},
  },
  HeaderStyleInterpolators: {
    forUIKit: jest.fn(),
    forFade: jest.fn(),
    forStatic: jest.fn(),
  },
};
