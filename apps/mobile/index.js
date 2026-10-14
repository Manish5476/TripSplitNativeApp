/**
 * @format
 */

if (typeof global.setImmediate === 'undefined') {
  global.setImmediate = (fn, ...args) => setTimeout(fn, 0, ...args);
  global.clearImmediate = id => clearTimeout(id);
}

if (typeof global.window === 'undefined') {
  global.window = global;
}
if (typeof global.window.addEventListener === 'undefined') {
  global.window.addEventListener = () => {};
}
if (typeof global.window.removeEventListener === 'undefined') {
  global.window.removeEventListener = () => {};
}

import { AppRegistry, LogBox } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import App from './App.tsx';
import { name as appName } from './app.json';

try {
  LogBox.ignoreAllLogs(true);
} catch {}

// Register background handler for FCM push notifications
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('FCM message handled in background:', remoteMessage.messageId);
});

console.log('>>> [BOOT] Raw App import:', App, 'keys:', Object.keys(App || {}));
const Root =
  typeof App === 'function'
    ? App
    : App?.default && typeof App.default === 'function'
      ? App.default
      : App?.App && typeof App.App === 'function'
        ? App.App
        : App;
AppRegistry.registerComponent(appName, () => {
  console.log(
    '>>> [BOOT] AppRegistry providing Root component, typeof:',
    typeof Root,
    'isFunction:',
    typeof Root === 'function',
  );
  return Root;
});
