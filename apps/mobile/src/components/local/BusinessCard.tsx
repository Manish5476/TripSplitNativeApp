import React, { useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import { Badge } from '../ui/Badge';
import { GlassCard } from '../ui/GlassCard';
import AppIcon from '../common/AppIcon';
import { Business } from '../../types/local.types';
import { formatAmount } from '../../utils/formatters';
import { haptics } from '../../utils/haptics';

interface BusinessCardProps {
  business: Business;
  onPress: () => void;
  showDistance?: boolean;
}

const CATEGORY_META: Record<string, { emoji: string; label: string }> = {
  hotel: { emoji: '🏨', label: 'Hotel' },
  resort: { emoji: '🌴', label: 'Resort' },
  homestay: { emoji: '🏡', label: 'Homestay' },
  hostel: { emoji: '🛏️', label: 'Hostel' },
  restaurant: { emoji: '🍽️', label: 'Restaurant' },
  cafe: { emoji: '☕', label: 'Cafe' },
  bakery: { emoji: '🥐', label: 'Bakery' },
  bike_rental: { emoji: '🛵', label: 'Bike Rental' },
  car_rental: { emoji: '🚙', label: 'Car Rental' },
  cab: { emoji: '🚕', label: 'Cab Service' },
  taxi: { emoji: '🚕', label: 'Taxi' },
  tour_operator: { emoji: '🧭', label: 'Tour Operator' },
  tour_guide: { emoji: '🗺️', label: 'Tour Guide' },
  activity_provider: { emoji: '🏄', label: 'Activities' },
  shop: { emoji: '🛍️', label: 'Shop' },
  photographer: { emoji: '📸', label: 'Photo/Video' },
  STAY: { emoji: '🏨', label: 'Stay' },
  DINING: { emoji: '🍽️', label: 'Dining' },
  TRANSPORT: { emoji: '🚕', label: 'Transport' },
  RENTAL: { emoji: '🛵', label: 'Rental' },
  ACTIVITY: { emoji: '🏄', label: 'Activity' },
};

export function BusinessCard({
  business,
  onPress,
  showDistance = true,
}: BusinessCardProps) {
  const theme = useTheme();

  const coverMedia =
    business.media?.find(
      m => m.mediaType === 'cover' || m.moderationStatus === 'APPROVED',
    ) || business.media?.[0];
  const imageUrl =
    coverMedia?.url ||
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800';

  const categoryInfo = CATEGORY_META[business.category] || {
    emoji: '📍',
    label: business.category,
  };

  // Extract up to 3 highlighted features from business services
  const highlights = useMemo(() => {
    const list: string[] = [];
    if (business.services && business.services.length > 0) {
      for (const svc of business.services) {
        if (
          svc.attributes?.amenities &&
          Array.isArray(svc.attributes.amenities)
        ) {
          for (const a of svc.attributes.amenities) {
            if (a && typeof a === 'string' && !list.includes(a)) {
              list.push(a);
            }
          }
        }
        if (svc.attributes?.hasAc && !list.includes('AC')) list.push('AC');
        if (svc.attributes?.isVeg && !list.includes('Pure Veg'))
          list.push('Pure Veg');
        if (
          svc.attributes?.transmission &&
          !list.includes(svc.attributes.transmission)
        ) {
          list.push(svc.attributes.transmission);
        }
      }
    }
    return list.slice(0, 3);
  }, [business.services]);

  const handlePress = () => {
    haptics.light();
    onPress();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={handlePress}
      style={styles.touchable}
    >
      <GlassCard
        variant="subtle"
        padding="none"
        style={[
          styles.card,
          {
            borderColor: theme.isDark
              ? 'rgba(255,255,255,0.1)'
              : 'rgba(0,0,0,0.06)',
            backgroundColor: theme.colors.card,
          },
        ]}
      >
        {/* Editorial Cover Image & Dynamic Badges */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="cover"
          />

          {/* Top Gradient Scrim for Header Badges */}
          <LinearGradient
            colors={['rgba(0,0,0,0.6)', 'rgba(0,0,0,0.2)', 'transparent']}
            style={styles.topGradient}
          />

          {/* Bottom Gradient Scrim for Floating Pills */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.85)']}
            style={styles.bottomGradient}
          />

          {/* Top Badges Overlay */}
          <View style={styles.topBadgeOverlay}>
            <View style={styles.badgeRow}>
              {business.verificationStatus === 'VERIFIED' && (
                <View style={styles.verifiedBadge}>
                  <AppIcon name="check-circle" size={11} color="#FFFFFF" />
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={styles.verifiedBadgeText}
                  >
                    Verified Partner
                  </Typography>
                </View>
              )}
              {business.isSponsored && (
                <View style={styles.sponsoredBadge}>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={styles.sponsoredBadgeText}
                  >
                    Featured
                  </Typography>
                </View>
              )}
            </View>

            {/* Top Right Rating Pill */}
            {business.rating !== undefined && (
              <View style={styles.ratingPill}>
                <AppIcon name="star" size={12} color="#FBBF24" />
                <Typography
                  variant="caption"
                  weight="bold"
                  style={styles.ratingText}
                >
                  {business.rating.toFixed(1)}
                </Typography>
                {business.reviewCount !== undefined && (
                  <Typography variant="caption" style={styles.reviewCountText}>
                    ({business.reviewCount})
                  </Typography>
                )}
              </View>
            )}
          </View>

          {/* Bottom In-Image Category & Pricing Pills */}
          <View style={styles.bottomImageRow}>
            {/* Category Chip */}
            <View
              style={[
                styles.categoryChip,
                {
                  backgroundColor: theme.isDark
                    ? 'rgba(20,20,25,0.78)'
                    : 'rgba(255,255,255,0.88)',
                  borderColor: theme.isDark
                    ? 'rgba(255,255,255,0.15)'
                    : 'rgba(0,0,0,0.08)',
                },
              ]}
            >
              <Typography variant="caption" style={{ fontSize: 11 }}>
                {categoryInfo.emoji}
              </Typography>
              <Typography
                variant="caption"
                weight="bold"
                style={{
                  color: theme.isDark ? '#FFFFFF' : theme.colors.textPrimary,
                  fontSize: 11,
                  marginLeft: 3,
                }}
              >
                {categoryInfo.label}
              </Typography>
            </View>

            {/* Floating Price Pill */}
            {business.priceMinor ? (
              <View
                style={[
                  styles.pricePill,
                  {
                    backgroundColor: theme.colors.primary,
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: theme.colors.textInverse, fontSize: 12 }}
                >
                  {formatAmount(
                    business.priceMinor / 100,
                    business.currency || 'INR',
                  )}
                  <Typography
                    variant="caption"
                    style={{
                      color: 'rgba(255,255,255,0.85)',
                      fontSize: 10,
                      fontWeight: 'normal',
                    }}
                  >
                    {' '}
                    / unit
                  </Typography>
                </Typography>
              </View>
            ) : (
              <View
                style={[
                  styles.pricePill,
                  {
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    borderColor: 'rgba(255,255,255,0.2)',
                    borderWidth: 1,
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{ color: '#FFFFFF', fontSize: 11 }}
                >
                  Rates on Request
                </Typography>
              </View>
            )}
          </View>
        </View>

        {/* Content Body */}
        <View style={[styles.content, { padding: 14 }]}>
          {/* Business Title */}
          <Typography
            variant="title"
            weight="bold"
            numberOfLines={1}
            style={{
              color: theme.colors.textPrimary,
              fontSize: 16,
              letterSpacing: -0.2,
            }}
          >
            {business.businessName}
          </Typography>

          {/* Location & Distance Row */}
          <View style={styles.locationRow}>
            <AppIcon
              name="map-pin"
              size={12}
              color={theme.colors.textSecondary}
            />
            <Typography
              variant="caption"
              numberOfLines={1}
              style={{
                color: theme.colors.textSecondary,
                fontSize: 12,
                marginLeft: 4,
                flex: 1,
              }}
            >
              {business.city}, {business.country}
            </Typography>

            {showDistance && business.distanceKm !== undefined && (
              <View
                style={[
                  styles.distanceBadge,
                  {
                    backgroundColor: `${theme.colors.primary}14`,
                    borderColor: `${theme.colors.primary}30`,
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{
                    color: theme.colors.primary,
                    fontSize: 11,
                  }}
                >
                  📍 {business.distanceKm.toFixed(1)} km away
                </Typography>
              </View>
            )}
          </View>

          {/* Amenities & Highlight Tags */}
          {highlights.length > 0 && (
            <View style={styles.highlightsRow}>
              {highlights.map((tag, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.tagChip,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.borderLight,
                    },
                  ]}
                >
                  <Typography
                    variant="caption"
                    style={{
                      color: theme.colors.textSecondary,
                      fontSize: 11,
                    }}
                  >
                    ✓ {tag}
                  </Typography>
                </View>
              ))}
            </View>
          )}

          {/* Footer Row */}
          <View
            style={[
              styles.footerRow,
              {
                borderTopColor: theme.colors.borderLight,
              },
            ]}
          >
            <View style={styles.trustBadge}>
              <AppIcon name="shield" size={12} color="#10B981" />
              <Typography
                variant="caption"
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: 11,
                  marginLeft: 4,
                }}
              >
                Instant Confirmation
              </Typography>
            </View>

            <View
              style={[
                styles.detailsBtn,
                {
                  backgroundColor: `${theme.colors.primary}12`,
                },
              ]}
            >
              <Typography
                variant="caption"
                weight="bold"
                style={{
                  color: theme.colors.primary,
                  fontSize: 12,
                  marginRight: 2,
                }}
              >
                View Details
              </Typography>
              <AppIcon
                name="arrow-right"
                size={12}
                color={theme.colors.primary}
              />
            </View>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    marginBottom: 16,
  },
  card: {
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
  },
  imageContainer: {
    width: '100%',
    height: 180,
    position: 'relative',
    backgroundColor: '#1E293B',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
  },
  topBadgeOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.95)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  verifiedBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    letterSpacing: 0.2,
  },
  sponsoredBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.92)',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sponsoredBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 3,
  },
  ratingText: {
    color: '#FFFFFF',
    fontSize: 11,
  },
  reviewCountText: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 10,
  },
  bottomImageRow: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
  },
  pricePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  content: {
    flex: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  distanceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  highlightsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  tagChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  footerRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
});
