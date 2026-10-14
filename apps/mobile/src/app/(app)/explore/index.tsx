// apps/mobile/src/app/(app)/explore/index.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Location from 'expo-location';
import { useTheme } from '../../../providers/ThemeProvider';
import { Typography } from '../../../components/ui/Typography';
import { GlassCard } from '../../../components/ui/GlassCard';
import { GlobalBackground } from '../../../components/ui/GlobalBackground';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Badge } from '../../../components/ui/Badge';
import AppIcon from '../../../components/common/AppIcon';
import { BusinessCard, CategoryFilterBar } from '../../../components/local';
import {
  useNearbyBusinesses,
  useDestinationBusinesses,
  useMasterDestinations,
} from '../../../hooks/useLocal';
import { BusinessCategory } from '../../../types/local.types';

// Default fallback coordinates: Goa (15.2993, 74.1240)
const DEFAULT_COORDS = { lat: 15.2993, lng: 74.124 };
const RADIUS_OPTIONS = [5, 15, 25, 50];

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
  const [selectedCategory, setSelectedCategory] = useState<
    BusinessCategory | undefined
  >();
  const [activeMode, setActiveMode] = useState<'nearby' | 'destination'>(
    'nearby',
  );
  const [selectedCity, setSelectedCity] = useState<string>('Goa');
  const [radiusKm, setRadiusKm] = useState<number>(25);

  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [isLiveGPS, setIsLiveGPS] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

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
        'Could not access current GPS coordinates. Please ensure location permissions are granted, or explore by destination city.',
      );
      // Fallback to default coordinates
      if (!userCoords) {
        setUserCoords(DEFAULT_COORDS);
      }
      setActiveMode('nearby');
    }
  }, [userCoords]);

  // Coordinates to query: user's live coordinates, or fallback coordinates
  const effectiveCoords = userCoords || DEFAULT_COORDS;

  // --- Nearby businesses (GPS/lat-lng mode) ---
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
  const activeList =
    activeMode === 'nearby' ? nearbyBusinesses : destBusinesses;
  const isSearching = searchQuery.trim().length > 0;
  const displayBusinesses = isSearching
    ? activeList.filter(
        (b: any) =>
          b.businessName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.category?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : activeList;

  const isLoading = activeMode === 'nearby' ? isLoadingNearby : isLoadingDest;

  const onRefresh = () => {
    if (activeMode === 'nearby') {
      refetchNearby();
    } else {
      refetchDest();
    }
  };

  return (
    <GlobalBackground>
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + (Platform.OS === 'web' ? 16 : 8) },
        ]}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Typography
              variant="h2"
              weight="bold"
              style={{ color: theme.colors.textPrimary }}
            >
              Explore Local
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginTop: 2 }}
            >
              Verified stays, dining, cabs & experiences around you
            </Typography>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => router.push('/(app)/bookings' as any)}
              style={[
                styles.iconButton,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <AppIcon
                name="calendar"
                size={18}
                color={theme.colors.textPrimary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/(app)/explore/compare' as any)}
              style={[
                styles.iconButton,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <AppIcon
                name="columns"
                size={18}
                color={theme.colors.textPrimary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Input */}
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
              size={18}
              color={theme.colors.textTertiary}
            />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search by hotel, cafe, cab, or activity..."
              placeholderTextColor={theme.colors.textTertiary}
              style={[styles.searchInput, { color: theme.colors.textPrimary }]}
            />
            {isSearching && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <AppIcon name="x" size={16} color={theme.colors.textTertiary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Category Filter Chips */}
        <CategoryFilterBar
          selectedCategory={selectedCategory}
          onSelectCategory={cat => setSelectedCategory(cat as any)}
        />

        {/* Location & Destination Switcher Quick Bar */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.destScroll}
          contentContainerStyle={styles.destList}
        >
          {/* Near Me (GPS) Chip */}
          <TouchableOpacity
            onPress={handleRequestGPS}
            style={[
              styles.destChip,
              {
                backgroundColor:
                  activeMode === 'nearby'
                    ? `${theme.colors.primary}20`
                    : 'transparent',
                borderColor:
                  activeMode === 'nearby'
                    ? theme.colors.primary
                    : theme.colors.borderLight,
              },
            ]}
          >
            {isLocating ? (
              <ActivityIndicator
                size="small"
                color={theme.colors.primary}
                style={{ marginRight: 5 }}
              />
            ) : (
              <AppIcon
                name="navigation"
                size={12}
                color={
                  activeMode === 'nearby'
                    ? theme.colors.primary
                    : theme.colors.textSecondary
                }
                style={{ marginRight: 5 }}
              />
            )}
            <Typography
              variant="caption"
              weight={activeMode === 'nearby' ? 'bold' : 'normal'}
              style={{
                color:
                  activeMode === 'nearby'
                    ? theme.colors.primary
                    : theme.colors.textSecondary,
              }}
            >
              {isLiveGPS ? '📍 Near Me (GPS)' : '📍 Near Me'}
            </Typography>
          </TouchableOpacity>

          {/* Destinations from Master DB */}
          {destinations.map((d: any) => {
            const isSelected =
              activeMode === 'destination' &&
              selectedCity.toLowerCase() === d.city.toLowerCase();
            return (
              <TouchableOpacity
                key={d.city}
                onPress={() => {
                  setSelectedCity(d.city);
                  setActiveMode('destination');
                }}
                style={[
                  styles.destChip,
                  {
                    backgroundColor: isSelected
                      ? `${theme.colors.primary}18`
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
                  📍 {d.city}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Mode & Radius Context Banner */}
        <View style={styles.contextBanner}>
          <View style={styles.contextTextRow}>
            <Typography
              variant="caption"
              weight="medium"
              style={{ color: theme.colors.textSecondary }}
            >
              {activeMode === 'nearby'
                ? isLiveGPS
                  ? `Showing spots within ${radiusKm} km of your device location`
                  : `Showing spots within ${radiusKm} km of default location`
                : `Showing verified spots in ${selectedCity}, India`}
            </Typography>

            {activeMode === 'nearby' && (
              <TouchableOpacity
                onPress={handleRequestGPS}
                style={styles.refreshLocBtn}
              >
                <AppIcon
                  name="refresh-cw"
                  size={12}
                  color={theme.colors.primary}
                />
              </TouchableOpacity>
            )}
          </View>

          {/* Radius Selector (in Nearby Mode) */}
          {activeMode === 'nearby' && (
            <View style={styles.radiusRow}>
              <Typography
                variant="caption"
                style={{
                  color: theme.colors.textTertiary,
                  fontSize: 11,
                  marginRight: 6,
                }}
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
                          ? `${theme.colors.primary}22`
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
                        fontSize: 11,
                      }}
                    >
                      {r} km
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* Business Feed */}
        <ScrollView
          style={styles.feed}
          contentContainerStyle={[
            styles.feedContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          {displayBusinesses.length === 0 && !isLoading ? (
            <EmptyState
              icon="search"
              title={`No verified businesses found${activeMode === 'nearby' ? ` within ${radiusKm} km` : ` in ${selectedCity}`}`}
              description={
                activeMode === 'nearby' && radiusKm < 50
                  ? `Try expanding the search radius to ${radiusKm < 25 ? '25 km' : '50 km'} or choosing another destination.`
                  : 'Try changing your search term, destination, or category filter.'
              }
              actionLabel={
                activeMode === 'nearby' && radiusKm < 50
                  ? `Expand Radius to ${radiusKm < 25 ? 25 : 50} km`
                  : 'Reset Filters'
              }
              onAction={() => {
                if (activeMode === 'nearby' && radiusKm < 50) {
                  setRadiusKm(radiusKm < 25 ? 25 : 50);
                } else {
                  setSelectedCategory(undefined);
                  setSearchQuery('');
                  if (activeMode === 'nearby') setRadiusKm(25);
                }
              }}
            />
          ) : (
            displayBusinesses.map((business: any) => (
              <BusinessCard
                key={business.id}
                business={business}
                showDistance={activeMode === 'nearby'}
                onPress={() =>
                  router.push(`/(app)/explore/business/${business.id}` as any)
                }
              />
            ))
          )}
        </ScrollView>
      </View>
    </GlobalBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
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
    fontSize: 14,
    height: '100%',
  },
  destScroll: {
    flexGrow: 0,
    height: 38,
    marginBottom: 6,
  },
  destList: {
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 8,
  },
  destChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 32,
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1,
  },
  contextBanner: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  contextTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  refreshLocBtn: {
    padding: 4,
  },
  radiusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  radiusChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 6,
  },
  feed: {
    flex: 1,
  },
  feedContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
});
