import { useState, useCallback, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { locationApi } from '../services/api/location.api';

function unwrapApiData<T>(response: any, fallback: T): T {
  const top = response?.data;
  if (top !== undefined && top !== null) {
    if (
      typeof top === 'object' &&
      !Array.isArray(top) &&
      'data' in top &&
      top.data !== undefined
    ) {
      return top.data as T;
    }
    return top as T;
  }
  return fallback;
}

export function useSupportedCountries() {
  return useQuery({
    queryKey: ['location', 'supported-countries'],
    queryFn: async () => {
      const response = await locationApi.getSupportedCountries();
      return unwrapApiData<any[]>(response, []);
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}

export function useLocationService() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countries, setCountries] = useState<any[]>([]);
  const countriesRef = useRef<any[]>([]);
  const countriesLoadedRef = useRef(false);

  /** Get location info from GPS coordinates */
  const getLocationInfo = useCallback(async (lat: number, lng: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await locationApi.getLocationInfo(lat, lng);
      return unwrapApiData<any>(response, null);
    } catch (err: any) {
      setError(err.message || 'Failed to get location info');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /** Search locations by text */
  const searchLocations = useCallback(async (query: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await locationApi.searchLocations(query);
      return unwrapApiData<any[]>(response, []);
    } catch (err: any) {
      setError(err.message || 'Search failed');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  /** Check nearby stops for a trip */
  const checkNearbyStops = useCallback(
    async (tripId: string, lat: number, lng: number) => {
      setLoading(true);
      setError(null);
      try {
        const response = await locationApi.checkNearbyStops(tripId, lat, lng);
        return unwrapApiData<any>(response, null);
      } catch (err: any) {
        setError(err.message || 'Failed to check nearby stops');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  /** Get smart stop suggestion */
  const suggestStop = useCallback(
    async (tripId: string, lat: number, lng: number) => {
      setLoading(true);
      setError(null);
      try {
        const response = await locationApi.suggestStop(tripId, lat, lng);
        return unwrapApiData<any>(response, null);
      } catch (err: any) {
        setError(err.message || 'Failed to suggest stop');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  /** Get supported countries (cached after first load with stable reference) */
  const getSupportedCountries = useCallback(async (forceRefresh = false) => {
    if (countriesLoadedRef.current && !forceRefresh) {
      return countriesRef.current;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await locationApi.getSupportedCountries();
      const data = unwrapApiData<any[]>(response, []);
      countriesRef.current = data;
      countriesLoadedRef.current = true;
      setCountries(data);
      return data;
    } catch (err: any) {
      setError(err.message || 'Failed to load countries');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  /** Get currency info for a country */
  const getCurrencyInfo = useCallback(async (countryCode: string) => {
    try {
      const response = await locationApi.getCurrencyInfo(countryCode);
      return unwrapApiData<any>(response, null);
    } catch {
      return null;
    }
  }, []);

  return {
    loading,
    error,
    countries,
    getLocationInfo,
    searchLocations,
    checkNearbyStops,
    suggestStop,
    getSupportedCountries,
    getCurrencyInfo,
  };
}
