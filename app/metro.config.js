const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Speed up Metro by reducing file watching scope
config.watchFolders = [__dirname];
config.resolver.blockList = [
  /node_modules\/.*\/node_modules/,
];

module.exports = config;
