module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    '@babel/plugin-transform-export-namespace-from',
    [
      'module-resolver',
      {
        alias: {
          '@': './src',
          'expo-router': './src/shims/expo-router',
          'expo-linear-gradient': './src/shims/expo-linear-gradient',
          'expo-blur': './src/shims/expo-blur',
          'expo-sharing': './src/shims/expo-sharing',
          'expo-video': './src/shims/expo-video',
          'expo-clipboard': './src/shims/expo-clipboard',
          'expo-status-bar': './src/shims/expo-status-bar',
          'expo-location': './src/shims/expo-location',
          'expo-file-system': './src/shims/expo-file-system',
          'expo-file-system/legacy': './src/shims/expo-file-system',
          'expo-image-picker': './src/shims/expo-image-picker',
          'expo-print': './src/shims/expo-print',
          'expo-sqlite': './src/shims/expo-sqlite',
          '@expo-google-fonts': './src/shims/expo-fonts',
          '@react-native-async-storage/async-storage':
            './src/shims/async-storage',
          '@tripsplit/design-system':
            '../../packages/design-system/src/index.tsx',
        },
        root: ['./'],
      },
    ],
    './scripts/babel-themed-text.js',
    'react-native-worklets/plugin',
  ],
};
