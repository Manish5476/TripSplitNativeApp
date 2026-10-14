// components/trips/TripLocalTab.tsx
// Smart Explore tab that uses stop lat/lng for nearby discovery
// Falls back to destination city name search when no coordinates available

import React, { useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import AppIcon from '../common/AppIcon';
import { BusinessCard, CategoryFilterBar } from '../local';
import {
  useNearbyBusinesses,
  useDestinationBusinesses,
} from '../../hooks/useLocal';
import type { BusinessCategory } from '../../types/local.types';
import type { IStop } from '../../types/trip.types';

interface TripLocalTabProps {
  tripId: string;
  destinationCity?: string;
  /** All stops from the trip – enables per-stop geo-discovery */
  stops?: IStop[];
}

export function TripLocalTab({
  tripId,
  destinationCity = 'Goa',
  stops = [],
}: TripLocalTabProps) {
  const theme = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<
    BusinessCategory | undefined
  >();

  // Stops that have GPS coordinates
  const geoStops = useMemo(
    () =>
      stops.filter(
        s => s.location?.lat !== undefined && s.location?.lng !== undefined,
      ),
    [stops],
  );

  // Default selected stop: first active geo stop, else first geo stop
  const [selectedStopId, setSelectedStopId] = useState<string | null>(
    geoStops[0]?._id ?? null,
  );

  const selectedStop = geoStops.find(s => s._id === selectedStopId) ?? null;
  const hasCoords =
    selectedStop?.location?.lat !== undefined &&
    selectedStop?.location?.lng !== undefined;

  // --- Nearby businesses (lat/lng-based) ---
  const {
    data: nearbyBusinesses = [],
    isLoading: isNearbyLoading,
    refetch: refetchNearby,
  } = useNearbyBusinesses(
    hasCoords ? selectedStop!.location!.lat : undefined,
    hasCoords ? selectedStop!.location!.lng : undefined,
    15, // 15 km radius
    selectedCategory,
  );

  // --- Destination businesses (city-name fallback) ---
  const {
    data: destBusinesses = [],
    isLoading: isDestLoading,
    refetch: refetchDest,
  } = useDestinationBusinesses(
    hasCoords ? undefined : destinationCity,
    'India',
    selectedCategory,
  );

  const businesses = hasCoords ? nearbyBusinesses : destBusinesses;
  const isLoading = hasCoords ? isNearbyLoading : isDestLoading;
  const refetch = hasCoords ? refetchNearby : refetchDest;

  const displayCity =
    selectedStop?.name || destinationCity || 'Your Destination';

  return (
    <View style={styles.container}>
      {/* Destination Hero Banner */}
      <GlassCard variant="prominent" padding="md" style={styles.banner}>
        <View style={styles.bannerRow}>
          <View style={{ flex: 1 }}>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
            >
              <Typography
                variant="caption"
                weight="bold"
                style={{ color: theme.colors.primary }}
              >
                LOCAL DISCOVERY
              </Typography>
              {hasCoords && <Badge label="📍 GPS Nearby" variant="verified" />}
            </View>
            <Typography
              variant="h3"
              weight="bold"
              style={{ color: theme.colors.textPrimary, marginTop: 2 }}
            >
              Explore {displayCity}
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginTop: 2 }}
            >
              {hasCoords
                ? `Verified stays, dining & activities within 15 km`
                : `Verified stays, dining, cabs & rentals for your trip itinerary`}
            </Typography>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(app)/explore' as any)}
            style={[
              styles.allPlacesBtn,
              { backgroundColor: theme.colors.primary },
            ]}
          >
            <Typography
              variant="caption"
              weight="bold"
              style={{ color: theme.colors.textInverse }}
            >
              All Places
            </Typography>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {/* Stop Selector – only shown when ≥2 geo stops exist */}
      {geoStops.length > 1 && (
        <View style={styles.stopSelectorSection}>
          <Typography
            variant="caption"
            weight="bold"
            style={{ color: theme.colors.textSecondary, marginBottom: 8 }}
          >
            SHOW PLACES NEAR STOP
          </Typography>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
          >
            {geoStops.map(stop => {
              const isActive = selectedStopId === stop._id;
              return (
                <TouchableOpacity
                  key={stop._id}
                  onPress={() => setSelectedStopId(stop._id)}
                  style={[
                    styles.stopChip,
                    {
                      backgroundColor: isActive
                        ? theme.colors.primary
                        : theme.colors.card,
                      borderColor: isActive
                        ? theme.colors.primary
                        : theme.colors.borderLight,
                    },
                  ]}
                >
                  {stop.emoji ? (
                    <Typography variant="caption">{stop.emoji}</Typography>
                  ) : (
                    <AppIcon
                      name="map-pin"
                      size={12}
                      color={
                        isActive
                          ? theme.colors.textInverse
                          : theme.colors.primary
                      }
                    />
                  )}
                  <Typography
                    variant="caption"
                    weight={isActive ? 'bold' : 'normal'}
                    style={{
                      color: isActive
                        ? theme.colors.textInverse
                        : theme.colors.textPrimary,
                      marginLeft: 4,
                    }}
                  >
                    {stop.name}
                  </Typography>
                </TouchableOpacity>
              );
            })}
            {/* City-name fallback option */}
            <TouchableOpacity
              onPress={() => setSelectedStopId(null)}
              style={[
                styles.stopChip,
                {
                  backgroundColor:
                    selectedStopId === null
                      ? theme.colors.primary
                      : theme.colors.card,
                  borderColor:
                    selectedStopId === null
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                },
              ]}
            >
              <AppIcon
                name="globe"
                size={12}
                color={
                  selectedStopId === null
                    ? theme.colors.textInverse
                    : theme.colors.primary
                }
              />
              <Typography
                variant="caption"
                weight={selectedStopId === null ? 'bold' : 'normal'}
                style={{
                  color:
                    selectedStopId === null
                      ? theme.colors.textInverse
                      : theme.colors.textPrimary,
                  marginLeft: 4,
                }}
              >
                All of {destinationCity}
              </Typography>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}

      {/* No GPS Data Banner (when only city name available) */}
      {!hasCoords && geoStops.length === 0 && (
        <GlassCard
          variant="subtle"
          padding="sm"
          style={{ marginBottom: 10, borderRadius: 12 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <AppIcon
              name="map-pin"
              size={14}
              color={theme.colors.textTertiary}
            />
            <Typography
              variant="caption"
              style={{
                color: theme.colors.textSecondary,
                flex: 1,
                lineHeight: 16,
              }}
            >
              Add GPS location to your stops to see businesses nearest to your
              exact location. Showing all in{' '}
              <Typography
                variant="caption"
                weight="bold"
                style={{ color: theme.colors.primary }}
              >
                {destinationCity}
              </Typography>
              .
            </Typography>
          </View>
        </GlassCard>
      )}

      {/* Category Filter */}
      <CategoryFilterBar
        selectedCategory={selectedCategory}
        onSelectCategory={cat => setSelectedCategory(cat as any)}
      />

      {/* Business Listings */}
      {isLoading ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
          <Typography
            variant="caption"
            style={{
              color: theme.colors.textSecondary,
              marginTop: 12,
              textAlign: 'center',
            }}
          >
            {hasCoords
              ? `Finding verified places near ${displayCity}...`
              : `Loading places in ${displayCity}...`}
          </Typography>
        </View>
      ) : (
        <View style={styles.list}>
          {businesses.length === 0 ? (
            <EmptyState
              icon="compass"
              title={`No verified places found${hasCoords ? ' nearby' : ` in ${displayCity}`}`}
              description={
                hasCoords
                  ? 'Try expanding the radius or switching to a different stop.'
                  : 'Browse all popular destinations or switch categories.'
              }
              actionLabel="Open Explore Directory"
              onAction={() => router.push('/(app)/explore' as any)}
            />
          ) : (
            <>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {businesses.length} place
                  {businesses.length !== 1 ? 's' : ''} found
                  {hasCoords ? ' nearby' : ''}
                </Typography>
                <TouchableOpacity onPress={() => refetch()}>
                  <AppIcon
                    name="refresh-cw"
                    size={14}
                    color={theme.colors.textTertiary}
                  />
                </TouchableOpacity>
              </View>

              {businesses.map((b: any) => (
                <BusinessCard
                  key={b.id}
                  business={b}
                  onPress={() =>
                    router.push(`/(app)/explore/business/${b.id}` as any)
                  }
                />
              ))}

              <Button
                title="Browse All Places"
                variant="outline"
                size="sm"
                onPress={() => router.push('/(app)/explore' as any)}
                style={{ marginTop: 8 }}
              />
            </>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 8,
    paddingHorizontal: 16,
  },
  banner: {
    borderRadius: 16,
    marginBottom: 10,
  },
  bannerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  allPlacesBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  stopSelectorSection: {
    marginBottom: 10,
  },
  stopChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  loaderBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  list: {
    paddingTop: 4,
    paddingBottom: 24,
  },
});
