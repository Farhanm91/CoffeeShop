const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
// Avoid importing internal metro-config internals (some installs restrict package exports).
// Use plain RegExp blockList to ignore generated Android build folders.

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
	resolver: {
		blockList: [
			/android\/app\/\.cxx\/.*$/,
			/android\/app\/build\/.*$/,
			/android\/\.gradle\/.*$/,
			/android\/build\/.*$/,
		],
	},
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
