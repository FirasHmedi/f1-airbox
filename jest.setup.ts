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
jest.mock('@react-native-vector-icons/material-icons', () => ({
  MaterialIcons: 'MaterialIcons',
}));

// Mock react-native-device-info
jest.mock('react-native-device-info', () => ({
  getUniqueId: jest.fn(() => Promise.resolve('test-device-id')),
  getDeviceId: jest.fn(() => Promise.resolve('test-device-id')),
  getModel: jest.fn(() => Promise.resolve('Test Device')),
  getSystemName: jest.fn(() => Promise.resolve('Test OS')),
  getSystemVersion: jest.fn(() => Promise.resolve('1.0.0')),
  getVersion: jest.fn(() => Promise.resolve('1.0.0')),
  getBuildNumber: jest.fn(() => Promise.resolve('1')),
  getBundleId: jest.fn(() => Promise.resolve('com.test.app')),
  isEmulator: jest.fn(() => Promise.resolve(false)),
  hasNotch: jest.fn(() => Promise.resolve(false)),
  getDeviceType: jest.fn(() => Promise.resolve('Handset')),
  getUsedMemory: jest.fn(() => Promise.resolve(100)),
  getTotalMemory: jest.fn(() => Promise.resolve(1000)),
  getBatteryLevel: jest.fn(() => Promise.resolve(0.5)),
  isBatteryCharging: jest.fn(() => Promise.resolve(false)),
  getCarrier: jest.fn(() => Promise.resolve('Test Carrier')),
  getTimezone: jest.fn(() => Promise.resolve('UTC')),
  getDeviceToken: jest.fn(() => Promise.resolve('test-token')),
  getInstallReferrer: jest.fn(() => Promise.resolve('test-referrer')),
  getInstallerPackageName: jest.fn(() => Promise.resolve('com.test.installer')),
  getFirstInstallTime: jest.fn(() => Promise.resolve(1234567890)),
  getLastUpdateTime: jest.fn(() => Promise.resolve(1234567890)),
  getSerialNumber: jest.fn(() => Promise.resolve('test-serial')),
  getAndroidId: jest.fn(() => Promise.resolve('test-android-id')),
  getIpAddress: jest.fn(() => Promise.resolve('192.168.1.1')),
  getMacAddress: jest.fn(() => Promise.resolve('00:00:00:00:00:00')),
  getPhoneNumber: jest.fn(() => Promise.resolve('+1234567890')),
  getApiLevel: jest.fn(() => Promise.resolve(30)),
  getBootloader: jest.fn(() => Promise.resolve('test-bootloader')),
  getDevice: jest.fn(() => Promise.resolve('test-device')),
  getDisplay: jest.fn(() => Promise.resolve('test-display')),
  getFingerprint: jest.fn(() => Promise.resolve('test-fingerprint')),
  getHardware: jest.fn(() => Promise.resolve('test-hardware')),
  getHost: jest.fn(() => Promise.resolve('test-host')),
  getProduct: jest.fn(() => Promise.resolve('test-product')),
  getTags: jest.fn(() => Promise.resolve('test-tags')),
  getType: jest.fn(() => Promise.resolve('test-type')),
  getBaseOs: jest.fn(() => Promise.resolve('test-base-os')),
  getPreviewSdkInt: jest.fn(() => Promise.resolve(0)),
  getSecurityPatch: jest.fn(() => Promise.resolve('2023-01-01')),
  getCodename: jest.fn(() => Promise.resolve('test-codename')),
  getIncremental: jest.fn(() => Promise.resolve('test-incremental')),
  getSupported32BitAbis: jest.fn(() => Promise.resolve(['arm64-v8a'])),
  getSupported64BitAbis: jest.fn(() => Promise.resolve(['arm64-v8a'])),
  getSupportedAbis: jest.fn(() => Promise.resolve(['arm64-v8a'])),
  hasSystemFeature: jest.fn(() => Promise.resolve(true)),
  getSystemAvailableFeatures: jest.fn(() => Promise.resolve(['test-feature'])),
  isLocationEnabled: jest.fn(() => Promise.resolve(true)),
  isAirplaneMode: jest.fn(() => Promise.resolve(false)),
  isCameraPresent: jest.fn(() => Promise.resolve(true)),
  isPinOrFingerprintSet: jest.fn(() => Promise.resolve(true)),
  isTablet: jest.fn(() => Promise.resolve(false)),
  supportedPlatforms: ['ios', 'android'],
  getManufacturer: jest.fn(() => Promise.resolve('Test Manufacturer')),
  getBrand: jest.fn(() => Promise.resolve('Test Brand')),
  getDeviceName: jest.fn(() => Promise.resolve('Test Device Name')),
  getDeviceIdSync: jest.fn(() => 'test-device-id-sync'),
  getUniqueIdSync: jest.fn(() => 'test-unique-id-sync'),
  getAndroidIdSync: jest.fn(() => 'test-android-id-sync'),
  getMacAddressSync: jest.fn(() => '00:00:00:00:00:00'),
  getIpAddressSync: jest.fn(() => '192.168.1.1'),
  getSerialNumberSync: jest.fn(() => 'test-serial-sync'),
  getModelSync: jest.fn(() => 'Test Device Sync'),
  getSystemNameSync: jest.fn(() => 'Test OS Sync'),
  getSystemVersionSync: jest.fn(() => '1.0.0'),
  getVersionSync: jest.fn(() => '1.0.0'),
  getBuildNumberSync: jest.fn(() => '1'),
  getBundleIdSync: jest.fn(() => 'com.test.app'),
  getCarrierSync: jest.fn(() => 'Test Carrier'),
  getTimezoneSync: jest.fn(() => 'UTC'),
  getDeviceTokenSync: jest.fn(() => 'test-token'),
  getInstallReferrerSync: jest.fn(() => 'test-referrer'),
  getInstallerPackageNameSync: jest.fn(() => 'com.test.installer'),
  getFirstInstallTimeSync: jest.fn(() => 1234567890),
  getLastUpdateTimeSync: jest.fn(() => 1234567890),
  getApiLevelSync: jest.fn(() => 30),
  getBootloaderSync: jest.fn(() => 'test-bootloader'),
  getDeviceSync: jest.fn(() => 'test-device'),
  getDisplaySync: jest.fn(() => 'test-display'),
  getFingerprintSync: jest.fn(() => 'test-fingerprint'),
  getHardwareSync: jest.fn(() => 'test-hardware'),
  getHostSync: jest.fn(() => 'test-host'),
  getProductSync: jest.fn(() => 'test-product'),
  getTagsSync: jest.fn(() => 'test-tags'),
  getTypeSync: jest.fn(() => 'test-type'),
  getBaseOsSync: jest.fn(() => 'test-base-os'),
  getPreviewSdkIntSync: jest.fn(() => 0),
  getSecurityPatchSync: jest.fn(() => '2023-01-01'),
  getCodenameSync: jest.fn(() => 'test-codename'),
  getIncrementalSync: jest.fn(() => 'test-incremental'),
  getSupported32BitAbisSync: jest.fn(() => ['arm64-v8a']),
  getSupported64BitAbisSync: jest.fn(() => ['arm64-v8a']),
  getSupportedAbisSync: jest.fn(() => ['arm64-v8a']),
  hasSystemFeatureSync: jest.fn(() => true),
  getSystemAvailableFeaturesSync: jest.fn(() => ['test-feature']),
  isLocationEnabledSync: jest.fn(() => true),
  isAirplaneModeSync: jest.fn(() => false),
  isBatteryChargingSync: jest.fn(() => false),
  isCameraPresentSync: jest.fn(() => true),
  isEmulatorSync: jest.fn(() => false),
  isPinOrFingerprintSetSync: jest.fn(() => true),
  isTabletSync: jest.fn(() => false),
  getManufacturerSync: jest.fn(() => 'Test Manufacturer'),
  getBrandSync: jest.fn(() => 'Test Brand'),
  getDeviceNameSync: jest.fn(() => 'Test Device Name'),
  getBatteryLevelSync: jest.fn(() => 0.5),
  getUsedMemorySync: jest.fn(() => 100),
  getTotalMemorySync: jest.fn(() => 1000),
  hasNotchSync: jest.fn(() => false),
  getDeviceTypeSync: jest.fn(() => 'Handset'),
}));

// Mock Google Mobile Ads
jest.mock('react-native-google-mobile-ads', () => ({
  BannerAdSize: {
    BANNER: 'BANNER',
    LARGE_BANNER: 'LARGE_BANNER',
    MEDIUM_RECTANGLE: 'MEDIUM_RECTANGLE',
    FULL_BANNER: 'FULL_BANNER',
    LEADERBOARD: 'LEADERBOARD',
    ADAPTIVE_BANNER: 'ADAPTIVE_BANNER',
  },
  AdEventType: {
    LOADED: 'loaded',
    ERROR: 'error',
    OPENED: 'opened',
    CLOSED: 'closed',
  },
  InterstitialAd: {
    createForAdRequest: jest.fn(() => ({
      addAdEventListener: jest.fn(),
      load: jest.fn(),
      show: jest.fn(),
    })),
  },
  RewardedAd: {
    createForAdRequest: jest.fn(() => ({
      addAdEventListener: jest.fn(),
      load: jest.fn(),
      show: jest.fn(),
    })),
  },
  RewardedAdEventType: {
    LOADED: 'loaded',
    EARNED_REWARD: 'earned_reward',
  },
  MobileAds: {
    initialize: jest.fn(),
  },
}));
