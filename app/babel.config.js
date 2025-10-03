module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // MUST BE THE LAST PLUGIN IN THE ARRAY
    'react-native-reanimated/plugin', 
  ],
};