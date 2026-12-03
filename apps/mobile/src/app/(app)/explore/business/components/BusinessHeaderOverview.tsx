import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { tabularNumbersStyle } from '@tripsplit/design-system';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { Typography } from '../../../../../components/ui/Typography';
import AppIcon from '../../../../../components/common/AppIcon';
import { Business } from '../../../../../types/local.types';

interface BusinessHeaderOverviewProps {
  business: Business;
  onDirections: () => void;
  isOwnListing?: boolean;
  isPreviewAsCustomer?: boolean;
  onTogglePreview?: () => void;
  onManageListing?: () => void;
}

function getRatingLabel(rating: number): string {
  if (rating >= 4.5) return 'Excellent';
  if (rating >= 4.0) return 'Very Good';
  if (rating >= 3.5) return 'Good';
  if (rating > 0) return 'Rated';
  return 'New';
}

export function BusinessHeaderOverview({
  business,
  onDirections,
  isOwnListing = false,
  isPreviewAsCustomer = false,
  onTogglePreview,
  onManageListing,
}: BusinessHeaderOverviewProps) {
  const theme = useTheme();

  const isVerified = business.verificationStatus?.toUpperCase() === 'VERIFIED';
  const categoryLabel = (business.category || 'Stay')
    .replace(/_/g, ' ')
    .toUpperCase();
  const ratingValue = typeof business.rating === 'number' ? business.rating : 0;
  const reviewCount = business.reviewCount || 0;

  const cleanAddress =
    !business.address ||
    /^[0-9a-fA-F]{6,32}$/.test(business.address.trim()) ||
    business.address.length < 8
      ? `${business.city || ''}${business.country ? `, ${business.country}` : ''}`
      : `${business.address}${business.city ? `, ${business.city}` : ''}`;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.border,
        },
      ]}
    >
      {isOwnListing ? (
        <View
          style={[
            styles.ownerBanner,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={styles.ownerBannerLeft}>
            <AppIcon name="shield" size={14} color={theme.colors.accent} />
            <Typography
              variant="caption"
              weight="semibold"
              style={{ color: theme.colors.textPrimary, fontSize: 12 }}
            >
              {isPreviewAsCustomer
                ? 'Customer preview · Booking disabled'
                : 'This is your business'}
            </Typography>
          </View>
          <View style={styles.ownerBannerActions}>
            {onTogglePreview ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={onTogglePreview}
                style={[
                  styles.ownerBtnPrimary,
                  { backgroundColor: theme.colors.accent },
                ]}
              >
                <Text
                  style={[
                    styles.ownerBtnText,
                    { color: theme.colors.accentOn },
                  ]}
                >
                  {isPreviewAsCustomer ? 'Exit Preview' : 'Preview'}
                </Text>
              </TouchableOpacity>
            ) : null}
            {onManageListing ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={onManageListing}
                style={[
                  styles.ownerBtnSecondary,
                  {
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.surface,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.ownerBtnText,
                    { color: theme.colors.textPrimary },
                  ]}
                >
                  Manage
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      ) : null}

      {/* Category & Verification Pills */}
      <View style={styles.badgeRow}>
        <View
          style={[
            styles.pill,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text
            style={[styles.pillText, { color: theme.colors.textSecondary }]}
          >
            {categoryLabel}
          </Text>
        </View>

        {isVerified && (
          <View
            style={[
              styles.verifiedPill,
              {
                backgroundColor: theme.colors.successLight,
                borderColor: theme.colors.successBorder,
              },
            ]}
          >
            <AppIcon
              name="check-circle"
              size={11}
              color={theme.colors.success}
            />
            <Text style={[styles.pillText, { color: theme.colors.success }]}>
              Verified
            </Text>
          </View>
        )}

        {business.isSponsored && (
          <View
            style={[
              styles.pill,
              {
                backgroundColor: theme.colors.warningLight,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={[styles.pillText, { color: theme.colors.warning }]}>
              Featured
            </Text>
          </View>
        )}
      </View>

      {/* Business Name */}
      <Text
        style={[styles.title, { color: theme.colors.textPrimary }]}
        numberOfLines={2}
      >
        {business.businessName || 'Business'}
      </Text>

      {/* Operated by Organization Portfolio Link */}
      {business.organization?.slug ? (
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() =>
            router.push(
              `/(app)/explore/org/${business.organization?.slug}` as any,
            )
          }
          style={[
            styles.orgLinkRow,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <AppIcon name="building-2" size={14} color={theme.colors.accent} />
          <Text
            style={[styles.orgLinkText, { color: theme.colors.textSecondary }]}
            numberOfLines={1}
          >
            Operated by{' '}
            <Text style={{ color: theme.colors.accent, fontWeight: '700' }}>
              {business.organization.displayName}
            </Text>
          </Text>
          <AppIcon name="chevron-right" size={14} color={theme.colors.accent} />
        </TouchableOpacity>
      ) : null}

      {/* Ixigo-style Rating + Location Row */}
      <View style={styles.metaRow}>
        <View
          style={[
            styles.ratingBadge,
            {
              backgroundColor:
                ratingValue > 0 ? theme.colors.positive : theme.colors.surface,
            },
          ]}
        >
          <AppIcon
            name="star"
            size={12}
            color={ratingValue > 0 ? theme.colors.white : theme.colors.warning}
          />
          <Text
            style={[
              styles.ratingScore,
              tabularNumbersStyle,
              {
                color:
                  ratingValue > 0
                    ? theme.colors.white
                    : theme.colors.textPrimary,
              },
            ]}
          >
            {ratingValue > 0 ? ratingValue.toFixed(1) : 'New'}
          </Text>
        </View>

        <Text style={[styles.ratingLabel, { color: theme.colors.textPrimary }]}>
          {getRatingLabel(ratingValue)}
        </Text>
        <Text
          style={[
            styles.reviewCountText,
            tabularNumbersStyle,
            { color: theme.colors.textSecondary, fontWeight: '500' },
          ]}
        >
          ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
        </Text>
      </View>

      {/* Location Row */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onDirections}
        style={styles.locationRow}
      >
        <AppIcon name="map-pin" size={14} color={theme.colors.accent} />
        <Text
          style={[styles.addressText, { color: theme.colors.textSecondary }]}
          numberOfLines={1}
        >
          {cleanAddress}
        </Text>
        <View style={styles.directionsAction}>
          <Text style={[styles.directionsText, { color: theme.colors.accent }]}>
            Map
          </Text>
          <AppIcon
            name="arrow-up-right"
            size={12}
            color={theme.colors.accent}
          />
        </View>
      </TouchableOpacity>

      {/* Plain Description */}
      {Boolean(business.description) && (
        <Text
          style={[styles.description, { color: theme.colors.textSecondary }]}
          numberOfLines={4}
        >
          {business.description}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: -28,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 16,
    borderBottomWidth: 1,
    zIndex: 10,
  },
  ownerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  ownerBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    minWidth: 140,
  },
  ownerBannerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ownerBtnPrimary: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  ownerBtnSecondary: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  ownerBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
    lineHeight: 28,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  ratingScore: {
    fontSize: 12,
    fontWeight: '800',
  },
  ratingLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  reviewCountText: {
    fontSize: 13,
    fontWeight: '500',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 4,
  },
  addressText: {
    flex: 1,
    fontSize: 13,
  },
  directionsAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingLeft: 8,
  },
  directionsText: {
    fontSize: 12,
    fontWeight: '700',
  },
  description: {
    marginTop: 12,
    fontSize: 13.5,
    lineHeight: 20,
  },
  orgLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  orgLinkText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
