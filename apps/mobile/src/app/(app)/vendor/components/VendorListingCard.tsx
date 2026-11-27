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
import {
  getBusinessCompleteness,
  getBusinessCounts,
  getBusinessStatusDisplay,
  resolveBusinessCoverUrl,
} from '../../../../utils/businessSelectors';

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

  const statusDisplay = getBusinessStatusDisplay(b);
  const counts = getBusinessCounts(b);
  const completeness = getBusinessCompleteness(b);
  const coverUrl = resolveBusinessCoverUrl(b);

  const categoryLabel = b.category
    ? b.category.replace(/_/g, ' ').toUpperCase()
    : 'BUSINESS';

  const statusColors =
    statusDisplay.tone === 'verified'
      ? {
          bg: theme.colors.successBg,
          border: theme.colors.success,
          text: theme.colors.success,
        }
      : statusDisplay.tone === 'danger'
        ? {
            bg: theme.colors.dangerBg,
            border: theme.colors.danger,
            text: theme.colors.danger,
          }
        : {
            bg: theme.colors.warningBg,
            border: theme.colors.warning,
            text: theme.colors.warning,
          };

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={`Manage ${b.businessName}, ${statusDisplay.label}`}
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
        {/* Clean Cover Image without text overlays */}
        {coverUrl ? (
          <View style={styles.bannerWrapper}>
            <Image
              source={{ uri: coverUrl }}
              style={styles.bannerImage}
              resizeMode="cover"
            />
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
            <AppIcon name="image" size={22} color={theme.colors.textTertiary} />
            <Text
              style={[
                styles.placeholderText,
                { color: theme.colors.textTertiary },
              ]}
            >
              No cover photo yet
            </Text>
          </View>
        )}

        {/* Card Content Body */}
        <View style={styles.contentWrap}>
          {/* Category + Single Status Chip outside photo */}
          <View style={styles.metaHeaderRow}>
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
                  backgroundColor: statusColors.bg,
                  borderColor: statusColors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: statusColors.text,
                  },
                ]}
              />
              <Text
                style={[
                  styles.statusBadgeInlineText,
                  { color: statusColors.text },
                ]}
              >
                {statusDisplay.label}
              </Text>
            </View>
          </View>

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
              {b.city || 'Location not set'}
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

          {/* Completeness Meter */}
          <View style={styles.completenessBox}>
            <View style={styles.completenessHeader}>
              <Text
                style={[
                  styles.completenessLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Profile completeness
              </Text>
              <Text
                style={[
                  styles.completenessPct,
                  { color: theme.colors.primary },
                ]}
              >
                {completeness.score}%
              </Text>
            </View>
            <View
              style={[
                styles.progressTrack,
                { backgroundColor: theme.colors.borderLight },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${completeness.score}%`,
                    backgroundColor:
                      completeness.score >= 100
                        ? theme.colors.success
                        : theme.colors.primary,
                  },
                ]}
              />
            </View>
          </View>

          {/* Review Alert if rejected */}
          {statusDisplay.isRejected && b.rejectionReason && (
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
                Review feedback: {b.rejectionReason}
              </Text>
            </View>
          )}

          {/* Unified Single-Source-of-Truth Counts Strip */}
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
                {counts.services} Services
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
                {counts.photos} Photos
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
                {counts.offers} Offers
              </Text>
            </View>
          </View>

          {/* Action Row */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Manage ${b.businessName}`}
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
                Manage Business
              </Text>
              <AppIcon
                name="arrow-right"
                size={14}
                color={theme.colors.textInverse}
              />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Preview ${b.businessName} as traveler`}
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
    height: 132,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  placeholderBanner: {
    height: 92,
    borderBottomWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  placeholderText: {
    fontSize: 11,
    fontWeight: '600',
  },
  metaHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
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
    fontSize: 10,
    fontWeight: '700',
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
  completenessBox: {
    marginTop: 12,
    gap: 6,
  },
  completenessHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  completenessLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  completenessPct: {
    fontSize: 12,
    fontWeight: '800',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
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
