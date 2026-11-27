import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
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
  const categoryLabel = business.category?.toUpperCase() || 'LUXURY RETREAT';
  const initial = business.businessName?.charAt(0).toUpperCase() || 'W';
  const restOfName = business.businessName?.slice(1) || 'akeru Sanctuary';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.borderLight,
        },
      ]}
    >
      {isOwnListing ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            paddingHorizontal: 12,
            paddingVertical: 10,
            borderRadius: 12,
            borderWidth: 1,
            marginBottom: 12,
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.borderLight,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              flex: 1,
              minWidth: 150,
            }}
          >
            <AppIcon name="shield" size={14} color={theme.colors.primary} />
            <Typography
              variant="caption"
              weight="semibold"
              style={{ color: theme.colors.textPrimary, fontSize: 12 }}
            >
              {isPreviewAsCustomer
                ? 'Customer Preview · Booking disabled'
                : 'This is your business'}
            </Typography>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {onTogglePreview ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={onTogglePreview}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 10,
                  backgroundColor: theme.colors.primary,
                }}
              >
                <Text
                  style={{
                    color: theme.colors.textInverse,
                    fontSize: 11,
                    fontWeight: '700',
                  }}
                >
                  {isPreviewAsCustomer ? 'Exit Preview' : 'Preview as customer'}
                </Text>
              </TouchableOpacity>
            ) : null}
            {onManageListing ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={onManageListing}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: theme.colors.borderLight,
                  backgroundColor: theme.colors.card,
                }}
              >
                <Text
                  style={{
                    color: theme.colors.textPrimary,
                    fontSize: 11,
                    fontWeight: '700',
                  }}
                >
                  Manage
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      ) : null}

      {/* Top Monogram and Title Row */}
      <View style={styles.headerRow}>
        <View style={styles.titleContainer}>
          <View style={styles.monogramRow}>
            <View
              style={[
                styles.monogramBox,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <Text
                style={[styles.monogramText, { color: theme.colors.primary }]}
              >
                {initial}
              </Text>
            </View>

            <View style={styles.titleWrap}>
              <View style={styles.badgeRow}>
                <View
                  style={[
                    styles.categoryBadge,
                    {
                      backgroundColor: theme.colors.surface,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryBadgeText,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    {categoryLabel}
                  </Text>
                </View>

                {isVerified && (
                  <View
                    style={[
                      styles.verifiedBadge,
                      { backgroundColor: theme.colors.successLight },
                    ]}
                  >
                    <AppIcon
                      name="check"
                      size={11}
                      color={theme.colors.success}
                    />
                    <Text
                      style={[
                        styles.verifiedBadgeText,
                        { color: theme.colors.success },
                      ]}
                    >
                      Verified Host
                    </Text>
                  </View>
                )}

                {business.isSponsored && (
                  <View
                    style={[
                      styles.sponsoredBadge,
                      { backgroundColor: theme.colors.warningLight },
                    ]}
                  >
                    <Text
                      style={[
                        styles.sponsoredBadgeText,
                        { color: theme.colors.warning },
                      ]}
                    >
                      ★ Curated Spot
                    </Text>
                  </View>
                )}
              </View>

              <Text
                style={[
                  styles.headingText,
                  {
                    color: theme.isDark ? '#F8FAFC' : '#0F172A',
                    fontWeight: '800',
                  },
                ]}
                numberOfLines={2}
              >
                {initial}
                {restOfName}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Location Breadcrumb & Directions */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onDirections}
        style={styles.locationRow}
      >
        <AppIcon name="map-pin" size={14} color={theme.colors.primary} />
        <Typography
          variant="caption"
          style={{
            color: theme.colors.textSecondary,
            flex: 1,
            fontSize: 13,
            marginLeft: 2,
          }}
          numberOfLines={1}
        >
          {!business.address ||
          /^[0-9a-fA-F]{6,32}$/.test(business.address.trim()) ||
          business.address.length < 8
            ? `${business.city || 'Surat'}, ${business.country || 'India'}`
            : `${business.address}, ${business.city || ''}`.replace(
                /,\s*$/,
                '',
              )}
        </Typography>
        <View style={styles.directionsAction}>
          <Typography
            variant="caption"
            weight="bold"
            style={{ color: '#059669', fontSize: 12 }}
          >
            Directions
          </Typography>
          <AppIcon name="arrow-up-right" size={12} color="#059669" />
        </View>
      </TouchableOpacity>

      {/* Luxury Rating Banner */}
      {business.rating !== undefined && (
        <View
          style={[
            styles.ratingBanner,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.borderLight,
            },
          ]}
        >
          <View style={styles.ratingNumber}>
            <AppIcon name="star" size={18} color={theme.colors.warning} />
            <Text
              style={[styles.ratingScore, { color: theme.colors.textPrimary }]}
            >
              {business.rating.toFixed(1)}
            </Text>
          </View>

          <View
            style={[
              styles.ratingDivider,
              { backgroundColor: theme.colors.borderLight },
            ]}
          />

          <View style={styles.ratingDetails}>
            <Typography
              variant="body"
              weight="bold"
              style={{ color: theme.colors.textPrimary, fontSize: 13 }}
            >
              Exceptional Sanctuary
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textTertiary, fontSize: 11 }}
            >
              {business.reviewCount || 0} Authenticated Guest Reviews
            </Typography>
          </View>
        </View>
      )}

      {/* Editorial Description */}
      {Boolean(business.description) && (
        <View
          style={[
            styles.quoteBox,
            {
              backgroundColor: theme.colors.surface,
              borderLeftColor: theme.colors.primary,
            },
          ]}
        >
          <Text
            style={[styles.quoteText, { color: theme.colors.textSecondary }]}
          >
            {business.description}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  titleContainer: {
    flex: 1,
  },
  monogramRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  monogramBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogramText: {
    fontSize: 26,
    fontWeight: '900',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  titleWrap: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  verifiedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  sponsoredBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  sponsoredBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  headingText: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
    lineHeight: 28,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    paddingVertical: 4,
  },
  directionsAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingLeft: 6,
  },
  ratingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  ratingNumber: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  ratingScore: {
    fontSize: 18,
    fontWeight: '800',
  },
  ratingDivider: {
    width: 1,
    height: 24,
  },
  ratingDetails: {
    flex: 1,
  },
  ecoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  ecoPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  quoteBox: {
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderLeftWidth: 3,
  },
  quoteText: {
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 20,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
});
