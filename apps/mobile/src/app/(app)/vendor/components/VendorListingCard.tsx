import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Text,
  Platform,
} from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import AppIcon from '../../../../components/common/AppIcon';
import { Business } from '../../../../types/local.types';
import { haptics } from '../../../../utils/haptics';

interface VendorListingCardProps {
  business: Business;
  onManage: (businessId: string) => void;
  onPreview: (businessId: string) => void;
}

export function VendorListingCard({
  business: b,
  onManage,
  onPreview,
}: VendorListingCardProps) {
  const theme = useTheme();

  const isVerified = b.verificationStatus?.toUpperCase() === 'VERIFIED';
  const isRejected = b.verificationStatus?.toUpperCase() === 'REJECTED';

  const coverUrl = b.media?.find(m => m.isCover)?.url || b.media?.[0]?.url;
  const servicesCount = b.services?.length ?? 0;
  const mediaCount = b.media?.length ?? 0;
  const offersCount = b.offers?.length ?? 0;

  const categoryLabel = b.category
    ? b.category.replace(/_/g, ' ').toUpperCase()
    : 'SANCTUARY';

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={() => {
        haptics.light();
        onManage(b.id);
      }}
      style={styles.wrapper}
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        {/* Top Header Banner: Image or Placeholder */}
        {coverUrl ? (
          <View style={styles.bannerWrapper}>
            <Image
              source={{ uri: coverUrl }}
              style={styles.bannerImage}
              resizeMode="cover"
            />
            <View style={styles.bannerScrim} />

            <View style={styles.bannerTopOverlay}>
              <View
                style={[
                  styles.categoryPill,
                  {
                    backgroundColor: theme.colors.overlay,
                    borderColor: theme.colors.borderLight,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    { color: theme.colors.textInverse },
                  ]}
                >
                  {categoryLabel}
                </Text>
              </View>

              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: isVerified
                      ? theme.colors.success
                      : isRejected
                        ? theme.colors.danger
                        : theme.colors.warning,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    { color: theme.colors.textInverse },
                  ]}
                >
                  {b.verificationStatus?.toUpperCase() || 'PENDING'}
                </Text>
              </View>
            </View>
          </View>
        ) : (
          <View
            style={[
              styles.placeholderBanner,
              {
                backgroundColor: theme.colors.surface,
                borderBottomColor: theme.colors.borderLight,
              },
            ]}
          >
            <View style={styles.placeholderRow}>
              <View
                style={[
                  styles.categoryPillLight,
                  {
                    backgroundColor: theme.colors.primaryBg,
                  },
                ]}
              >
                <AppIcon
                  name="store"
                  size={12}
                  color={theme.colors.textSecondary}
                />
                <Text
                  style={[
                    styles.categoryPillLightText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {categoryLabel}
                </Text>
              </View>

              <View
                style={[
                  styles.statusBadgeInline,
                  {
                    backgroundColor: isVerified
                      ? theme.colors.successBg
                      : theme.colors.warningBg,
                    borderColor: isVerified
                      ? theme.colors.success
                      : theme.colors.warning,
                  },
                ]}
              >
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: isVerified
                        ? theme.colors.success
                        : theme.colors.warning,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.statusBadgeInlineText,
                    {
                      color: isVerified
                        ? theme.colors.success
                        : theme.colors.warning,
                    },
                  ]}
                >
                  {b.verificationStatus?.toUpperCase() || 'PENDING AUDIT'}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Card Content Body */}
        <View style={styles.contentWrap}>
          {/* Business Title */}
          <Text
            style={[styles.businessTitle, { color: theme.colors.textPrimary }]}
            numberOfLines={1}
          >
            {b.businessName}
          </Text>

          {/* Location Row */}
          <View style={styles.locationRow}>
            <AppIcon
              name="map-pin"
              size={13}
              color={theme.colors.textSecondary}
            />
            <Text
              style={[
                styles.locationText,
                { color: theme.colors.textSecondary },
              ]}
              numberOfLines={1}
            >
              {b.city || 'Curated Location'}
              {b.state ? `, ${b.state}` : ''} · {b.country || 'India'}
            </Text>
          </View>

          {/* Description Excerpt if available */}
          {b.description ? (
            <Text
              style={[
                styles.descriptionText,
                { color: theme.colors.textSecondary },
              ]}
              numberOfLines={2}
            >
              {b.description}
            </Text>
          ) : null}

          {/* Rejection Alert if rejected */}
          {isRejected && b.rejectionReason && (
            <View
              style={[
                styles.rejectionBox,
                {
                  backgroundColor: theme.colors.dangerBg,
                  borderColor: theme.colors.danger,
                },
              ]}
            >
              <AppIcon
                name="alert-circle"
                size={14}
                color={theme.colors.danger}
              />
              <Text
                style={[styles.rejectionText, { color: theme.colors.danger }]}
                numberOfLines={2}
              >
                Audit feedback: {b.rejectionReason}
              </Text>
            </View>
          )}

          {/* Operational Micro-Stats Strip */}
          <View
            style={[
              styles.telemetryStrip,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.borderLight,
              },
            ]}
          >
            <View style={styles.telemetryItem}>
              <AppIcon name="package" size={13} color={theme.colors.info} />
              <Text
                style={[
                  styles.telemetryText,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {servicesCount} Services
              </Text>
            </View>

            <View
              style={[
                styles.telemetryDivider,
                { backgroundColor: theme.colors.borderLight },
              ]}
            />

            <View style={styles.telemetryItem}>
              <AppIcon name="camera" size={13} color={theme.colors.secondary} />
              <Text
                style={[
                  styles.telemetryText,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {mediaCount} Photos
              </Text>
            </View>

            <View
              style={[
                styles.telemetryDivider,
                { backgroundColor: theme.colors.borderLight },
              ]}
            />

            <View style={styles.telemetryItem}>
              <AppIcon name="tag" size={13} color={theme.colors.warning} />
              <Text
                style={[
                  styles.telemetryText,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {offersCount} Deals
              </Text>
            </View>
          </View>

          {/* Action Row */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                haptics.selection();
                onManage(b.id);
              }}
              style={[
                styles.manageBtn,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.manageBtnText,
                  { color: theme.colors.textInverse },
                ]}
              >
                Manage Operations
              </Text>
              <AppIcon
                name="arrow-right"
                size={14}
                color={theme.colors.textInverse}
              />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                haptics.light();
                onPreview(b.id);
              }}
              style={[
                styles.previewBtn,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.borderDefault,
                },
              ]}
            >
              <AppIcon
                name="external-link"
                size={13}
                color={theme.colors.textPrimary}
              />
              <Text
                style={[
                  styles.previewBtnText,
                  { color: theme.colors.textPrimary },
                ]}
              >
                Preview
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  bannerWrapper: {
    width: '100%',
    height: 130,
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  bannerTopOverlay: {
    position: 'absolute',
    top: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  categoryPillText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  placeholderBanner: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  placeholderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryPillLight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryPillLightText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  statusBadgeInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusBadgeInlineText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  contentWrap: {
    padding: 16,
  },
  businessTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  locationText: {
    fontSize: 12,
    fontWeight: '500',
  },
  descriptionText: {
    fontSize: 13,
    marginTop: 8,
    lineHeight: 19,
  },
  rejectionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 10,
  },
  rejectionText: {
    fontSize: 12,
    flex: 1,
  },
  telemetryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 12,
  },
  telemetryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  telemetryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  telemetryDivider: {
    width: 1,
    height: 16,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  manageBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
  },
  manageBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  previewBtn: {
    flex: 0.9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  previewBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
