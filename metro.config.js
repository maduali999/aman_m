const { getDefaultConfig } = require("expo/metro-config");
const config = getDefaultConfig(__dirname);

config.resolver.extraNodeModules = {
  "@noble/curves": require.resolve("@noble/curves"),
  "@noble/hashes": require.resolve("@noble/hashes"),
};

module.exports = config;
