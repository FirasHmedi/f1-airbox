module.exports = {
  presets: ['module:@react-native/babel-preset'],
  env: {
    // Build release : pas de console.log/info/debug (269 appels, coût et fuites
    // dans logcat). console.warn et console.error restent.
    production: {
      plugins: [['transform-remove-console', { exclude: ['error', 'warn'] }]],
    },
  },
};
