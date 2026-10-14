import { Platform } from 'react-native';
import {
  APP_NAME,
  APP_SHORT_NAME,
  APP_TAGLINE,
  APP_DESCRIPTION,
  COMPANY_NAME,
  SUPPORT_EMAIL,
  SITE_URL,
} from './branding';

function resolveApiUrl(): string {
  // 1. If running in a web browser:
  if (typeof window !== 'undefined' && window.location) {
    const hostname = window.location.hostname;
    const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1';

    // If on public web domain (www.wakeru.net, vercel.app, etc.):
    if (!isLocalHost) {
      const envApi = process.env.EXPO_PUBLIC_API_URL;
      // Never allow insecure HTTP or private LAN IP on public HTTPS web
      if (
        envApi &&
        envApi.startsWith('https://') &&
        !envApi.includes('10.') &&
        !envApi.includes('192.168.') &&
        !envApi.includes('localhost')
      ) {
        return envApi;
      }
      return 'https://wakeru.onrender.com/api/v1';
    }
  }

  // 2. In production environment (native builds or production export):
  const isProd =
    (process.env.EXPO_PUBLIC_ENVIRONMENT || 'development') === 'production';
  if (isProd) {
    const prodApi = process.env.EXPO_PUBLIC_API_URL;
    if (
      prodApi &&
      !prodApi.includes('10.') &&
      !prodApi.includes('192.168.') &&
      !prodApi.includes('localhost')
    ) {
      return prodApi;
    }
    return 'https://wakeru.onrender.com/api/v1';
  }

  // 3. In local development:
  if (__DEV__) {
    const devApi =
      process.env.EXPO_PUBLIC_API_URL || process.env.EXPO_PUBLIC_API_URL_DEV;
    return devApi && !devApi.includes('onrender')
      ? devApi
      : 'http://localhost:8000/api/v1';
  }

  return (
    process.env.EXPO_PUBLIC_API_URL ||
    process.env.EXPO_PUBLIC_API_URL_DEV ||
    'https://wakeru.onrender.com/api/v1'
  );
}

export const config = {
  // App Branding & Identity (driven by .env)
  APP_NAME,
  APP_SHORT_NAME,
  APP_TAGLINE,
  APP_DESCRIPTION,
  COMPANY_NAME,
  SUPPORT_EMAIL,
  APP_VERSION: '1.0.0',
  ENVIRONMENT: process.env.EXPO_PUBLIC_ENVIRONMENT || 'development',
  IS_DEV:
    (process.env.EXPO_PUBLIC_ENVIRONMENT || 'development') === 'development',
  SITE_URL,

  // API
  API_URL: resolveApiUrl(),
  API_TIMEOUT: parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '45000', 10),

  // Firebase
  FIREBASE: {
    apiKey:
      process.env.EXPO_PUBLIC_FIREBASE_API_KEY ||
      'AIzaSyBlzEYaMWVGTudnfOgJ37JFD2ENPGl8OSo',
    authDomain:
      process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ||
      'wareku-9e073.firebaseapp.com',
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'wareku-9e073',
    storageBucket:
      process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ||
      'wareku-9e073.firebasestorage.app',
    messagingSenderId:
      process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '160556151707',
    appId:
      Platform.OS === 'android'
        ? process.env.EXPO_PUBLIC_FIREBASE_ANDROID_APP_ID ||
          '1:160556151707:android:99786ab854eb5ae559a73e'
        : process.env.EXPO_PUBLIC_FIREBASE_APP_ID ||
          '1:160556151707:web:5fc3f4f6db8cab3759a73e',
  },

  // Google Sign-In
  GOOGLE_WEB_CLIENT_ID:
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
    '160556151707-fec35bma6jit6l91d6r3k7fimsuoer39.apps.googleusercontent.com',
  GOOGLE_ANDROID_CLIENT_ID:
    process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ||
    '160556151707-ro50osb8ub31mi2m5fi24rf42prmc6ti.apps.googleusercontent.com',
  GOOGLE_CLIENT_ID:
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
    '160556151707-fec35bma6jit6l91d6r3k7fimsuoer39.apps.googleusercontent.com',

  // Pagination
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,

  // Cache
  CACHE_TTL: {
    USER_PROFILE: 3600,
    TRIPS_LIST: 300,
    EXPENSES_LIST: 120,
    SETTLEMENTS: 600,
  },

  // Upload
  UPLOAD: {
    MAX_IMAGE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_IMAGE_TYPES: [
      'image/jpeg',
      'image/png',
      'image/heic',
      'image/webp',
    ],
  },
} as const;

export default config;
