import { request, check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { NativeModules, Platform } from 'react-native';

export const PermissionStatus = {
  GRANTED: 'granted',
  DENIED: 'denied',
  UNDETERMINED: 'undetermined',
} as const;

export enum Accuracy {
  Lowest = 1,
  Low = 2,
  Balanced = 3,
  High = 4,
  Highest = 5,
  BestForNavigation = 6,
}

export interface LocationObjectCoords {
  latitude: number;
  longitude: number;
  altitude: number | null;
  accuracy: number | null;
  altitudeAccuracy: number | null;
  heading: number | null;
  speed: number | null;
}

export interface LocationObject {
  coords: LocationObjectCoords;
  timestamp: number;
}

export interface LocationPermissionResponse {
  status: 'granted' | 'denied' | 'undetermined';
  granted: boolean;
  canAskAgain: boolean;
}

export interface LocationOptions {
  accuracy?: Accuracy;
  timeoutMs?: number;
  maxAgeMs?: number;
}

interface NativeLocationModule {
  getCurrentPosition(
    highAccuracy: boolean,
    timeoutMs: number,
  ): Promise<LocationObject>;
  getLastKnownPosition(maxAgeMs: number): Promise<LocationObject | null>;
}

const nativeLocationModule = NativeModules.TripSplitLocationModule as
  NativeLocationModule | undefined;

function mapPermissionResult(result: string): LocationPermissionResponse {
  const granted = result === RESULTS.GRANTED || result === RESULTS.LIMITED;
  const canAskAgain = result !== RESULTS.BLOCKED;
  return {
    status: granted ? 'granted' : 'denied',
    granted,
    canAskAgain,
  };
}

export async function requestForegroundPermissionsAsync(): Promise<LocationPermissionResponse> {
  if (Platform.OS === 'web') {
    return getForegroundPermissionsAsync();
  }
  const permission =
    Platform.OS === 'ios'
      ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
      : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
  const status = await request(permission);
  return mapPermissionResult(status);
}

export async function getForegroundPermissionsAsync(): Promise<LocationPermissionResponse> {
  if (Platform.OS === 'web') {
    const nav = (globalThis as any)?.navigator;
    if (!nav?.geolocation) {
      return { status: 'denied', granted: false, canAskAgain: false };
    }
    try {
      if (nav.permissions?.query) {
        const perm = await nav.permissions.query({ name: 'geolocation' });
        if (perm.state === 'denied') {
          return { status: 'denied', granted: false, canAskAgain: false };
        }
        if (perm.state === 'prompt') {
          return { status: 'undetermined', granted: false, canAskAgain: true };
        }
        return { status: 'granted', granted: true, canAskAgain: true };
      }
    } catch {
      // Fallback below when Permissions API is not exposed
    }
    return { status: 'granted', granted: true, canAskAgain: true };
  }

  const permission =
    Platform.OS === 'ios'
      ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
      : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
  const status = await check(permission);
  return mapPermissionResult(status);
}

function getBrowserPosition(
  options?: LocationOptions,
): Promise<LocationObject> {
  const nav = (globalThis as any)?.navigator;
  if (!nav?.geolocation) {
    return Promise.reject(
      Object.assign(
        new Error('Location services unavailable on this platform'),
        {
          code: 'LOCATION_UNAVAILABLE',
        },
      ),
    );
  }
  const highAccuracy =
    (options?.accuracy ?? Accuracy.Balanced) >= Accuracy.High;
  const timeout = options?.timeoutMs ?? 12000;
  const maximumAge = options?.maxAgeMs ?? (highAccuracy ? 15000 : 60000);

  return new Promise((resolve, reject) => {
    nav.geolocation.getCurrentPosition(
      (pos: any) => {
        resolve({
          coords: {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            altitude: pos.coords.altitude ?? null,
            accuracy: pos.coords.accuracy ?? null,
            altitudeAccuracy: pos.coords.altitudeAccuracy ?? null,
            heading: pos.coords.heading ?? null,
            speed: pos.coords.speed ?? null,
          },
          timestamp: pos.timestamp || Date.now(),
        });
      },
      (err: any) => {
        const code =
          err?.code === 1
            ? 'LOCATION_PERMISSION_DENIED'
            : err?.code === 3
              ? 'LOCATION_TIMEOUT'
              : 'LOCATION_UNAVAILABLE';
        reject(
          Object.assign(
            new Error(err?.message || 'Unable to fetch current position'),
            { code },
          ),
        );
      },
      { enableHighAccuracy: highAccuracy, timeout, maximumAge },
    );
  });
}

export async function getCurrentPositionAsync(
  options?: LocationOptions,
): Promise<LocationObject> {
  const perm = await getForegroundPermissionsAsync();
  if (!perm.granted && Platform.OS !== 'web') {
    throw Object.assign(
      new Error('Foreground location permission is not granted'),
      { code: 'LOCATION_PERMISSION_DENIED' },
    );
  }

  const highAccuracy =
    (options?.accuracy ?? Accuracy.Balanced) >= Accuracy.High;
  const timeoutMs = options?.timeoutMs ?? 12000;

  if (Platform.OS === 'android' && nativeLocationModule?.getCurrentPosition) {
    const loc = await nativeLocationModule.getCurrentPosition(
      highAccuracy,
      timeoutMs,
    );
    if (
      !loc?.coords ||
      !Number.isFinite(loc.coords.latitude) ||
      !Number.isFinite(loc.coords.longitude)
    ) {
      throw Object.assign(new Error('Invalid GPS coordinates returned'), {
        code: 'LOCATION_UNAVAILABLE',
      });
    }
    return loc;
  }

  const nav = (globalThis as any)?.navigator;
  if (nav?.geolocation) {
    return getBrowserPosition(options);
  }

  throw Object.assign(
    new Error('Location provider is not available on this device'),
    { code: 'LOCATION_UNAVAILABLE' },
  );
}

export async function getLastKnownPositionAsync(
  options?: LocationOptions,
): Promise<LocationObject | null> {
  try {
    const perm = await getForegroundPermissionsAsync();
    if (!perm.granted) {
      return null;
    }

    const maxAgeMs = options?.maxAgeMs ?? 300000;
    if (
      Platform.OS === 'android' &&
      nativeLocationModule?.getLastKnownPosition
    ) {
      return await nativeLocationModule.getLastKnownPosition(maxAgeMs);
    }

    const nav = (globalThis as any)?.navigator;
    if (nav?.geolocation) {
      return await getBrowserPosition({ ...options, maxAgeMs });
    }
    return null;
  } catch {
    return null;
  }
}

export default {
  PermissionStatus,
  Accuracy,
  requestForegroundPermissionsAsync,
  getForegroundPermissionsAsync,
  getCurrentPositionAsync,
  getLastKnownPositionAsync,
};
