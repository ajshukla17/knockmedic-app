const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

config.resolver.sourceExts = Array.from(
  new Set([...(config.resolver.sourceExts || []), "mjs", "cjs"])
);

module.exports = withNativeWind(config, {
  input: "./global.css",
});