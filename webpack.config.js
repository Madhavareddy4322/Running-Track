const path = require('path');
const createExpoWebpackConfigAsync = require('@expo/webpack-config');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);

  config.resolve = config.resolve || {};
  config.resolve.alias = Object.assign({}, config.resolve.alias || {}, {
    // Use local web stub for react-native-maps to avoid importing native-only modules on web
    'react-native-maps': path.resolve(__dirname, 'web-mocks', 'react-native-maps.js'),
  });

  return config;
};
