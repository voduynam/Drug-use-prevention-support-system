module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'], // nếu dùng Expo
    plugins: [
      ['module:react-native-dotenv', {
        moduleName: '@env',
        path: '.env',
      }]
    ]
  };
};
