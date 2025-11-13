const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const defaultConfig = getDefaultConfig(__dirname);

const config = {
  resolver: {
    assetExts: [...defaultConfig.resolver.assetExts, 'webp', 'mp3', 'wav'],
  },
  transformer: {
    // Prevent conversion of webp to png during bundling
    assetPlugins: defaultConfig.transformer?.assetPlugins || [],
  },
};

module.exports = mergeConfig(defaultConfig, config);
