import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Image,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import AppIcon from '../../../../../components/common/AppIcon';
import { Badge } from '../../../../../components/ui/Badge';
import { ChecklistRow, RetryErrorState } from '../../../../../components/ui';
import {
  Business,
  BusinessOffer,
  BusinessReview,
  BusinessService,
} from '../../../../../types/local.types';
import { haptics } from '../../../../../utils/haptics';
import {
  getBusinessCompleteness,
  getBusinessCounts,
  getBusinessStatusDisplay,
  resolveBusinessCoverUrl,
} from '../../../../../utils/businessSelectors';

interface OverviewTabProps {
  business: Business;
  media: any[];
  services: BusinessService[];
  offers: BusinessOffer[];
  reviews: BusinessReview[];
  completeness?: any;
  isUploadingCover: boolean;
  coverUploadError?: string | null;
  onQuickChangeCover: () => void;
  onOpenEditProfile: () => void;
  onRequestVerification: () => void;
  isRequestingVerification: boolean;
  onNavigateTab: (tab: any) => void;
  onAddService: () => void;
  onAddOffer: () => void;
  onAddPhoto: () => void;
}

export function OverviewTab({
  business,
  media,
  services,
  offers,
  reviews,
  completeness,
  isUploadingCover,
  coverUploadError,
  onQuickChangeCover,
  onOpenEditProfile,
  onRequestVerification,
  isRequestingVerification,
  onNavigateTab,
  onAddService,
  onAddPhoto,
}: OverviewTabProps) {
  const theme = useTheme();

  const counts = getBusinessCounts(business, {
    services,
    media,
    offers,
    reviews,
  });
  const completenessState = getBusinessCompleteness(business, completeness);
  const statusDisplay = getBusinessStatusDisplay(business);
  const coverUri = resolveBusinessCoverUrl({ ...business, media });

  return (
    <View style={styles.container}>
      {/* 1. Business Cover Photo Card (clean image + high-contrast camera button, zero cluttered overlays) */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
            padding: 0,
            overflow: 'hidden',
          },
        ]}
      >
        <View style={styles.bannerWrapper}>
          {coverUri ? (
            <Image
              source={{ uri: coverUri }}
              style={styles.bannerImage}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.emptyBanner,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <AppIcon
                name="image"
                size={32}
                color={theme.colors.textTertiary}
              />
              <Text
                style={[
                  styles.emptyBannerText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                No business cover photo uploaded yet
              </Text>
            </View>
          )}

          {/* Solid High-Contrast Cover Photo Button */}
          <View style={styles.bannerActionWrap}>
            <TouchableOpacity
              onPress={() => {
                haptics.light();
                onQuickChangeCover();
              }}
              disabled={isUploadingCover}
              activeOpacity={0.85}
              style={[
                styles.changeBannerBtn,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.borderStrong,
                },
              ]}
            >
              {isUploadingCover ? (
                <ActivityIndicator
                  size="small"
                  color={theme.colors.textPrimary}
                />
              ) : (
                <AppIcon
                  name="camera"
                  size={14}
                  color={theme.colors.textPrimary}
                />
              )}
              <Text
                style={[
                  styles.changeBannerText,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {isUploadingCover ? 'Uploading...' : 'Change Cover'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 2. Profile Completeness Card (Single source of truth between score and copy) */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <View style={styles.rowBetween}>
          <Text
            style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}
          >
            Profile Completeness
          </Text>
          <Text
            style={[
              styles.scoreValue,
              {
                color:
                  completenessState.score >= 100
                    ? theme.colors.success
                    : theme.colors.primary,
              },
            ]}
          >
            {completenessState.score}%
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
                width: `${completenessState.score}%`,
                backgroundColor:
                  completenessState.score >= 100
                    ? theme.colors.success
                    : theme.colors.primary,
              },
            ]}
          />
        </View>

        <Text
          style={[styles.scoreSubtitle, { color: theme.colors.textSecondary }]}
        >
          {completenessState.summaryText}
        </Text>

        {coverUploadError ? (
          <View style={{ marginTop: 10 }}>
            <RetryErrorState
              title="Cover upload failed"
              message={coverUploadError}
              onRetry={onQuickChangeCover}
              retryLabel="Retry Upload"
            />
          </View>
        ) : null}

        {Array.isArray(completenessState.checklist) &&
          completenessState.checklist.length > 0 && (
            <View style={{ marginTop: 10 }}>
              {completenessState.checklist.map((item, idx, arr) => {
                const targetTab =
                  item.key === 'photos'
                    ? 'PHOTOS'
                    : item.key === 'pricing'
                      ? 'SERVICES'
                      : 'PROFILE';
                return (
                  <ChecklistRow
                    key={item.key}
                    completed={item.completed}
                    label={item.label}
                    subtitle={item.completed ? 'Complete' : item.actionHint}
                    actionLabel={item.completed ? 'Edit' : 'Add'}
                    onPress={() => onNavigateTab(targetTab)}
                    showDivider={idx < arr.length - 1}
                  />
                );
              })}
            </View>
          )}
      </View>

      {/* 3. Business Details Card */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <View style={[styles.rowBetween, { marginBottom: 10 }]}>
          <Text
            style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}
          >
            Business Profile
          </Text>
          <TouchableOpacity
            onPress={() => {
              haptics.light();
              onNavigateTab('PROFILE');
            }}
            activeOpacity={0.8}
            style={[
              styles.editProfileBtn,
              {
                backgroundColor: theme.colors.primaryBg,
                borderColor: theme.colors.borderLight,
              },
            ]}
          >
            <AppIcon name="edit-3" size={13} color={theme.colors.textPrimary} />
            <Text
              style={[
                styles.editProfileBtnText,
                { color: theme.colors.textPrimary },
              ]}
            >
              Edit Profile
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.detailsList}>
          <View
            style={[
              styles.detailRow,
              { borderBottomColor: theme.colors.borderLight },
            ]}
          >
            <Text
              style={[styles.detailKey, { color: theme.colors.textSecondary }]}
            >
              Category
            </Text>
            <Text
              style={[styles.detailVal, { color: theme.colors.textPrimary }]}
            >
              {business.category?.replace(/_/g, ' ').toUpperCase() ||
                'BUSINESS'}
            </Text>
          </View>

          <View
            style={[
              styles.detailRow,
              { borderBottomColor: theme.colors.borderLight },
            ]}
          >
            <Text
              style={[styles.detailKey, { color: theme.colors.textSecondary }]}
            >
              Status
            </Text>
            <Badge
              label={statusDisplay.label}
              variant={
                statusDisplay.tone === 'verified'
                  ? 'verified'
                  : statusDisplay.tone === 'danger'
                    ? 'danger'
                    : 'warning'
              }
            />
          </View>

          <View
            style={[
              styles.detailRow,
              { borderBottomColor: theme.colors.borderLight },
            ]}
          >
            <Text
              style={[styles.detailKey, { color: theme.colors.textSecondary }]}
            >
              Location
            </Text>
            <Text
              style={[styles.detailVal, { color: theme.colors.textPrimary }]}
            >
              {business.city || 'Not set'}, {business.country || 'India'}
            </Text>
          </View>

          {business.phone ? (
            <View
              style={[
                styles.detailRow,
                { borderBottomColor: theme.colors.borderLight },
              ]}
            >
              <Text
                style={[
                  styles.detailKey,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Phone
              </Text>
              <Text
                style={[styles.detailVal, { color: theme.colors.textPrimary }]}
              >
                {business.phone}
              </Text>
            </View>
          ) : null}

          {business.whatsapp || business.whatsappNumber ? (
            <View
              style={[
                styles.detailRow,
                { borderBottomColor: theme.colors.borderLight },
              ]}
            >
              <Text
                style={[
                  styles.detailKey,
                  { color: theme.colors.textSecondary },
                ]}
              >
                WhatsApp
              </Text>
              <Text
                style={[styles.detailVal, { color: theme.colors.textPrimary }]}
              >
                {business.whatsapp || business.whatsappNumber}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Verification Action (shown once when not verified) */}
        {!statusDisplay.isVerified && (
          <View
            style={[
              styles.verificationBox,
              {
                backgroundColor: theme.colors.warningBg,
                borderColor: theme.colors.warning,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.verificationTitle,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {statusDisplay.isUnderReview
                  ? 'Your business is under review'
                  : 'Submit Business for Review'}
              </Text>
              <Text
                style={[
                  styles.verificationSub,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Verified businesses publish to traveler search and earn higher
                booking trust.
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => {
                haptics.selection();
                onRequestVerification();
              }}
              disabled={isRequestingVerification}
              style={[
                styles.verifyBtn,
                { backgroundColor: theme.colors.businessAccent },
              ]}
            >
              <Text
                style={[
                  styles.verifyBtnText,
                  { color: theme.colors.businessAccentOn },
                ]}
              >
                {isRequestingVerification ? 'Submitting...' : 'Upload KYC'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* 4. Quick Services Preview Card */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <View style={styles.rowBetween}>
          <Text
            style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}
          >
            Services ({counts.services})
          </Text>
          <TouchableOpacity
            onPress={() => {
              haptics.light();
              onAddService();
            }}
            style={[
              styles.cardActionBtn,
              { backgroundColor: theme.colors.primary },
            ]}
          >
            <AppIcon name="plus" size={12} color={theme.colors.textInverse} />
            <Text
              style={[
                styles.cardActionBtnText,
                { color: theme.colors.textInverse },
              ]}
            >
              Add Service
            </Text>
          </TouchableOpacity>
        </View>

        <Text
          style={[styles.cardMetaText, { color: theme.colors.textSecondary }]}
        >
          {counts.services} service(s) configured for traveler bookings.
        </Text>

        <TouchableOpacity
          onPress={() => onNavigateTab('SERVICES')}
          style={styles.viewAllRow}
        >
          <Text style={[styles.viewAllText, { color: theme.colors.primary }]}>
            Manage Services →
          </Text>
        </TouchableOpacity>
      </View>

      {/* 5. Quick Photos Preview Card */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <View style={styles.rowBetween}>
          <Text
            style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}
          >
            Photos ({counts.photos})
          </Text>
          <TouchableOpacity
            onPress={() => {
              haptics.light();
              onAddPhoto();
            }}
            style={[
              styles.cardActionBtn,
              { backgroundColor: theme.colors.primary },
            ]}
          >
            <AppIcon name="plus" size={12} color={theme.colors.textInverse} />
            <Text
              style={[
                styles.cardActionBtnText,
                { color: theme.colors.textInverse },
              ]}
            >
              Add Photo
            </Text>
          </TouchableOpacity>
        </View>

        <Text
          style={[styles.cardMetaText, { color: theme.colors.textSecondary }]}
        >
          {counts.photos} photo(s) on your business profile.
        </Text>

        <TouchableOpacity
          onPress={() => onNavigateTab('PHOTOS')}
          style={styles.viewAllRow}
        >
          <Text style={[styles.viewAllText, { color: theme.colors.primary }]}>
            Manage Photos →
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  bannerWrapper: {
    height: 160,
    width: '100%',
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  emptyBanner: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBannerText: {
    fontSize: 12,
    marginTop: 6,
  },
  bannerBadges: {
    position: 'absolute',
    top: 10,
    left: 12,
    flexDirection: 'row',
    gap: 6,
  },
  pillBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  pillBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  bannerActionWrap: {
    position: 'absolute',
    bottom: 10,
    right: 12,
  },
  changeBannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  changeBannerText: {
    fontSize: 11,
    fontWeight: '700',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  scoreValue: {
    fontSize: 18,
    fontWeight: '900',
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 8,
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  scoreSubtitle: {
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  editProfileBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  detailsList: {
    marginTop: 4,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  detailKey: {
    fontSize: 12,
    fontWeight: '500',
  },
  detailVal: {
    fontSize: 12,
    fontWeight: '700',
  },
  verificationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 14,
    gap: 12,
  },
  verificationTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  verificationSub: {
    fontSize: 11,
    marginTop: 2,
    lineHeight: 16,
  },
  verifyBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  verifyBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  cardActionBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardMetaText: {
    fontSize: 12,
    marginTop: 6,
  },
  viewAllRow: {
    marginTop: 10,
    paddingTop: 8,
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
