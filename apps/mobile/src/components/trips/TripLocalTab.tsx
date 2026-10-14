// components/trips/TripLocalTab.tsx
// Smart Explore tab that dynamically focuses stop lat/lng for nearby discovery
// Supports reactive coordinate resolution, radius expansion, and city fallback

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

const RADIUS_OPTIONS = [5, 15, 25, 50];

/** Safely extracts valid numeric latitude and longitude from an IStop */
function getStopCoords(
  stop?: IStop | null,
): { lat: number; lng: number } | null {
  if (!stop) return null;
  const lat = stop.location?.lat ?? (stop as any)?.latitude;
  const lng = stop.location?.lng ?? (stop as any)?.longitude;
  if (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    !isNaN(lat) &&
    !isNaN(lng) &&
    (lat !== 0 || lng !== 0)
  ) {
    return { lat, lng };
  }
  return null;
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
  const [radiusKm, setRadiusKm] = useState<number>(15);

  // Filter stops that have valid GPS coordinates
  const stopsWithCoords = useMemo(
    () => stops.filter(s => getStopCoords(s) !== null),
    [stops],
  );

  // Selected stop identifier: null = auto (first with coords), 'ALL_CITY' = city fallback, or string ID
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);

  // Reactively resolve the active stop whenever stops or selection changes
  const effectiveStop = useMemo(() => {
    if (selectedStopId === 'ALL_CITY') return null;
    if (selectedStopId) {
      const found = stops.find(s => s._id === selectedStopId);
      if (found && getStopCoords(found)) return found;
    }
    // Auto-select the first stop with coordinates
    return stopsWithCoords[0] ?? null;
  }, [selectedStopId, stops, stopsWithCoords]);

  const activeCoords = useMemo(
    () => getStopCoords(effectiveStop),
    [effectiveStop],
  );
  const hasCoords = !!activeCoords;

  // --- Nearby businesses (lat/lng-based) ---
  const {
    data: nearbyBusinesses = [],
    isLoading: isNearbyLoading,
    refetch: refetchNearby,
  } = useNearbyBusinesses(
    hasCoords ? activeCoords!.lat : undefined,
    hasCoords ? activeCoords!.lng : undefined,
    radiusKm,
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

  const displayCity = effectiveStop?.name || destinationCity || 'Your Stop';

  return (
    <View style={styles.container}>
      {/* Destination Hero Banner */}
      <GlassCard variant="prominent" padding="md" style={styles.banner}>
        <View style={styles.bannerRow}>
          <View style={{ flex: 1 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                flexWrap: 'wrap',
              }}
            >
              <Typography
                variant="caption"
                weight="bold"
                style={{ color: theme.colors.primary }}
              >
                LOCAL DISCOVERY
              </Typography>
              {hasCoords && (
                <Badge
                  label={`📍 Focus: ${effectiveStop?.name}`}
                  variant="verified"
                />
              )}
            </View>
            <Typography
              variant="h3"
              weight="bold"
              style={{ color: theme.colors.textPrimary, marginTop: 4 }}
            >
              Explore {displayCity}
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginTop: 2 }}
            >
              {hasCoords
                ? `Verified local stays, dining & activities within ${radiusKm} km of ${effectiveStop?.name}`
                : `Verified stays, dining, cabs & rentals for ${destinationCity}`}
            </Typography>

            {/* Latitude and Longitude Exact Coordinates Pill */}
            {hasCoords && (
              <View
                style={[
                  styles.coordBadge,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.borderLight,
                  },
                ]}
              >
                <AppIcon
                  name="navigation"
                  size={11}
                  color={theme.colors.primary}
                />
                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textSecondary,
                    fontSize: 11,
                    marginLeft: 4,
                  }}
                >
                  GPS: {activeCoords!.lat.toFixed(4)}°,{' '}
                  {activeCoords!.lng.toFixed(4)}°
                </Typography>
              </View>
            )}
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

      {/* Stop Selector Chips – when multiple stops are present */}
      {stopsWithCoords.length > 0 && (
        <View style={styles.stopSelectorSection}>
          <Typography
            variant="caption"
            weight="bold"
            style={{ color: theme.colors.textSecondary, marginBottom: 8 }}
          >
            FOCUS PLACES NEAR STOP
          </Typography>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
          >
            {stopsWithCoords.map(stop => {
              const isActive =
                effectiveStop?._id === stop._id &&
                selectedStopId !== 'ALL_CITY';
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

            {/* City-wide fallback chip */}
            <TouchableOpacity
              onPress={() => setSelectedStopId('ALL_CITY')}
              style={[
                styles.stopChip,
                {
                  backgroundColor:
                    selectedStopId === 'ALL_CITY'
                      ? theme.colors.primary
                      : theme.colors.card,
                  borderColor:
                    selectedStopId === 'ALL_CITY'
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                },
              ]}
            >
              <AppIcon
                name="globe"
                size={12}
                color={
                  selectedStopId === 'ALL_CITY'
                    ? theme.colors.textInverse
                    : theme.colors.primary
                }
              />
              <Typography
                variant="caption"
                weight={selectedStopId === 'ALL_CITY' ? 'bold' : 'normal'}
                style={{
                  color:
                    selectedStopId === 'ALL_CITY'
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

      {/* Radius Filter Chips (Visible when GPS coordinates are focused) */}
      {hasCoords && (
        <View style={styles.radiusRow}>
          <Typography
            variant="caption"
            weight="medium"
            style={{ color: theme.colors.textSecondary, marginRight: 8 }}
          >
            Radius:
          </Typography>
          {RADIUS_OPTIONS.map(r => {
            const isSelected = radiusKm === r;
            return (
              <TouchableOpacity
                key={r}
                onPress={() => setRadiusKm(r)}
                style={[
                  styles.radiusChip,
                  {
                    backgroundColor: isSelected
                      ? `${theme.colors.primary}20`
                      : 'transparent',
                    borderColor: isSelected
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight={isSelected ? 'bold' : 'normal'}
                  style={{
                    color: isSelected
                      ? theme.colors.primary
                      : theme.colors.textSecondary,
                  }}
                >
                  {r} km
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>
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
              ? `Finding verified places near ${displayCity} (within ${radiusKm} km)...`
              : `Loading places in ${displayCity}...`}
          </Typography>
        </View>
      ) : (
        <View style={styles.list}>
          {businesses.length === 0 ? (
            <EmptyState
              icon="compass"
              title={`No verified places found${hasCoords ? ` within ${radiusKm} km` : ` in ${displayCity}`}`}
              description={
                hasCoords
                  ? `Try expanding the radius to ${radiusKm < 25 ? '25 km' : '50 km'} or switching stops.`
                  : 'Browse all popular destinations or switch categories.'
              }
              actionLabel={
                hasCoords && radiusKm < 50
                  ? `Expand Radius to ${radiusKm < 25 ? 25 : 50} km`
                  : 'Open Explore Directory'
              }
              onAction={() => {
                if (hasCoords && radiusKm < 50) {
                  setRadiusKm(radiusKm < 25 ? 25 : 50);
                } else {
                  router.push('/(app)/explore' as any);
                }
              }}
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
                  {businesses.length} suggested place
                  {businesses.length !== 1 ? 's' : ''} found
                  {hasCoords ? ` within ${radiusKm} km` : ''}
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
                  showDistance={hasCoords}
                  onPress={() =>
                    router.push(`/(app)/explore/business/${b.id}` as any)
                  }
                />
              ))}

              <Button
                title="Browse All Places in Explore"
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
    alignItems: 'flex-start',
    gap: 8,
  },
  coordBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 6,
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
  radiusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radiusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    marginRight: 6,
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
