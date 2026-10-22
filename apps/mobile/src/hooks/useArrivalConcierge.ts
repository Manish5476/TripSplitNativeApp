import { useState, useEffect, useCallback, useMemo } from 'react';
import * as Location from 'expo-location';
import notifee from '@notifee/react-native';
import { MMKVStorage } from '../core/storage/MMKVStorage';
import { IStop } from '../types/trip.types';
import { Reservation } from '../types/local.types';
import { useTravelerBookings } from './useLocal';

/** Earth's radius in kilometers for Haversine distance computation */
const EARTH_RADIUS_KM = 6371;
/** Arrival threshold in km (stops within 5 km trigger arrival mode) */
const ARRIVAL_THRESHOLD_KM = 5;

/** Calculates distance in kilometers between two geo-coordinates */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R_round(EARTH_RADIUS_KM * c);
}

function R_round(val: number): number {
  return Math.round(val * 10) / 10;
}

interface UseArrivalConciergeOptions {
  tripId: string;
  stops?: IStop[];
  enabled?: boolean;
}

export function useArrivalConcierge({
  tripId,
  stops = [],
  enabled = true,
}: UseArrivalConciergeOptions) {
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [arrivedStop, setArrivedStop] = useState<IStop | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [isDismissed, setIsDismissed] = useState<boolean>(false);

  // Fetch traveler's bookings to match with this stop
  const { data: bookingsData } = useTravelerBookings();
  const bookings = useMemo(
    () => (bookingsData as any)?.bookings || bookingsData || [],
    [bookingsData],
  );

  // 1. Resolve current device location
  useEffect(() => {
    if (!enabled) return;
    let isMounted = true;

    async function checkLocation() {
      try {
        const { status } = await Location.getForegroundPermissionsAsync();
        if (status !== 'granted') {
          // If not granted, try requesting once quietly
          const req = await Location.requestForegroundPermissionsAsync();
          if (req.status !== 'granted') return;
        }

        // Fast low-power position check first
        let loc = await Location.getLastKnownPositionAsync().catch(() => null);
        if (!loc) {
          loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          }).catch(() => null);
        }

        if (loc && isMounted) {
          setUserCoords({
            lat: loc.coords.latitude,
            lng: loc.coords.longitude,
          });
        }
      } catch {}
    }

    checkLocation();
    return () => {
      isMounted = false;
    };
  }, [enabled]);

  // 2. Evaluate arrival against all trip stops
  useEffect(() => {
    if (!userCoords || stops.length === 0) {
      setArrivedStop(null);
      setDistanceKm(null);
      return;
    }

    let nearestStop: IStop | null = null;
    let minDistance = Infinity;

    for (const stop of stops) {
      const stopLat = stop.location?.lat ?? (stop as any)?.latitude;
      const stopLng = stop.location?.lng ?? (stop as any)?.longitude;

      if (
        typeof stopLat === 'number' &&
        typeof stopLng === 'number' &&
        !isNaN(stopLat) &&
        !isNaN(stopLng) &&
        (stopLat !== 0 || stopLng !== 0)
      ) {
        const dist = calculateDistanceKm(
          userCoords.lat,
          userCoords.lng,
          stopLat,
          stopLng,
        );

        if (dist <= ARRIVAL_THRESHOLD_KM && dist < minDistance) {
          minDistance = dist;
          nearestStop = stop;
        }
      }
    }

    if (nearestStop) {
      const stopId = nearestStop._id || (nearestStop as any).id || 'stop';
      const dismissedKey = `concierge_dismissed_${tripId}_${stopId}`;
      const dismissed = MMKVStorage.getBoolean(dismissedKey);

      setArrivedStop(nearestStop);
      setDistanceKm(minDistance);
      setIsDismissed(Boolean(dismissed));

      // Trigger one-time local notification if not sent yet
      const notifiedKey = `concierge_notified_${tripId}_${stopId}`;
      const alreadyNotified = MMKVStorage.getBoolean(notifiedKey);

      if (!alreadyNotified) {
        try {
          notifee.displayNotification({
            title: `Welcome to ${nearestStop.name}! 🏔️`,
            body: `You've arrived at your stop. Tap to access your check-in passes and discover verified local spots.`,
            android: {
              channelId: 'trip_alerts',
              pressAction: { id: 'default' },
            },
          });
          MMKVStorage.setItem(notifiedKey, true);
        } catch {}
      }
    } else {
      setArrivedStop(null);
      setDistanceKm(null);
    }
  }, [userCoords, stops, tripId]);

  // 3. Match any active confirmed booking or reservation at this stop
  const matchedBooking = useMemo(() => {
    if (!arrivedStop || !bookings || bookings.length === 0) return null;
    const stopCity = (arrivedStop.name || (arrivedStop as any).city || '')
      .toLowerCase()
      .trim();

    const isConfirmedBooking = (b: any) => {
      const s = (b?.status || '').toUpperCase();
      return s === 'ACCEPTED' || s === 'CONFIRMED';
    };

    return (
      bookings.find((b: any) => {
        if (!isConfirmedBooking(b)) return false;
        const bName = (b.businessName || '').toLowerCase();
        const bAddress = (b.businessAddress || '').toLowerCase();
        return (
          (stopCity &&
            (bName.includes(stopCity) || bAddress.includes(stopCity))) ||
          b.stopId === (arrivedStop._id || (arrivedStop as any).id)
        );
      }) ||
      bookings.find((b: any) => isConfirmedBooking(b)) ||
      null
    );
  }, [arrivedStop, bookings]);

  const dismissConcierge = useCallback(() => {
    if (arrivedStop) {
      const stopId = arrivedStop._id || (arrivedStop as any).id || 'stop';
      MMKVStorage.setItem(`concierge_dismissed_${tripId}_${stopId}`, true);
      setIsDismissed(true);
    }
  }, [arrivedStop, tripId]);

  const resetConcierge = useCallback(() => {
    if (arrivedStop) {
      const stopId = arrivedStop._id || (arrivedStop as any).id || 'stop';
      MMKVStorage.deleteItem(`concierge_dismissed_${tripId}_${stopId}`);
      MMKVStorage.deleteItem(`concierge_notified_${tripId}_${stopId}`);
      setIsDismissed(false);
    }
  }, [arrivedStop, tripId]);

  return {
    isArrivalActive: Boolean(arrivedStop && !isDismissed),
    arrivedStop,
    distanceKm,
    userCoords,
    matchedBooking,
    dismissConcierge,
    resetConcierge,
  };
}
