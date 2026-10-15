import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import { Badge } from '../ui/Badge';
import { GlassCard } from '../ui/GlassCard';
import AppIcon from '../common/AppIcon';
import GlobalLoader from '../common/GlobalLoader';
import { useNearbyBusinesses } from '../../hooks/useLocal';
import { Business } from '../../types/local.types';
import { formatAmount } from '../../utils/formatters';
import { haptics } from '../../utils/haptics';

const CATEGORY_CHIPS = [
  { key: 'ALL', label: 'All', emoji: '✨' },
  { key: 'STAY', label: 'Stays', emoji: '🏨' },
  { key: 'DINING', label: 'Dining', emoji: '🍽️' },
  { key: 'RENTAL', label: 'Rentals', emoji: '🛵' },
  { key: 'ACTIVITY', label: 'Activities', emoji: '🏄' },
] as const;

interface LocationVendorSuggestionsProps {
  latitude?: number;
  longitude?: number;
  locationName?: string;
  radiusKm?: number;
  title?: string;
  onAddToNotes?: (business: Business) => void;
  compact?: boolean;
}

export function LocationVendorSuggestions({
  latitude,
  longitude,
  locationName,
  radiusKm = 15,
  title,
  onAddToNotes,
  compact = false,
}: LocationVendorSuggestionsProps) {
  const theme = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const hasCoords =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    !isNaN(latitude) &&
    !isNaN(longitude) &&
    (latitude !== 0 || longitude !== 0);

  const { data: businesses = [], isLoading } = useNearbyBusinesses(
    hasCoords ? latitude : undefined,
    hasCoords ? longitude : undefined,
    radiusKm,
  );

  const filteredBusinesses = useMemo(() => {
    if (selectedCategory === 'ALL') return businesses;
    return businesses.filter((b: any) => {
      const cat = (b.category || '').toUpperCase();
      if (selectedCategory === 'STAY') {
        return ['STAY', 'HOTEL', 'RESORT', 'HOMESTAY', 'HOSTEL'].includes(cat);
      }
      if (selectedCategory === 'DINING') {
        return ['DINING', 'RESTAURANT', 'CAFE', 'BAKERY'].includes(cat);
      }
      if (selectedCategory === 'RENTAL') {
        return ['RENTAL', 'BIKE_RENTAL', 'CAR_RENTAL', 'CAB', 'TAXI'].includes(
          cat,
        );
      }
      if (selectedCategory === 'ACTIVITY') {
        return [
          'ACTIVITY',
          'TOUR_GUIDE',
          'TOUR_OPERATOR',
          'ACTIVITY_PROVIDER',
        ].includes(cat);
      }
      return cat === selectedCategory;
    });
  }, [businesses, selectedCategory]);

  if (!hasCoords) {
    return null;
  }

  const headerTitle =
    title ||
    (locationName
      ? `Verified Spots Near ${locationName}`
      : 'Verified Spots Near Your Pin');

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.iconBadge,
              { backgroundColor: `${theme.colors.primary}18` },
            ]}
          >
            <AppIcon name="compass" size={15} color={theme.colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Typography
              variant="body"
              weight="bold"
              numberOfLines={1}
              style={{ color: theme.colors.textPrimary }}
            >
              {headerTitle}
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginTop: 1 }}
            >
              Browsing from home beforehand • Within {radiusKm} km
            </Typography>
          </View>
        </View>

        {!isLoading && businesses.length > 0 && (
          <Badge label={`${businesses.length} Found`} variant="verified" />
        )}
      </View>

      {/* Category Filter Chips */}
      {!isLoading && businesses.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryChipsScroll}
        >
          {CATEGORY_CHIPS.map(chip => {
            const count =
              chip.key === 'ALL'
                ? businesses.length
                : businesses.filter((b: any) => {
                    const cat = (b.category || '').toUpperCase();
                    if (chip.key === 'STAY') {
                      return [
                        'STAY',
                        'HOTEL',
                        'RESORT',
                        'HOMESTAY',
                        'HOSTEL',
                      ].includes(cat);
                    }
                    if (chip.key === 'DINING') {
                      return [
                        'DINING',
                        'RESTAURANT',
                        'CAFE',
                        'BAKERY',
                      ].includes(cat);
                    }
                    if (chip.key === 'RENTAL') {
                      return [
                        'RENTAL',
                        'BIKE_RENTAL',
                        'CAR_RENTAL',
                        'CAB',
                        'TAXI',
                      ].includes(cat);
                    }
                    if (chip.key === 'ACTIVITY') {
                      return [
                        'ACTIVITY',
                        'TOUR_GUIDE',
                        'TOUR_OPERATOR',
                        'ACTIVITY_PROVIDER',
                      ].includes(cat);
                    }
                    return false;
                  }).length;

            const isSelected = selectedCategory === chip.key;

            return (
              <TouchableOpacity
                key={chip.key}
                activeOpacity={0.8}
                onPress={() => {
                  haptics.selection();
                  setSelectedCategory(chip.key);
                }}
                style={[
                  styles.categoryChip,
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
                  weight={isSelected ? 'bold' : 'medium'}
                  style={{
                    color: isSelected
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                    fontSize: 11,
                  }}
                >
                  {chip.emoji} {chip.label} {count > 0 ? `(${count})` : ''}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* Loading State */}
      {isLoading && (
        <GlassCard variant="subtle" padding="md" style={styles.loadingCard}>
          <GlobalLoader
            variant="inline"
            size="small"
            color={theme.colors.primary}
          />
          <Typography
            variant="caption"
            style={{ color: theme.colors.textSecondary, marginLeft: 8 }}
          >
            Scanning area for verified stays, food & activities...
          </Typography>
        </GlassCard>
      )}

      {/* Empty State */}
      {!isLoading && businesses.length === 0 && (
        <GlassCard variant="subtle" padding="md" style={styles.emptyCard}>
          <View style={styles.emptyContent}>
            <AppIcon
              name="map-pin"
              size={20}
              color={theme.colors.textTertiary}
            />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Typography
                variant="caption"
                weight="semibold"
                style={{ color: theme.colors.textPrimary }}
              >
                No verified partners right at this coordinate
              </Typography>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textTertiary, marginTop: 2 }}
              >
                You can still pin this location. Once created, check the Explore
                tab with expanded radius (up to 50 km).
              </Typography>
            </View>
          </View>
        </GlassCard>
      )}

      {/* No Category Matches */}
      {!isLoading &&
        businesses.length > 0 &&
        filteredBusinesses.length === 0 && (
          <View style={styles.noCategoryMatches}>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textTertiary }}
            >
              No {selectedCategory.toLowerCase()} spots found within {radiusKm}{' '}
              km of this pin. Select "All" to see other options.
            </Typography>
          </View>
        )}

      {/* Suggestions List */}
      {!isLoading && filteredBusinesses.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollList}
        >
          {filteredBusinesses.map((business: any) => {
            const coverMedia =
              business.media?.find(
                (m: any) =>
                  m.mediaType === 'cover' || m.moderationStatus === 'APPROVED',
              ) || business.media?.[0];
            const imageUrl =
              coverMedia?.url ||
              'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600';

            return (
              <TouchableOpacity
                key={business.id}
                activeOpacity={0.88}
                onPress={() => {
                  haptics.light();
                  router.push(`/(app)/explore/business/${business.id}` as any);
                }}
                style={[
                  styles.suggestionCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.borderLight,
                  },
                ]}
              >
                {/* Thumbnail */}
                <View style={styles.imageWrapper}>
                  <Image
                    source={{ uri: imageUrl }}
                    style={styles.image}
                    resizeMode="cover"
                  />
                  <View style={styles.categoryPill}>
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{ color: '#FFFFFF', fontSize: 10 }}
                    >
                      {business.category}
                    </Typography>
                  </View>
                </View>

                {/* Card Details */}
                <View style={styles.cardDetails}>
                  <Typography
                    variant="body"
                    weight="bold"
                    numberOfLines={1}
                    style={{ color: theme.colors.textPrimary }}
                  >
                    {business.businessName}
                  </Typography>

                  <View style={styles.metaRow}>
                    {business.rating !== undefined && (
                      <View style={styles.ratingBadge}>
                        <AppIcon name="star" size={12} color="#F59E0B" />
                        <Typography
                          variant="caption"
                          weight="bold"
                          style={{
                            color: theme.colors.textPrimary,
                            marginLeft: 3,
                            fontSize: 11,
                          }}
                        >
                          {business.rating.toFixed(1)}
                        </Typography>
                      </View>
                    )}

                    {business.distanceKm !== undefined && (
                      <Typography
                        variant="caption"
                        style={{
                          color: theme.colors.textTertiary,
                          fontSize: 11,
                        }}
                      >
                        📍 {business.distanceKm.toFixed(1)} km away
                      </Typography>
                    )}
                  </View>

                  {/* Starting Price & Action */}
                  <View
                    style={[
                      styles.cardFooter,
                      { borderTopColor: theme.colors.borderLight },
                    ]}
                  >
                    <View>
                      {business.priceMinor ? (
                        <Typography
                          variant="caption"
                          weight="bold"
                          style={{ color: theme.colors.primary }}
                        >
                          From{' '}
                          {formatAmount(
                            business.priceMinor / 100,
                            business.currency || 'INR',
                          )}
                        </Typography>
                      ) : (
                        <Typography
                          variant="caption"
                          style={{
                            color: theme.colors.textTertiary,
                            fontSize: 11,
                          }}
                        >
                          Rates on request
                        </Typography>
                      )}
                    </View>

                    {onAddToNotes && (
                      <TouchableOpacity
                        onPress={e => {
                          e.stopPropagation();
                          haptics.success();
                          onAddToNotes(business);
                        }}
                        style={[
                          styles.addNoteBtn,
                          { backgroundColor: `${theme.colors.primary}15` },
                        ]}
                      >
                        <AppIcon
                          name="plus"
                          size={12}
                          color={theme.colors.primary}
                        />
                        <Typography
                          variant="caption"
                          weight="semibold"
                          style={{
                            color: theme.colors.primary,
                            fontSize: 11,
                            marginLeft: 2,
                          }}
                        >
                          Add to Notes
                        </Typography>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
    marginBottom: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  loadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  emptyCard: {
    marginTop: 4,
  },
  emptyContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryChipsScroll: {
    paddingVertical: 4,
    gap: 6,
    marginBottom: 4,
  },
  categoryChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  noCategoryMatches: {
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  scrollList: {
    paddingVertical: 4,
    gap: 10,
  },
  suggestionCard: {
    width: 240,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageWrapper: {
    width: '100%',
    height: 105,
    position: 'relative',
    backgroundColor: '#0F172A',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  categoryPill: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  cardDetails: {
    padding: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  addNoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
});
