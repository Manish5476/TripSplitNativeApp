// src/app/trips/active/add-expense.tsx
import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { getLocalDatabase } from '../../../db';

export default function ActiveTripAddExpenseRedirect() {
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    async function resolveActiveTrip() {
      try {
        const db = getLocalDatabase();
        const trips = await db.getTrips();
        const activeTrip = trips.find(t => t.status === 'active') || trips[0];

        if (!isMounted) return;

        if (activeTrip?.id) {
          router.replace(`/(app)/trips/${activeTrip.id}/add-expense` as any);
        } else {
          router.replace('/(app)/(tabs)/trips' as any);
        }
      } catch {
        if (isMounted) {
          router.replace('/(app)/(tabs)/trips' as any);
        }
      }
    }

    resolveActiveTrip();

    return () => {
      isMounted = false;
    };
  }, [router]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#6366F1" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
