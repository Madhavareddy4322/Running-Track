const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');
const defaultResolver = require('metro-resolver');

const config = getDefaultConfig(__dirname);

module.exports = {
  ...config,
  resolver: {
    ...config.resolver,
    resolveRequest: (context, moduleName, platform) => {
      // When bundling for web, replace react-native-maps with a lightweight web stub
      if (platform === 'web' && moduleName === 'react-native-maps') {
        return {
          type: 'sourceFile',
          filePath: path.resolve(__dirname, 'web-mocks', 'react-native-maps', 'index.js'),
        };
      }

      // Fallback to default resolver for other modules/platforms
      return defaultResolver.resolve(context, moduleName, platform);
    },
  },
};
