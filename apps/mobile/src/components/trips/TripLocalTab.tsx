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
  Image,
  Linking,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../providers/ThemeProvider';
import { useThemeStore } from '../../stores/theme.store';
import { LinearGradient } from 'expo-linear-gradient';
import { Typography } from '../ui/Typography';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import AppIcon from '../common/AppIcon';
import { BusinessCard, CategoryFilterBar } from '../local';
import { LeafletMap, LeafletMarker } from '../map/LeafletMap';
import { haptics } from '../../utils/haptics';
import {
  useNearbyBusinesses,
  useDestinationBusinesses,
} from '../../hooks/useLocal';
import { formatAmount } from '../../utils/formatters';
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

  const [viewMode, setViewMode] = useState<'feed' | 'map'>('feed');
  const [selectedMapBusinessId, setSelectedMapBusinessId] = useState<
    string | null
  >(null);
  const isDarkMode = useThemeStore(s => s.mode) === 'dark';

  const mapMarkers = useMemo<LeafletMarker[]>(() => {
    const list: LeafletMarker[] = [];

    // Center / Stop Focus Pin
    if (activeCoords) {
      list.push({
        id: 'stop_focus',
        latitude: activeCoords.lat,
        longitude: activeCoords.lng,
        title: effectiveStop?.name || 'Stop Focus',
        emoji: '📍',
        isHighlighted: true,
      });
    }

    // Nearby Businesses Pins
    businesses.forEach((b: any) => {
      const bLat = b.latitude ?? b.location?.latitude;
      const bLng = b.longitude ?? b.location?.longitude;
      if (
        typeof bLat === 'number' &&
        typeof bLng === 'number' &&
        !isNaN(bLat) &&
        !isNaN(bLng)
      ) {
        const cat = (b.category || '').toUpperCase();
        let emoji = '📍';
        if (['STAY', 'HOTEL', 'RESORT', 'HOMESTAY', 'HOSTEL'].includes(cat)) {
          emoji = '🏨';
        } else if (['DINING', 'RESTAURANT', 'CAFE', 'BAKERY'].includes(cat)) {
          emoji = '🍽️';
        } else if (
          ['RENTAL', 'BIKE_RENTAL', 'CAR_RENTAL', 'CAB', 'TAXI'].includes(cat)
        ) {
          emoji = '🛵';
        } else if (
          [
            'ACTIVITY',
            'TOUR_GUIDE',
            'TOUR_OPERATOR',
            'ACTIVITY_PROVIDER',
          ].includes(cat)
        ) {
          emoji = '🏄';
        }

        list.push({
          id: b.id,
          latitude: bLat,
          longitude: bLng,
          title: b.businessName,
          emoji,
          category: b.category,
          isHighlighted: selectedMapBusinessId === b.id,
        });
      }
    });

    return list;
  }, [activeCoords, effectiveStop, businesses, selectedMapBusinessId]);

  const selectedMapBiz = useMemo(() => {
    if (!selectedMapBusinessId) return null;
    return businesses.find((b: any) => b.id === selectedMapBusinessId) || null;
  }, [businesses, selectedMapBusinessId]);

  const handleOpenDirections = (biz: any) => {
    const lat =
      biz.location?.coordinates?.[1] ?? biz.latitude ?? biz.location?.lat;
    const lng =
      biz.location?.coordinates?.[0] ?? biz.longitude ?? biz.location?.lng;
    if (!lat || !lng) return;
    const label = encodeURIComponent(biz.businessName || 'Local Business');
    const scheme = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    });
    Linking.openURL(scheme!).catch(() => {
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
      );
    });
  };

  return (
    <View style={styles.container}>
      {/* Destination Hero Banner */}
      <GlassCard variant="prominent" padding="md" style={styles.banner}>
        <View style={styles.bannerRow}>
          <View style={{ flex: 1 }}>
            <View style={styles.liveIndicatorRow}>
              <View style={styles.liveDot} />
              <Typography
                variant="caption"
                weight="bold"
                style={{ color: '#10B981', fontSize: 10, letterSpacing: 0.3 }}
              >
                VERIFIED LOCAL DIRECTORY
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
              Explore {displayCity} ✨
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
            activeOpacity={0.85}
            onPress={() => {
              haptics.light();
              router.push('/(app)/explore' as any);
            }}
            style={[
              styles.allPlacesBtn,
              { backgroundColor: theme.colors.primary },
            ]}
          >
            <AppIcon
              name="compass"
              size={12}
              color={theme.colors.textInverse}
            />
            <Typography
              variant="caption"
              weight="bold"
              style={{
                color: theme.colors.textInverse,
                marginLeft: 4,
                fontSize: 11,
              }}
            >
              Explore All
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
                  activeOpacity={0.8}
                  onPress={() => {
                    haptics.selection();
                    setSelectedStopId(stop._id);
                  }}
                  style={[
                    styles.stopChip,
                    {
                      backgroundColor: isActive
                        ? theme.colors.primary
                        : theme.colors.card,
                      borderColor: isActive
                        ? theme.colors.primary
                        : theme.colors.borderLight,
                      shadowColor: isActive ? theme.colors.primary : '#000',
                      shadowOpacity: isActive ? 0.25 : 0.03,
                      shadowRadius: isActive ? 6 : 2,
                      elevation: isActive ? 3 : 1,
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
              activeOpacity={0.8}
              onPress={() => {
                haptics.selection();
                setSelectedStopId('ALL_CITY');
              }}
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
                  shadowColor:
                    selectedStopId === 'ALL_CITY'
                      ? theme.colors.primary
                      : '#000',
                  shadowOpacity: selectedStopId === 'ALL_CITY' ? 0.25 : 0.03,
                  shadowRadius: selectedStopId === 'ALL_CITY' ? 6 : 2,
                  elevation: selectedStopId === 'ALL_CITY' ? 3 : 1,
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
                activeOpacity={0.8}
                onPress={() => {
                  haptics.selection();
                  setRadiusKm(r);
                }}
                style={[
                  styles.radiusChip,
                  {
                    backgroundColor: isSelected
                      ? theme.colors.primary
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
                      ? theme.colors.textInverse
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
                  marginBottom: 10,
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

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  {/* View Mode Toggle Pill */}
                  <View
                    style={[
                      styles.viewModeToggle,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors.borderLight,
                      },
                    ]}
                  >
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => {
                        haptics.selection();
                        setViewMode('feed');
                      }}
                      style={[
                        styles.viewModeBtn,
                        viewMode === 'feed' && {
                          backgroundColor: theme.colors.primary,
                        },
                      ]}
                    >
                      <AppIcon
                        name="grid"
                        size={12}
                        color={
                          viewMode === 'feed'
                            ? theme.colors.textInverse
                            : theme.colors.textSecondary
                        }
                      />
                      <Typography
                        variant="caption"
                        weight={viewMode === 'feed' ? 'bold' : 'medium'}
                        style={{
                          color:
                            viewMode === 'feed'
                              ? theme.colors.textInverse
                              : theme.colors.textSecondary,
                          fontSize: 11,
                          marginLeft: 4,
                        }}
                      >
                        Directory
                      </Typography>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => {
                        haptics.selection();
                        setViewMode('map');
                      }}
                      style={[
                        styles.viewModeBtn,
                        viewMode === 'map' && {
                          backgroundColor: theme.colors.primary,
                        },
                      ]}
                    >
                      <AppIcon
                        name="map"
                        size={12}
                        color={
                          viewMode === 'map'
                            ? theme.colors.textInverse
                            : theme.colors.textSecondary
                        }
                      />
                      <Typography
                        variant="caption"
                        weight={viewMode === 'map' ? 'bold' : 'medium'}
                        style={{
                          color:
                            viewMode === 'map'
                              ? theme.colors.textInverse
                              : theme.colors.textSecondary,
                          fontSize: 11,
                          marginLeft: 4,
                        }}
                      >
                        Map
                      </Typography>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    onPress={() => refetch()}
                    hitSlop={6}
                    style={styles.refreshBtn}
                  >
                    <AppIcon
                      name="refresh-cw"
                      size={14}
                      color={theme.colors.textTertiary}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {viewMode === 'map' ? (
                <View style={styles.mapContainer}>
                  <LeafletMap
                    style={styles.mapView}
                    initialRegion={{
                      latitude:
                        activeCoords?.lat ||
                        (mapMarkers[0]?.latitude ?? 15.2993),
                      longitude:
                        activeCoords?.lng ||
                        (mapMarkers[0]?.longitude ?? 74.124),
                    }}
                    markers={mapMarkers}
                    interactive={true}
                    onMarkerPress={markerId => {
                      if (markerId !== 'stop_focus') {
                        setSelectedMapBusinessId(markerId);
                      }
                    }}
                    darkMode={isDarkMode}
                  />

                  {/* Selected Business Preview Floating Card */}
                  {selectedMapBiz ? (
                    <GlassCard
                      variant="prominent"
                      padding="md"
                      style={styles.mapBizCard}
                    >
                      <View style={styles.mapBizRow}>
                        <Image
                          source={{
                            uri:
                              selectedMapBiz.media?.find(
                                (m: any) =>
                                  m.mediaType === 'cover' ||
                                  m.moderationStatus === 'APPROVED',
                              )?.url ||
                              selectedMapBiz.media?.[0]?.url ||
                              'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500',
                          }}
                          style={styles.mapBizImage}
                          resizeMode="cover"
                        />
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}
                          >
                            <Badge
                              label={selectedMapBiz.category}
                              variant="primary"
                            />
                            <TouchableOpacity
                              onPress={() => setSelectedMapBusinessId(null)}
                              hitSlop={8}
                            >
                              <AppIcon
                                name="x"
                                size={15}
                                color={theme.colors.textTertiary}
                              />
                            </TouchableOpacity>
                          </View>

                          <Typography
                            variant="body"
                            weight="bold"
                            numberOfLines={1}
                            style={{
                              color: theme.colors.textPrimary,
                              marginTop: 4,
                            }}
                          >
                            {selectedMapBiz.businessName}
                          </Typography>

                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: 6,
                              marginTop: 2,
                            }}
                          >
                            {selectedMapBiz.rating !== undefined && (
                              <View
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                }}
                              >
                                <AppIcon
                                  name="star"
                                  size={11}
                                  color="#F59E0B"
                                />
                                <Typography
                                  variant="caption"
                                  weight="bold"
                                  style={{
                                    color: theme.colors.textPrimary,
                                    fontSize: 11,
                                    marginLeft: 2,
                                  }}
                                >
                                  {selectedMapBiz.rating.toFixed(1)}
                                </Typography>
                              </View>
                            )}
                            {selectedMapBiz.distanceKm !== undefined && (
                              <Typography
                                variant="caption"
                                style={{
                                  color: theme.colors.textTertiary,
                                  fontSize: 11,
                                }}
                              >
                                📍 {selectedMapBiz.distanceKm.toFixed(1)} km
                                away
                              </Typography>
                            )}
                          </View>

                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              marginTop: 6,
                            }}
                          >
                            <Typography
                              variant="caption"
                              weight="bold"
                              style={{ color: theme.colors.primary }}
                            >
                              {selectedMapBiz.priceMinor
                                ? `From ${formatAmount(selectedMapBiz.priceMinor / 100, selectedMapBiz.currency || 'INR')}`
                                : 'Rates on request'}
                            </Typography>

                            <View
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 6,
                              }}
                            >
                              <TouchableOpacity
                                onPress={() =>
                                  handleOpenDirections(selectedMapBiz)
                                }
                                style={[
                                  styles.mapBizIconBtn,
                                  {
                                    backgroundColor: theme.colors.card,
                                    borderColor: theme.colors.borderLight,
                                  },
                                ]}
                                accessibilityLabel="Get Directions"
                              >
                                <AppIcon
                                  name="navigation"
                                  size={13}
                                  color={theme.colors.primary}
                                />
                              </TouchableOpacity>

                              <TouchableOpacity
                                onPress={() =>
                                  router.push(
                                    `/(app)/explore/business/${selectedMapBiz.id}` as any,
                                  )
                                }
                                style={[
                                  styles.mapBizBtn,
                                  { backgroundColor: theme.colors.primary },
                                ]}
                              >
                                <Typography
                                  variant="caption"
                                  weight="bold"
                                  style={{
                                    color: theme.colors.textInverse,
                                    fontSize: 11,
                                  }}
                                >
                                  View Details
                                </Typography>
                              </TouchableOpacity>
                            </View>
                          </View>
                        </View>
                      </View>
                    </GlassCard>
                  ) : (
                    <View
                      style={[
                        styles.mapHintBanner,
                        {
                          backgroundColor: theme.colors.card,
                          borderColor: theme.colors.borderLight,
                        },
                      ]}
                    >
                      <AppIcon
                        name="info"
                        size={12}
                        color={theme.colors.primary}
                      />
                      <Typography
                        variant="caption"
                        style={{
                          color: theme.colors.textSecondary,
                          marginLeft: 6,
                        }}
                      >
                        Tap any vendor pin on the map to preview details & rates
                      </Typography>
                    </View>
                  )}
                </View>
              ) : (
                businesses.map((b: any, idx: number) => {
                  const bId = b.id || b._id;
                  return (
                    <BusinessCard
                      key={bId || String(idx)}
                      business={b}
                      showDistance={hasCoords}
                      onPress={() =>
                        router.push(`/(app)/explore/business/${bId}` as any)
                      }
                    />
                  );
                })
              )}

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  haptics.light();
                  router.push('/(app)/explore' as any);
                }}
                style={[
                  styles.browseAllBtn,
                  {
                    backgroundColor: theme.colors.card,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <AppIcon
                  name="compass"
                  size={16}
                  color={theme.colors.primary}
                />
                <Typography
                  variant="body"
                  weight="bold"
                  style={{
                    color: theme.colors.textPrimary,
                    marginLeft: 8,
                    flex: 1,
                  }}
                >
                  Browse All Verified Venues in Directory
                </Typography>
                <AppIcon
                  name="chevron-right"
                  size={16}
                  color={theme.colors.textSecondary}
                />
              </TouchableOpacity>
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
    borderRadius: 18,
    marginBottom: 12,
  },
  bannerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  liveIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    marginBottom: 2,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#10B981',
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 12,
  },
  stopSelectorSection: {
    marginBottom: 10,
  },
  stopChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  radiusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radiusChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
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
  viewModeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  viewModeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
  },
  refreshBtn: {
    padding: 6,
  },
  mapContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    height: 420,
    position: 'relative',
    marginBottom: 16,
  },
  mapView: {
    flex: 1,
    width: '100%',
  },
  mapBizCard: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    borderRadius: 14,
  },
  mapBizRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mapBizImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: '#0F172A',
  },
  mapBizBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  mapBizIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapHintBanner: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  browseAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
});
