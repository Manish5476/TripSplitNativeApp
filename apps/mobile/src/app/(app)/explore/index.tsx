// apps/mobile/src/app/(app)/explore/index.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  Platform,
  ActivityIndicator,
  Alert,
  Image,
  ListRenderItem,
  Linking,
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
import { BusinessCard, CategoryFilterBar } from '../../../components/local';
import {
  useNearbyBusinesses,
  useDestinationBusinesses,
  useMasterDestinations,
} from '../../../hooks/useLocal';
import { BusinessCategory, Business } from '../../../types/local.types';
import { haptics } from '../../../utils/haptics';
import { formatAmount } from '../../../utils/formatters';

// Default fallback coordinates: Goa (15.2993, 74.1240)
const DEFAULT_COORDS = { lat: 15.2993, lng: 74.124 };
const RADIUS_OPTIONS = [5, 15, 25, 50];

type SortOption = 'recommended' | 'rating' | 'distance' | 'price';

const DESTINATION_IMAGES: Record<string, string> = {
  Goa: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400&auto=format&fit=crop&q=80',
  Manali:
    'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400&auto=format&fit=crop&q=80',
  Jaipur:
    'https://images.unsplash.com/photo-1603262110263-fb010d6e59d4?w=400&auto=format&fit=crop&q=80',
  Munnar:
    'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=400&auto=format&fit=crop&q=80',
  Udaipur:
    'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=400&auto=format&fit=crop&q=80',
  Rishikesh:
    'https://images.unsplash.com/photo-1596706972412-f04c63ee005b?w=400&auto=format&fit=crop&q=80',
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

export default function ExploreScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    BusinessCategory | undefined
  >();
  const [activeMode, setActiveMode] = useState<'nearby' | 'destination'>(
    'nearby',
  );
  const [selectedCity, setSelectedCity] = useState<string>('Goa');
  const [radiusKm, setRadiusKm] = useState<number>(25);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);

  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [isLiveGPS, setIsLiveGPS] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  // Debounce search query by 180ms to avoid UI stutter on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Auto-detect location on initial mount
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
      Alert.alert(
        'GPS Location',
        'Could not access current GPS coordinates. Showing spots in default location (Goa), or explore by popular destination cities.',
      );
      if (!userCoords) {
        setUserCoords(DEFAULT_COORDS);
      }
      setActiveMode('nearby');
    }
  }, [userCoords]);

  // Coordinates to query: user's live coordinates, or fallback coordinates
  const effectiveCoords = userCoords || DEFAULT_COORDS;

  // --- Nearby businesses (GPS mode) ---
  const {
    data: nearbyBusinesses = [],
    isLoading: isLoadingNearby,
    refetch: refetchNearby,
  } = useNearbyBusinesses(
    activeMode === 'nearby' ? effectiveCoords.lat : undefined,
    activeMode === 'nearby' ? effectiveCoords.lng : undefined,
    radiusKm,
    selectedCategory,
  );

  // --- Destination businesses (City mode) ---
  const {
    data: destBusinesses = [],
    isLoading: isLoadingDest,
    refetch: refetchDest,
  } = useDestinationBusinesses(
    activeMode === 'destination' ? selectedCity : undefined,
    'India',
    selectedCategory,
  );

  const { data: destinations = [] } = useMasterDestinations();

  // Partition active lists according to user's selected mode
  const activeList: Business[] = useMemo(() => {
    const list = activeMode === 'nearby' ? nearbyBusinesses : destBusinesses;
    return Array.isArray(list) ? list : [];
  }, [activeMode, nearbyBusinesses, destBusinesses]);

  // Filtered & Sorted Businesses
  const displayBusinesses = useMemo(() => {
    let items = [...activeList];

    // Search filter (debounced)
    const query = debouncedQuery.trim().toLowerCase();
    if (query.length > 0) {
      items = items.filter(
        b =>
          b.businessName?.toLowerCase().includes(query) ||
          b.city?.toLowerCase().includes(query) ||
          b.category?.toLowerCase().includes(query) ||
          b.address?.toLowerCase().includes(query),
      );
    }

    // Verified only filter
    if (verifiedOnly) {
      items = items.filter(
        b => (b.verificationStatus || '').toUpperCase() === 'VERIFIED',
      );
    }

    // Sorting
    if (sortBy === 'rating') {
      items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'distance' && activeMode === 'nearby') {
      items.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
    } else if (sortBy === 'price') {
      const getBizPrice = (b: Business) => {
        if (b.priceMinor && b.priceMinor > 0) return b.priceMinor;
        if (b.services && b.services.length > 0) {
          const prices = b.services
            .map(s => s.basePriceMinor ?? s.priceMinor)
            .filter((p): p is number => typeof p === 'number' && p > 0);
          if (prices.length > 0) return Math.min(...prices);
        }
        return 99999999;
      };
      items.sort((a, b) => getBizPrice(a) - getBizPrice(b));
    }

    return items;
  }, [activeList, debouncedQuery, verifiedOnly, sortBy, activeMode]);

  // Curated spotlight picks (top 5 rated / sponsored places)
  const spotlightPicks = useMemo(() => {
    if (activeList.length < 2) return [];
    return [...activeList]
      .sort((a, b) => {
        if (a.isSponsored && !b.isSponsored) return -1;
        if (!a.isSponsored && b.isSponsored) return 1;
        return (b.rating || 4.8) - (a.rating || 4.8);
      })
      .slice(0, 5);
  }, [activeList]);

  const isLoading = activeMode === 'nearby' ? isLoadingNearby : isLoadingDest;

  const onRefresh = useCallback(() => {
    if (activeMode === 'nearby') {
      refetchNearby();
    } else {
      refetchDest();
    }
  }, [activeMode, refetchNearby, refetchDest]);

  const keyExtractor = useCallback((item: Business) => item.id, []);

  const renderBusinessItem: ListRenderItem<Business> = useCallback(
    ({ item }) => (
      <BusinessCard
        business={item}
        showDistance={activeMode === 'nearby'}
        onPress={() => router.push(`/(app)/explore/business/${item.id}` as any)}
      />
    ),
    [activeMode],
  );

  // ── HEADER COMPONENT FOR FLATLIST (Virtualization optimized) ───────
  const renderListHeader = useMemo(() => {
    return (
      <View>
        {/* ── DESTINATIONS CAROUSEL (IN DESTINATION MODE) ─────────────── */}
        {activeMode === 'destination' && (
          <View style={styles.destCarouselSection}>
            <View style={styles.sectionHeaderRow}>
              <Typography
                variant="caption"
                weight="bold"
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: 12,
                  letterSpacing: 0.4,
                  textTransform: 'uppercase',
                }}
              >
                Featured Destinations
              </Typography>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textTertiary, fontSize: 11 }}
              >
                India
              </Typography>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.destCardsList}
            >
              {destinations.map((d: any) => {
                const isSelected =
                  selectedCity.toLowerCase() === d.city.toLowerCase();
                const cityImg =
                  DESTINATION_IMAGES[d.city] ||
                  'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400';

                return (
                  <TouchableOpacity
                    key={d.city}
                    activeOpacity={0.88}
                    onPress={() => {
                      haptics.selection();
                      setSelectedCity(d.city);
                    }}
                    style={[
                      styles.destCard,
                      isSelected && [
                        styles.destCardActive,
                        { borderColor: theme.colors.primary },
                      ],
                    ]}
                  >
                    <Image
                      source={{ uri: cityImg }}
                      style={styles.destCardImage}
                      resizeMode="cover"
                    />
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.85)']}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.destCardOverlay}>
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={styles.destCardTitle}
                      >
                        {d.city}
                      </Typography>
                      {d.businessCount !== undefined && (
                        <Typography
                          variant="caption"
                          style={styles.destCardCount}
                        >
                          {d.businessCount} places
                        </Typography>
                      )}
                    </View>
                    {isSelected && (
                      <View
                        style={[
                          styles.destCardCheck,
                          { backgroundColor: theme.colors.primary },
                        ]}
                      >
                        <AppIcon name="check" size={10} color="#FFFFFF" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* ── NEARBY RADIUS BAR (IN NEARBY MODE) ──────────────────────── */}
        {activeMode === 'nearby' && (
          <View style={styles.nearbyContextBar}>
            <View style={styles.nearbyTextRow}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  flex: 1,
                }}
              >
                {isLocating ? (
                  <ActivityIndicator
                    size="small"
                    color={theme.colors.primary}
                  />
                ) : (
                  <AppIcon
                    name="navigation"
                    size={13}
                    color={isLiveGPS ? '#10B981' : theme.colors.primary}
                  />
                )}
                <Typography
                  variant="caption"
                  weight="medium"
                  numberOfLines={1}
                  style={{
                    color: theme.colors.textSecondary,
                    fontSize: 12,
                    flex: 1,
                  }}
                >
                  {isLiveGPS
                    ? `Within ${radiusKm} km of your device location`
                    : `Within ${radiusKm} km of default location (Goa)`}
                </Typography>
              </View>

              <TouchableOpacity
                onPress={handleRequestGPS}
                style={[
                  styles.refreshLocBtn,
                  {
                    backgroundColor: `${theme.colors.primary}12`,
                    borderColor: `${theme.colors.primary}25`,
                  },
                ]}
                accessibilityLabel="Calibrate GPS location"
              >
                <AppIcon
                  name="refresh-cw"
                  size={11}
                  color={theme.colors.primary}
                  style={{ marginRight: 4 }}
                />
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: theme.colors.primary, fontSize: 11 }}
                >
                  Calibrate
                </Typography>
              </TouchableOpacity>
            </View>

            {/* Radius Chips */}
            <View style={styles.radiusRow}>
              <Typography
                variant="caption"
                style={{
                  color: theme.colors.textTertiary,
                  fontSize: 11,
                  marginRight: 6,
                }}
              >
                Distance:
              </Typography>
              {RADIUS_OPTIONS.map(r => {
                const isSelected = radiusKm === r;
                return (
                  <TouchableOpacity
                    key={r}
                    onPress={() => {
                      haptics.selection();
                      setRadiusKm(r);
                    }}
                    style={[
                      styles.radiusChip,
                      {
                        backgroundColor: isSelected
                          ? theme.colors.primary
                          : theme.colors.surface,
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
                        fontSize: 11,
                      }}
                    >
                      {r} km
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* ── CATEGORY FILTER CAROUSEL ────────────────────────────────── */}
        <CategoryFilterBar
          selectedCategory={selectedCategory}
          onSelectCategory={cat => setSelectedCategory(cat as any)}
        />

        {/* ── QUICK SORT & VERIFIED FILTER PILLS ──────────────────────── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortChipsRow}
        >
          <TouchableOpacity
            onPress={() => {
              haptics.selection();
              setSortBy('recommended');
            }}
            style={[
              styles.sortChip,
              {
                backgroundColor:
                  sortBy === 'recommended'
                    ? `${theme.colors.primary}20`
                    : theme.colors.surface,
                borderColor:
                  sortBy === 'recommended'
                    ? theme.colors.primary
                    : theme.colors.borderLight,
              },
            ]}
          >
            <Typography
              variant="caption"
              weight={sortBy === 'recommended' ? 'bold' : 'normal'}
              style={{
                color:
                  sortBy === 'recommended'
                    ? theme.colors.primary
                    : theme.colors.textSecondary,
                fontSize: 11,
              }}
            >
              ✨ Recommended
            </Typography>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              haptics.selection();
              setSortBy(sortBy === 'rating' ? 'recommended' : 'rating');
            }}
            style={[
              styles.sortChip,
              {
                backgroundColor:
                  sortBy === 'rating'
                    ? `${theme.colors.primary}20`
                    : theme.colors.surface,
                borderColor:
                  sortBy === 'rating'
                    ? theme.colors.primary
                    : theme.colors.borderLight,
              },
            ]}
          >
            <Typography
              variant="caption"
              weight={sortBy === 'rating' ? 'bold' : 'normal'}
              style={{
                color:
                  sortBy === 'rating'
                    ? theme.colors.primary
                    : theme.colors.textSecondary,
                fontSize: 11,
              }}
            >
              ⭐ Top Rated
            </Typography>
          </TouchableOpacity>

          {activeMode === 'nearby' && (
            <TouchableOpacity
              onPress={() => {
                haptics.selection();
                setSortBy(sortBy === 'distance' ? 'recommended' : 'distance');
              }}
              style={[
                styles.sortChip,
                {
                  backgroundColor:
                    sortBy === 'distance'
                      ? `${theme.colors.primary}20`
                      : theme.colors.surface,
                  borderColor:
                    sortBy === 'distance'
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                },
              ]}
            >
              <Typography
                variant="caption"
                weight={sortBy === 'distance' ? 'bold' : 'normal'}
                style={{
                  color:
                    sortBy === 'distance'
                      ? theme.colors.primary
                      : theme.colors.textSecondary,
                  fontSize: 11,
                }}
              >
                📍 Nearest
              </Typography>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => {
              haptics.selection();
              setSortBy(sortBy === 'price' ? 'recommended' : 'price');
            }}
            style={[
              styles.sortChip,
              {
                backgroundColor:
                  sortBy === 'price'
                    ? `${theme.colors.primary}20`
                    : theme.colors.surface,
                borderColor:
                  sortBy === 'price'
                    ? theme.colors.primary
                    : theme.colors.borderLight,
              },
            ]}
          >
            <Typography
              variant="caption"
              weight={sortBy === 'price' ? 'bold' : 'normal'}
              style={{
                color:
                  sortBy === 'price'
                    ? theme.colors.primary
                    : theme.colors.textSecondary,
                fontSize: 11,
              }}
            >
              💰 Best Rates
            </Typography>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              haptics.selection();
              setVerifiedOnly(!verifiedOnly);
            }}
            style={[
              styles.sortChip,
              {
                backgroundColor: verifiedOnly
                  ? 'rgba(16, 185, 129, 0.18)'
                  : theme.colors.surface,
                borderColor: verifiedOnly
                  ? '#10B981'
                  : theme.colors.borderLight,
              },
            ]}
          >
            <Typography
              variant="caption"
              weight={verifiedOnly ? 'bold' : 'normal'}
              style={{
                color: verifiedOnly ? '#10B981' : theme.colors.textSecondary,
                fontSize: 11,
              }}
            >
              🛡️ Verified Only
            </Typography>
          </TouchableOpacity>
        </ScrollView>

        {/* ── CURATED SPOTLIGHT CAROUSEL (IF > 1 SPOTS & NOT SEARCHING) ── */}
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
                    color: theme.colors.textPrimary,
                    fontSize: 12,
                    letterSpacing: 0.3,
                    textTransform: 'uppercase',
                  }}
                >
                  Curated Spotlight
                </Typography>
              </View>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textTertiary, fontSize: 11 }}
              >
                Handpicked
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
                      router.push(`/(app)/explore/business/${spot.id}` as any);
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

                    {/* Top Spotlight Tag */}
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

                    {/* Bottom Details */}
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

        {/* ── ALL BUSINESSES SECTION HEADER ──────────────────────────── */}
        <View style={styles.feedSectionHeader}>
          <Typography
            variant="caption"
            weight="bold"
            style={{
              color: theme.colors.textPrimary,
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
              {sortBy === 'rating'
                ? 'Sorted by Rating'
                : sortBy === 'price'
                  ? 'Lowest Price First'
                  : sortBy === 'distance'
                    ? 'Nearest First'
                    : 'Recommended'}
            </Typography>
          )}
        </View>
      </View>
    );
  }, [
    activeMode,
    destinations,
    selectedCity,
    theme,
    isLocating,
    isLiveGPS,
    radiusKm,
    handleRequestGPS,
    selectedCategory,
    sortBy,
    verifiedOnly,
    debouncedQuery,
    spotlightPicks,
    displayBusinesses.length,
  ]);

  // ── EMPTY STATE COMPONENT FOR FLATLIST ─────────────────────────────
  const renderEmptyState = useMemo(() => {
    if (isLoading) return null;
    return (
      <EmptyState
        icon="search"
        title={`No verified places found${
          activeMode === 'nearby'
            ? ` within ${radiusKm} km`
            : ` in ${selectedCity}`
        }`}
        description={
          activeMode === 'nearby' && radiusKm < 50
            ? `Try expanding the search radius to 50 km or switch to popular destinations like Goa or Manali.`
            : 'Try clearing your search query or choosing another destination or category.'
        }
        actionLabel={
          activeMode === 'nearby' && radiusKm < 50
            ? 'Expand Radius to 50 km'
            : activeMode === 'destination' && selectedCity !== 'Goa'
              ? 'Explore Goa (42 places)'
              : 'Reset All Filters'
        }
        onAction={() => {
          haptics.selection();
          if (activeMode === 'nearby' && radiusKm < 50) {
            setRadiusKm(50);
          } else if (activeMode === 'destination' && selectedCity !== 'Goa') {
            setSelectedCity('Goa');
            setSelectedCategory(undefined);
            setSearchQuery('');
          } else {
            setSelectedCategory(undefined);
            setSearchQuery('');
            setSortBy('recommended');
            setVerifiedOnly(false);
            if (activeMode === 'nearby') setRadiusKm(25);
          }
        }}
      />
    );
  }, [isLoading, activeMode, radiusKm, selectedCity]);

  return (
    <GlobalBackground>
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + (Platform.OS === 'web' ? 16 : 6) },
        ]}
      >
        {/* ── TOP HEADER ──────────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {router.canGoBack() && (
              <TouchableOpacity
                onPress={() => {
                  haptics.light();
                  router.back();
                }}
                style={[
                  styles.backBtn,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
                accessibilityLabel="Go back"
              >
                <AppIcon
                  name="arrow-left"
                  size={18}
                  color={theme.colors.textPrimary}
                />
              </TouchableOpacity>
            )}
            <View style={{ flex: 1 }}>
              <Typography
                variant="caption"
                weight="bold"
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: 11,
                  letterSpacing: 4,
                  textTransform: 'uppercase',
                  marginBottom: 2,
                }}
              >
                TIDE / TRACK · EXPLORE
              </Typography>
              <Typography
                variant="h2"
                weight="bold"
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: 22,
                  letterSpacing: -0.3,
                }}
              >
                Find your next quiet path.
              </Typography>
              <Typography
                variant="caption"
                style={{
                  color: theme.colors.textSecondary,
                  marginTop: 2,
                  fontSize: 12,
                }}
              >
                Coastal trails, slower days, a clearer you.
              </Typography>
            </View>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => {
                haptics.light();
                router.push('/(app)/bookings' as any);
              }}
              style={[
                styles.iconButton,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
              accessibilityLabel="View bookings"
            >
              <AppIcon
                name="calendar"
                size={17}
                color={theme.colors.textPrimary}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                haptics.light();
                router.push('/(app)/explore/compare' as any);
              }}
              style={[
                styles.iconButton,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
              accessibilityLabel="Compare options"
            >
              <AppIcon
                name="columns"
                size={17}
                color={theme.colors.textPrimary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── MODE SWITCHER (HERO CONTROLLER) ─────────────────────────── */}
        <View style={styles.modeSwitcherContainer}>
          <View
            style={[
              styles.segmentedBar,
              {
                backgroundColor: theme.isDark
                  ? 'rgba(255,255,255,0.06)'
                  : 'rgba(0,0,0,0.04)',
                borderColor: theme.colors.borderLight,
              },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                haptics.selection();
                setActiveMode('nearby');
              }}
              style={[
                styles.segmentTab,
                activeMode === 'nearby' && [
                  styles.segmentTabActive,
                  {
                    backgroundColor: theme.colors.primary,
                    shadowColor: theme.colors.primary,
                  },
                ],
              ]}
            >
              <AppIcon
                name="navigation"
                size={13}
                color={
                  activeMode === 'nearby'
                    ? theme.colors.textInverse
                    : theme.colors.textSecondary
                }
                style={{ marginRight: 6 }}
              />
              <Typography
                variant="caption"
                weight="bold"
                style={{
                  color:
                    activeMode === 'nearby'
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                  fontSize: 12,
                }}
              >
                Near Me (GPS)
              </Typography>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                haptics.selection();
                setActiveMode('destination');
              }}
              style={[
                styles.segmentTab,
                activeMode === 'destination' && [
                  styles.segmentTabActive,
                  {
                    backgroundColor: theme.colors.primary,
                    shadowColor: theme.colors.primary,
                  },
                ],
              ]}
            >
              <AppIcon
                name="map-pin"
                size={13}
                color={
                  activeMode === 'destination'
                    ? theme.colors.textInverse
                    : theme.colors.textSecondary
                }
                style={{ marginRight: 6 }}
              />
              <Typography
                variant="caption"
                weight="bold"
                style={{
                  color:
                    activeMode === 'destination'
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                  fontSize: 12,
                }}
              >
                Top Destinations
              </Typography>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── LUXURY SEARCH BAR ───────────────────────────────────────── */}
        <View style={styles.searchContainer}>
          <View
            style={[
              styles.searchBar,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <AppIcon
              name="search"
              size={17}
              color={theme.colors.textTertiary}
            />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={
                activeMode === 'nearby'
                  ? 'Search hotels, cafes, bikes, or activities nearby...'
                  : `Search stays, dining, or spots in ${selectedCity}...`
              }
              placeholderTextColor={theme.colors.textTertiary}
              style={[styles.searchInput, { color: theme.colors.textPrimary }]}
            />
            {searchQuery.trim().length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  haptics.light();
                  setSearchQuery('');
                }}
                style={styles.clearBtn}
              >
                <AppIcon name="x" size={15} color={theme.colors.textTertiary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* ── VIRTUALIZED FEED (FLATLIST FOR 60FPS SMOOTH RENDERING) ──── */}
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
            <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.feedContent,
            { paddingBottom: insets.bottom + 110 },
          ]}
        />

        {/* Floating "View on map >" Pill (Image 3 Signature Element) */}
        <View style={styles.floatingMapPillWrapper} pointerEvents="box-none">
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => {
              haptics.medium();
              if (displayBusinesses[0]?.latitude && displayBusinesses[0]?.longitude) {
                Linking.openURL(
                  `https://maps.google.com/?q=${displayBusinesses[0].latitude},${displayBusinesses[0].longitude}`,
                );
              } else {
                Alert.alert(
                  'Map Explorer',
                  `Viewing ${displayBusinesses.length} verified spots in ${selectedCity}.`,
                );
              }
            }}
            style={[
              styles.floatingMapPill,
              {
                backgroundColor: theme.isDark ? '#1C241E' : '#FFFFFF',
                borderColor: theme.isDark
                  ? 'rgba(255,255,255,0.15)'
                  : 'rgba(0,0,0,0.1)',
                bottom: insets.bottom + 82,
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
      </View>
    </GlobalBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeSwitcherContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  segmentedBar: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 3,
    borderWidth: 1,
  },
  segmentTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 13,
  },
  segmentTabActive: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 6,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    height: '100%',
  },
  clearBtn: {
    padding: 4,
  },
  destCarouselSection: {
    marginTop: 4,
    marginBottom: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  destCardsList: {
    gap: 10,
  },
  destCard: {
    width: 110,
    height: 74,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  destCardActive: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  destCardImage: {
    width: '100%',
    height: '100%',
  },
  destCardOverlay: {
    position: 'absolute',
    bottom: 6,
    left: 8,
    right: 8,
  },
  destCardTitle: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  destCardCount: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 10,
  },
  destCardCheck: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nearbyContextBar: {
    marginBottom: 8,
    paddingVertical: 2,
  },
  nearbyTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  refreshLocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  radiusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  radiusChip: {
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 6,
  },
  sortChipsRow: {
    gap: 6,
    paddingVertical: 4,
    marginBottom: 10,
  },
  sortChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
  },
  spotlightSection: {
    marginBottom: 14,
  },
  spotlightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  spotlightList: {
    gap: 12,
  },
  spotlightCard: {
    width: 240,
    height: 140,
    borderRadius: 18,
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
    borderRadius: 10,
  },
  spotlightBottom: {
    position: 'absolute',
    bottom: 8,
    left: 10,
    right: 10,
  },
  spotlightTitle: {
    color: '#FFFFFF',
    fontSize: 14,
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
    color: '#FBBF24',
    fontSize: 11,
  },
  feedSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 10,
  },
  feedContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
});
