// apps/mobile/src/app/(app)/explore/index.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Platform,
  Image,
  ListRenderItem,
  Linking,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../../providers/ThemeProvider';
import { Typography } from '../../../components/ui/Typography';
import { GlobalBackground } from '../../../components/ui/GlobalBackground';
import { EmptyState } from '../../../components/ui/EmptyState';
import AppIcon from '../../../components/common/AppIcon';
import { BusinessCard } from '../../../components/local';
import {
  useNearbyBusinesses,
  useDestinationBusinesses,
  useMasterDestinations,
} from '../../../hooks/useLocal';
import { useMyTrips } from '../../../hooks/useTrips';
import { Business } from '../../../types/local.types';
import { appAlert } from '../../../utils/dialog';
import { haptics } from '../../../utils/haptics';
import { formatAmount } from '../../../utils/formatters';
import {
  ExploreHeader,
  ExploreSearchBar,
  ExploreCityPicker,
  ExploreFilterModal,
  FilterState,
  matchesCategory,
  getBusinessDistanceKm,
  getBusinessPriceMinor,
} from './components';

// Default fallback coordinates: Goa (15.2993, 74.1240)
const DEFAULT_COORDS = { lat: 15.2993, lng: 74.124 };

const DEFAULT_FILTERS: FilterState = {
  category: 'all',
  radiusKm: 25,
  sortBy: 'recommended',
  rating: 'all',
  priceRange: 'all',
  verifiedOnly: false,
  instantOnly: false,
};

/** Cross-platform location fetcher (Native Expo Location + Web Geolocation) */
async function fetchUserLocation(): Promise<{
  lat: number;
  lng: number;
} | null> {
  try {
    if (
      Platform.OS === 'web' &&
      typeof navigator !== 'undefined' &&
      navigator.geolocation
    ) {
      return await new Promise(resolve => {
        navigator.geolocation.getCurrentPosition(
          pos =>
            resolve({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            }),
          () => resolve(null),
          { timeout: 8000, enableHighAccuracy: true },
        );
      });
    }

    if (
      Location &&
      typeof Location.requestForegroundPermissionsAsync === 'function'
    ) {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (
        status === 'granted' &&
        typeof Location.getCurrentPositionAsync === 'function'
      ) {
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (loc?.coords) {
          return { lat: loc.coords.latitude, lng: loc.coords.longitude };
        }
      }
    }
  } catch (err) {
    console.log('Location detection failed, using fallback', err);
  }
  return null;
}

export interface TripPrefillContext {
  tripId: string;
  title: string;
  city?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: string;
}

export function extractTripPrefillParams(trip: any): TripPrefillContext | null {
  if (!trip) return null;
  const tripId = trip._id || trip.id;
  if (!tripId) return null;
  const rawCity =
    trip.destination?.city ||
    trip.destination?.name ||
    trip.city ||
    (typeof trip.destination === 'string'
      ? trip.destination.split(',')[0].trim()
      : undefined);
  const startRaw = trip.startDate || trip.dates?.startDate;
  const endRaw = trip.endDate || trip.dates?.endDate;
  const membersCount = Array.isArray(trip.members)
    ? trip.members.length
    : trip.memberCount || trip.guestsCount;

  return {
    tripId: String(tripId),
    title: trip.title || trip.name || 'Trip',
    city: rawCity ? String(rawCity).trim() : undefined,
    checkIn: startRaw ? String(startRaw).slice(0, 10) : undefined,
    checkOut: endRaw ? String(endRaw).slice(0, 10) : undefined,
    guests: membersCount ? String(membersCount) : undefined,
  };
}

export default function ExploreScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { data: myTripsData } = useMyTrips();
  const userTrips = useMemo(() => {
    const raw =
      myTripsData?.pages?.flatMap((p: any) => p?.trips || []) ||
      (myTripsData as any)?.trips ||
      [];
    return Array.isArray(raw) ? raw.slice(0, 8) : [];
  }, [myTripsData]);
  const [activeTripContext, setActiveTripContext] =
    useState<TripPrefillContext | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeMode, setActiveMode] = useState<'nearby' | 'destination'>(
    'nearby',
  );
  const [selectedCity, setSelectedCity] = useState<string>('Goa');

  // Filter State
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // User Location State
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [isLiveGPS, setIsLiveGPS] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Auto-detect GPS location on mount
  useEffect(() => {
    let isMounted = true;
    setIsLocating(true);
    fetchUserLocation().then(coords => {
      if (!isMounted) return;
      setIsLocating(false);
      if (coords) {
        setUserCoords(coords);
        setIsLiveGPS(true);
        setActiveMode('nearby');
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleRequestGPS = useCallback(async () => {
    haptics.medium();
    setIsLocating(true);
    const coords = await fetchUserLocation();
    setIsLocating(false);
    if (coords) {
      setUserCoords(coords);
      setIsLiveGPS(true);
      setActiveMode('nearby');
    } else {
      appAlert(
        'GPS Location',
        'Could not access current GPS coordinates. Showing spots in default location (Goa), or explore by popular destination cities.',
      );
      if (!userCoords) {
        setUserCoords(DEFAULT_COORDS);
      }
      setActiveMode('nearby');
    }
  }, [userCoords]);

  const effectiveCoords = userCoords || DEFAULT_COORDS;

  // --- Nearby businesses (GPS mode) ---
  const {
    data: nearbyBusinesses = [],
    isLoading: isLoadingNearby,
    refetch: refetchNearby,
  } = useNearbyBusinesses(
    activeMode === 'nearby' ? effectiveCoords.lat : undefined,
    activeMode === 'nearby' ? effectiveCoords.lng : undefined,
    filters.radiusKm,
  );

  // --- Destination businesses (City mode) ---
  const {
    data: destBusinesses = [],
    isLoading: isLoadingDest,
    refetch: refetchDest,
  } = useDestinationBusinesses(
    activeMode === 'destination' ? selectedCity : undefined,
    'India',
  );

  const { data: destinations = [] } = useMasterDestinations();

  const activeList: Business[] = useMemo(() => {
    const list = activeMode === 'nearby' ? nearbyBusinesses : destBusinesses;
    return Array.isArray(list) ? list : [];
  }, [activeMode, nearbyBusinesses, destBusinesses]);

  // Filter & Sort Logic
  const displayBusinesses = useMemo(() => {
    let items = [...activeList];

    // 1. Text Search Filter (name, city, address, category, description)
    const query = debouncedQuery.trim().toLowerCase();
    if (query.length > 0) {
      items = items.filter(
        b =>
          b.businessName?.toLowerCase().includes(query) ||
          b.city?.toLowerCase().includes(query) ||
          b.category?.toLowerCase().includes(query) ||
          b.address?.toLowerCase().includes(query) ||
          b.description?.toLowerCase().includes(query),
      );
    }

    // 2. Category Filter (Family & Synonym Aware)
    if (filters.category && filters.category !== 'all') {
      items = items.filter(b => matchesCategory(b.category, filters.category));
    }

    // 3. Distance Radius Filter (in Nearby mode)
    if (activeMode === 'nearby') {
      items = items.filter(b => {
        const dist = getBusinessDistanceKm(b, effectiveCoords);
        if (dist === null) return true;
        return dist <= filters.radiusKm;
      });
    }

    // 4. Verified Only Filter
    if (filters.verifiedOnly) {
      items = items.filter(
        b => (b.verificationStatus || '').toUpperCase() === 'VERIFIED',
      );
    }

    // 5. Instant Confirmation Filter
    if (filters.instantOnly) {
      items = items.filter(
        b =>
          (b.priceMinor && b.priceMinor > 0) ||
          (b.services && b.services.length > 0),
      );
    }

    // 6. Minimum Rating Filter
    if (filters.rating === '4.0') {
      items = items.filter(b => (b.rating || 0) >= 4.0);
    } else if (filters.rating === '4.5') {
      items = items.filter(b => (b.rating || 0) >= 4.5);
    }

    // 7. Price Budget Filter
    if (filters.priceRange !== 'all') {
      items = items.filter(b => {
        const priceMinor = getBusinessPriceMinor(b);
        if (priceMinor === null) return true;
        const price = priceMinor / 100;
        if (filters.priceRange === 'budget') return price <= 2000;
        if (filters.priceRange === 'mid') return price > 2000 && price <= 5000;
        if (filters.priceRange === 'luxury') return price > 5000;
        return true;
      });
    }

    // 8. Sorting Pipeline
    if (filters.sortBy === 'rating') {
      items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (filters.sortBy === 'distance' && activeMode === 'nearby') {
      items.sort((a, b) => {
        const distA = getBusinessDistanceKm(a, effectiveCoords) ?? 9999;
        const distB = getBusinessDistanceKm(b, effectiveCoords) ?? 9999;
        return distA - distB;
      });
    } else if (filters.sortBy === 'price_asc') {
      items.sort((a, b) => {
        const pA = getBusinessPriceMinor(a) ?? 9999999;
        const pB = getBusinessPriceMinor(b) ?? 9999999;
        return pA - pB;
      });
    } else if (filters.sortBy === 'price_desc') {
      items.sort((a, b) => {
        const pA = getBusinessPriceMinor(a) ?? 0;
        const pB = getBusinessPriceMinor(b) ?? 0;
        return pB - pA;
      });
    } else {
      // 'recommended' - sponsored first, then rating
      items.sort((a, b) => {
        if (a.isSponsored && !b.isSponsored) return -1;
        if (!a.isSponsored && b.isSponsored) return 1;
        return (b.rating || 0) - (a.rating || 0);
      });
    }

    return items;
  }, [activeList, debouncedQuery, filters, activeMode, effectiveCoords]);

  // Active filter count calculation
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.category !== 'all') count++;
    if (filters.radiusKm !== 25) count++;
    if (filters.sortBy !== 'recommended') count++;
    if (filters.rating !== 'all') count++;
    if (filters.priceRange !== 'all') count++;
    if (filters.verifiedOnly) count++;
    if (filters.instantOnly) count++;
    return count;
  }, [filters]);

  const handleResetFilters = useCallback(() => {
    haptics.success();
    setFilters(DEFAULT_FILTERS);
    setSearchQuery('');
  }, []);

  const isLoading = activeMode === 'nearby' ? isLoadingNearby : isLoadingDest;

  const onRefresh = useCallback(async () => {
    if (activeMode === 'nearby') {
      await refetchNearby();
    } else {
      await refetchDest();
    }
  }, [activeMode, refetchNearby, refetchDest]);

  // Spotlight Picks (Curated > 4.5 rating)
  const spotlightPicks = useMemo(() => {
    return activeList
      .filter(
        b => (b.rating || 0) >= 4.5 && b.verificationStatus === 'VERIFIED',
      )
      .slice(0, 5);
  }, [activeList]);

  // Key extractor
  const keyExtractor = useCallback((item: Business, index: number) => {
    return item?.id || `biz-${index}`;
  }, []);

  const buildBusinessRoute = useCallback(
    (businessId: string) => {
      if (!activeTripContext) {
        return `/(app)/explore/business/${businessId}`;
      }
      const qp = new URLSearchParams();
      qp.set('tripId', activeTripContext.tripId);
      if (activeTripContext.checkIn)
        qp.set('checkIn', activeTripContext.checkIn);
      if (activeTripContext.checkOut)
        qp.set('checkOut', activeTripContext.checkOut);
      if (activeTripContext.guests) qp.set('guests', activeTripContext.guests);
      return `/(app)/explore/business/${businessId}?${qp.toString()}`;
    },
    [activeTripContext],
  );

  // Card render item
  const renderBusinessItem: ListRenderItem<Business> = useCallback(
    ({ item }) => {
      if (!item) return null;
      return (
        <View style={styles.cardWrapper}>
          <BusinessCard
            business={item}
            onPress={() => {
              haptics.light();
              router.push(buildBusinessRoute(item.id) as any);
            }}
            showDistance={activeMode === 'nearby'}
          />
        </View>
      );
    },
    [activeMode, buildBusinessRoute],
  );

  // List Header Component
  const renderListHeader = useMemo(() => {
    return (
      <View style={styles.listHeaderContainer}>
        {/* Destination City Carousel (in Destination Mode) */}
        {activeMode === 'destination' && (
          <ExploreCityPicker
            selectedCity={selectedCity}
            onSelectCity={setSelectedCity}
            destinations={destinations as any[]}
          />
        )}

        {/* Curated Spotlight Carousel (when not actively searching) */}
        {!debouncedQuery.trim() && spotlightPicks.length >= 2 && (
          <View style={styles.spotlightSection}>
            <View style={styles.spotlightHeader}>
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
              >
                <AppIcon name="award" size={14} color="#F59E0B" />
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{
                    color: theme.isDark ? '#F8FAFC' : '#0F172A',
                    fontSize: 12,
                    letterSpacing: 0.3,
                    textTransform: 'uppercase',
                  }}
                >
                  Curated Sanctuaries
                </Typography>
              </View>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textTertiary, fontSize: 11 }}
              >
                Top Rated Picks
              </Typography>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.spotlightList}
            >
              {spotlightPicks.map(spot => {
                const cover =
                  spot.media?.find(
                    m =>
                      m.mediaType === 'cover' ||
                      m.moderationStatus === 'APPROVED',
                  )?.url ||
                  spot.media?.[0]?.url ||
                  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800';

                const priceDisplay = spot.priceMinor
                  ? formatAmount(spot.priceMinor / 100, spot.currency || 'INR')
                  : 'Best Rates';

                return (
                  <TouchableOpacity
                    key={spot.id}
                    activeOpacity={0.9}
                    onPress={() => {
                      haptics.light();
                      router.push(buildBusinessRoute(spot.id) as any);
                    }}
                    style={[
                      styles.spotlightCard,
                      {
                        borderColor: theme.isDark
                          ? 'rgba(255,255,255,0.12)'
                          : 'rgba(0,0,0,0.08)',
                      },
                    ]}
                  >
                    <Image
                      source={{ uri: cover }}
                      style={styles.spotlightImage}
                      resizeMode="cover"
                    />
                    <LinearGradient
                      colors={[
                        'rgba(0,0,0,0.4)',
                        'transparent',
                        'rgba(0,0,0,0.85)',
                      ]}
                      style={StyleSheet.absoluteFill}
                    />

                    <View style={styles.spotlightTopPill}>
                      <AppIcon name="star" size={10} color="#FBBF24" />
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={{
                          color: '#FFFFFF',
                          fontSize: 10,
                          marginLeft: 3,
                        }}
                      >
                        {(spot.rating || 4.8).toFixed(1)}
                      </Typography>
                    </View>

                    <View style={styles.spotlightBottom}>
                      <Typography
                        variant="caption"
                        weight="bold"
                        numberOfLines={1}
                        style={styles.spotlightTitle}
                      >
                        {spot.businessName}
                      </Typography>
                      <View style={styles.spotlightMetaRow}>
                        <Typography
                          variant="caption"
                          style={styles.spotlightCity}
                        >
                          📍 {spot.city}
                        </Typography>
                        <Typography
                          variant="caption"
                          weight="bold"
                          style={styles.spotlightPrice}
                        >
                          {priceDisplay}
                        </Typography>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Section Header */}
        <View style={styles.feedSectionHeader}>
          <Typography
            variant="caption"
            weight="bold"
            style={{
              color: theme.isDark ? '#F8FAFC' : '#0F172A',
              fontSize: 13,
              letterSpacing: 0.3,
              textTransform: 'uppercase',
            }}
          >
            {activeMode === 'nearby'
              ? `Places Nearby (${displayBusinesses.length})`
              : `Verified in ${selectedCity} (${displayBusinesses.length})`}
          </Typography>

          {displayBusinesses.length > 0 && (
            <Typography
              variant="caption"
              style={{ color: theme.colors.textTertiary, fontSize: 11 }}
            >
              {filters.sortBy === 'rating'
                ? 'Highest Rated First'
                : filters.sortBy === 'price_asc'
                  ? 'Lowest Price First'
                  : filters.sortBy === 'price_desc'
                    ? 'Highest Price First'
                    : filters.sortBy === 'distance'
                      ? 'Nearest First'
                      : 'Recommended'}
            </Typography>
          )}
        </View>
      </View>
    );
  }, [
    activeMode,
    selectedCity,
    destinations,
    debouncedQuery,
    spotlightPicks,
    theme,
    displayBusinesses.length,
    filters.sortBy,
  ]);

  // Empty state component
  const renderEmptyState = useMemo(() => {
    if (isLoading) return null;
    return (
      <EmptyState
        icon="search"
        title={`No verified places found${
          activeMode === 'nearby'
            ? ` within ${filters.radiusKm} km`
            : ` in ${selectedCity}`
        }`}
        description="Try adjusting your filter criteria or expanding the distance radius to discover more places."
        actionLabel="Reset All Filters"
        onAction={handleResetFilters}
      />
    );
  }, [
    isLoading,
    activeMode,
    filters.radiusKm,
    selectedCity,
    handleResetFilters,
  ]);

  return (
    <View style={styles.container}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <GlobalBackground />
      </View>
      <View
        style={[
          styles.contentWrapper,
          {
            paddingTop: insets.top + (Platform.OS === 'web' ? 16 : 6),
          },
        ]}
      >
        {/* ── 1. Top Executive Navigation & Headline ── */}
        <ExploreHeader
          activeMode={activeMode}
          onSelectMode={setActiveMode}
          isLiveGPS={isLiveGPS}
          onRefreshGPS={handleRequestGPS}
          isLocating={isLocating}
        />

        {/* ── 2. Search Bar + Filter Modal Trigger + Category Strip ── */}
        <ExploreSearchBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeMode={activeMode}
          selectedCity={selectedCity}
          filters={filters}
          onUpdateFilters={setFilters}
          onOpenFilterModal={() => setIsFilterModalOpen(true)}
          activeFilterCount={activeFilterCount}
          onResetFilters={handleResetFilters}
          onCalibrateLocation={handleRequestGPS}
          isLocating={isLocating}
        />

        {/* ── 2b. Plan for Trip Quick Selector ── */}
        {userTrips.length > 0 ? (
          <View style={styles.planForTripWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.planForTripScroll}
            >
              <View style={styles.planLabelPill}>
                <AppIcon
                  name="briefcase"
                  size={12}
                  color={theme.colors.accent}
                />
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: theme.colors.accent, fontSize: 11 }}
                >
                  Plan for Trip
                </Typography>
              </View>
              {userTrips.map((trip: any) => {
                const prefill = extractTripPrefillParams(trip);
                if (!prefill) return null;
                const isSelected = activeTripContext?.tripId === prefill.tripId;
                return (
                  <TouchableOpacity
                    key={prefill.tripId}
                    activeOpacity={0.8}
                    onPress={() => {
                      haptics.selection();
                      if (isSelected) {
                        setActiveTripContext(null);
                      } else {
                        setActiveTripContext(prefill);
                        if (prefill.city) {
                          setSelectedCity(prefill.city);
                          setActiveMode('destination');
                        }
                      }
                    }}
                    style={[
                      styles.planTripChip,
                      {
                        backgroundColor: isSelected
                          ? theme.colors.accent
                          : theme.colors.surface,
                        borderColor: isSelected
                          ? theme.colors.accent
                          : theme.colors.border,
                      },
                    ]}
                  >
                    <Typography
                      variant="caption"
                      weight={isSelected ? 'bold' : 'medium'}
                      style={{
                        color: isSelected
                          ? theme.colors.accentOn
                          : theme.colors.textPrimary,
                        fontSize: 11,
                      }}
                    >
                      {prefill.title}
                      {prefill.city ? ` · ${prefill.city}` : ''}
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        {/* ── 3. Virtualized Feed (60 FPS FlatList) ── */}
        <FlatList<Business>
          data={displayBusinesses}
          keyExtractor={keyExtractor}
          renderItem={renderBusinessItem}
          initialNumToRender={4}
          maxToRenderPerBatch={4}
          windowSize={5}
          removeClippedSubviews={Platform.OS !== 'web'}
          ListHeaderComponent={renderListHeader}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={onRefresh}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
            />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.feedContent,
            { paddingBottom: insets.bottom + 90 },
          ]}
        />

        {/* ── 4. Clean Floating "View on Map" Pill ── */}
        {displayBusinesses.length > 0 && (
          <View style={styles.floatingMapPillWrapper} pointerEvents="box-none">
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => {
                haptics.medium();
                const first = displayBusinesses[0];
                const lat =
                  first?.latitude ?? (first?.location as any)?.latitude;
                const lng =
                  first?.longitude ?? (first?.location as any)?.longitude;
                if (lat && lng) {
                  Linking.openURL(`https://maps.google.com/?q=${lat},${lng}`);
                } else {
                  appAlert(
                    'Map Explorer',
                    `Viewing ${displayBusinesses.length} verified spots in ${selectedCity}.`,
                  );
                }
              }}
              style={[
                styles.floatingMapPill,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.borderLight,
                  bottom: insets.bottom + 16,
                },
              ]}
            >
              <AppIcon name="map" size={15} color={theme.colors.primary} />
              <Typography
                variant="caption"
                weight="bold"
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: 13,
                  marginLeft: 6,
                  marginRight: 4,
                }}
              >
                View on map
              </Typography>
              <AppIcon
                name="chevron-right"
                size={14}
                color={theme.colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
        )}

        {/* ── 5. Comprehensive Filter Modal ── */}
        <ExploreFilterModal
          visible={isFilterModalOpen}
          onClose={() => setIsFilterModalOpen(false)}
          filters={filters}
          onUpdateFilters={setFilters}
          onResetFilters={handleResetFilters}
          isNearbyMode={activeMode === 'nearby'}
          resultsCount={displayBusinesses.length}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  contentWrapper: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  feedContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  listHeaderContainer: {
    paddingBottom: 6,
  },
  cardWrapper: {
    marginBottom: 14,
  },
  spotlightSection: {
    marginVertical: 10,
  },
  spotlightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  spotlightList: {
    gap: 12,
    paddingVertical: 2,
  },
  spotlightCard: {
    width: 220,
    height: 140,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
  },
  spotlightImage: {
    width: '100%',
    height: '100%',
  },
  spotlightTopPill: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 12,
  },
  spotlightBottom: {
    position: 'absolute',
    bottom: 8,
    left: 10,
    right: 10,
  },
  spotlightTitle: {
    color: '#FFFFFF',
    fontSize: 13,
  },
  spotlightMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  spotlightCity: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
  },
  spotlightPrice: {
    color: '#34D399',
    fontSize: 11,
  },
  feedSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 8,
  },
  floatingMapPillWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    zIndex: 90,
  },
  floatingMapPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  planForTripWrap: {
    paddingVertical: 6,
  },
  planForTripScroll: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  planLabelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  planTripChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
});
