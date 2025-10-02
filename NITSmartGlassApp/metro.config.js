const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 */
const config = {
  resolver: {
    alias: {
      '@': './src',
      '@components': './src/components',
      '@services': './src/services',
      '@utils': './src/utils',
      '@types': './src/types',
      '@assets': './assets',
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);