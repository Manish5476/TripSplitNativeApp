const path = require('node:path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const workspaceRoot = path.resolve(__dirname, '../..');

const extraNodeModules = {
  '@react-native-async-storage/async-storage': path.resolve(
    __dirname,
    'src/shims/async-storage',
  ),
  'expo-router': path.resolve(__dirname, 'src/shims/expo-router.ts'),
  'expo-linear-gradient': path.resolve(
    __dirname,
    'src/shims/expo-linear-gradient.tsx',
  ),
  'expo-blur': path.resolve(__dirname, 'src/shims/expo-blur.tsx'),
  'expo-sharing': path.resolve(__dirname, 'src/shims/expo-sharing.ts'),
  'expo-video': path.resolve(__dirname, 'src/shims/expo-video.tsx'),
  'expo-clipboard': path.resolve(__dirname, 'src/shims/expo-clipboard.ts'),
  'expo-status-bar': path.resolve(__dirname, 'src/shims/expo-status-bar.tsx'),
  'expo-location': path.resolve(__dirname, 'src/shims/expo-location.ts'),
  'expo-file-system': path.resolve(__dirname, 'src/shims/expo-file-system.ts'),
  'expo-file-system/legacy': path.resolve(
    __dirname,
    'src/shims/expo-file-system.ts',
  ),
  'expo-image-picker': path.resolve(
    __dirname,
    'src/shims/expo-image-picker.ts',
  ),
  'expo-print': path.resolve(__dirname, 'src/shims/expo-print.ts'),
  'expo-sqlite': path.resolve(__dirname, 'src/shims/expo-sqlite.ts'),
  '@expo-google-fonts': path.resolve(__dirname, 'src/shims/expo-fonts.ts'),
  '@tripsplit/design-system': path.resolve(
    workspaceRoot,
    'packages/design-system/src/index.tsx',
  ),
};

const extensions = [
  '.android.js',
  '.native.js',
  '.js',
  '.android.tsx',
  '.native.tsx',
  '.tsx',
  '.android.ts',
  '.native.ts',
  '.ts',
  '.json',
];

const config = {
  watchFolders: [
    path.resolve(workspaceRoot, 'packages/design-system'),
    path.resolve(workspaceRoot, 'packages/domain'),
    path.resolve(workspaceRoot, 'packages/platform'),
  ],
  resolver: {
    resolveRequest: (context, moduleName, platform) => {
      // 1. Explicit shims
      if (extraNodeModules[moduleName]) {
        return {
          filePath: extraNodeModules[moduleName],
          type: 'sourceFile',
        };
      }

      // 2. Standard Metro resolution
      try {
        return context.resolveRequest(context, moduleName, platform);
      } catch (err) {
        // 3. Fallback to Node module resolution for pnpm store symlinks
        try {
          const originDir = context.originModulePath
            ? path.dirname(context.originModulePath)
            : __dirname;
          const lookupPaths = [originDir, __dirname, workspaceRoot];

          let resolvedPath;
          for (const ext of extensions) {
            try {
              resolvedPath = require.resolve(`${moduleName}${ext}`, {
                paths: lookupPaths,
              });
              break;
            } catch {}
          }
          if (!resolvedPath) {
            resolvedPath = require.resolve(moduleName, { paths: lookupPaths });
          }

          return {
            filePath: resolvedPath,
            type: 'sourceFile',
          };
        } catch {
          throw err;
        }
      }
    },
    blockList: [
      /[/\\](android|ios|build|\.cxx|\.git|\.gradle|\.idea|docs)($|[/\\])/i,
    ],
    disableHierarchicalLookup: false,
    extraNodeModules,
    nodeModulesPaths: [
      path.resolve(__dirname, 'node_modules'),
      path.resolve(workspaceRoot, 'node_modules'),
      path.resolve(workspaceRoot, 'node_modules/.pnpm/node_modules'),
    ],
    sourceExts: ['tsx', 'ts', 'jsx', 'js', 'json'],
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
