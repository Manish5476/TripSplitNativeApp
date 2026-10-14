import { NativeModules } from 'react-native';
import { config } from './index';

type NativeRuntimeConfig = Readonly<{ apiBaseUrl?: string }>;

export type RuntimeConfig = Readonly<{ apiBaseUrl: string }>;

const FALLBACK_API_URL = 'https://wakeru.onrender.com/api/v1';

export function createRuntimeConfig(): RuntimeConfig {
  try {
    const nativeConfig = NativeModules.TripSplitConfiguration as
      NativeRuntimeConfig | undefined;
    const configuredUrl =
      config.API_URL && !config.API_URL.includes('onrender')
        ? config.API_URL
        : null;
    const apiBaseUrl = __DEV__
      ? configuredUrl || 'http://localhost:8000/api/v1'
      : nativeConfig?.apiBaseUrl || configuredUrl || FALLBACK_API_URL;
    return { apiBaseUrl };
  } catch {
    const configuredUrl =
      config.API_URL && !config.API_URL.includes('onrender')
        ? config.API_URL
        : null;
    return {
      apiBaseUrl:
        configuredUrl ||
        (__DEV__ ? 'http://localhost:8000/api/v1' : FALLBACK_API_URL),
    };
  }
}
