import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Image,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../../../../providers/ThemeProvider';
import AppIcon from '../../../../../components/common/AppIcon';
import { Badge } from '../../../../../components/ui/Badge';
import {
  Business,
  BusinessOffer,
  BusinessReview,
  BusinessService,
} from '../../../../../types/local.types';
import { haptics } from '../../../../../utils/haptics';

interface OverviewTabProps {
  business: Business;
  media: any[];
  services: BusinessService[];
  offers: BusinessOffer[];
  reviews: BusinessReview[];
  completeness?: { score: number; missingFields: string[] } | null;
  isUploadingCover: boolean;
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
  onQuickChangeCover,
  onOpenEditProfile,
  onRequestVerification,
  isRequestingVerification,
  onNavigateTab,
  onAddService,
  onAddOffer,
  onAddPhoto,
}: OverviewTabProps) {
  const theme = useTheme();

  const safeMedia: any[] = Array.isArray(media)
    ? media
    : Array.isArray((media as any)?.media)
      ? (media as any).media
      : Array.isArray((media as any)?.data)
        ? (media as any).data
        : [];

  const safeServices: BusinessService[] = Array.isArray(services)
    ? services
    : Array.isArray((services as any)?.services)
      ? (services as any).services
      : Array.isArray((services as any)?.data)
        ? (services as any).data
        : [];

  const safeOffers: BusinessOffer[] = Array.isArray(offers)
    ? offers
    : Array.isArray((offers as any)?.offers)
      ? (offers as any).offers
      : Array.isArray((offers as any)?.data)
        ? (offers as any).data
        : [];

  const safeReviews: BusinessReview[] = Array.isArray(reviews)
    ? reviews
    : Array.isArray((reviews as any)?.reviews)
      ? (reviews as any).reviews
      : Array.isArray((reviews as any)?.data)
        ? (reviews as any).data
        : [];

  const coverMedia =
    safeMedia.find((m: any) => m?.mediaType === 'cover') || safeMedia[0];
  const coverUri = coverMedia?.url || (business as any)?.coverImageUrl;

  const isVerified = business?.verificationStatus?.toUpperCase() === 'VERIFIED';
  const isPending =
    !business?.verificationStatus ||
    business?.verificationStatus?.toUpperCase() === 'PENDING';

  return (
    <View style={styles.container}>
      {/* 1. Storefront Hero Banner Card */}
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
                No storefront banner uploaded yet
              </Text>
            </View>
          )}

          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.65)']}
            style={StyleSheet.absoluteFill}
          />

          {/* Badges on Banner */}
          <View style={styles.bannerBadges}>
            <View
              style={[
                styles.pillBadge,
                {
                  backgroundColor: theme.colors.overlay,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <Text
                style={[
                  styles.pillBadgeText,
                  { color: theme.colors.textInverse },
                ]}
              >
                STOREFRONT BANNER
              </Text>
            </View>

            <View
              style={[
                styles.pillBadge,
                {
                  backgroundColor: theme.colors.overlay,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <Text
                style={[
                  styles.pillBadgeText,
                  { color: theme.colors.textInverse },
                ]}
              >
                {business.category?.toUpperCase() || 'VENUE'}
              </Text>
            </View>
          </View>

          {/* Quick change cover button */}
          <View style={styles.bannerActionWrap}>
            <TouchableOpacity
              onPress={() => {
                haptics.light();
                onQuickChangeCover();
              }}
              disabled={isUploadingCover}
              activeOpacity={0.8}
              style={[
                styles.changeBannerBtn,
                {
                  backgroundColor: theme.colors.overlay,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              {isUploadingCover ? (
                <ActivityIndicator
                  size="small"
                  color={theme.colors.textInverse}
                />
              ) : (
                <AppIcon
                  name="camera"
                  size={13}
                  color={theme.colors.textInverse}
                />
              )}
              <Text
                style={[
                  styles.changeBannerText,
                  { color: theme.colors.textInverse },
                ]}
              >
                {isUploadingCover ? 'Uploading...' : 'Change Banner'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 2. Listing Quality Score Card */}
      {completeness && (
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
              style={[
                styles.sectionTitle,
                { color: theme.isDark ? '#F8FAFC' : '#0F172A' },
              ]}
            >
              Listing Quality Score
            </Text>
            <Text style={[styles.scoreValue, { color: '#059669' }]}>
              {completeness.score}%
            </Text>
          </View>
          <Text
            style={[
              styles.scoreSubtitle,
              { color: theme.colors.textSecondary },
            ]}
          >
            {completeness.missingFields?.length > 0
              ? `Missing fields: ${completeness.missingFields.join(', ')}`
              : '✓ Listing is 100% complete and optimized for traveler discovery.'}
          </Text>
        </View>
      )}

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
            style={[
              styles.sectionTitle,
              { color: theme.isDark ? '#F8FAFC' : '#0F172A' },
            ]}
          >
            Business Details
          </Text>
          <TouchableOpacity
            onPress={() => {
              haptics.light();
              onOpenEditProfile();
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
              Edit Store Info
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
              Category:
            </Text>
            <Text
              style={[styles.detailVal, { color: theme.colors.textPrimary }]}
            >
              {business.category?.toUpperCase() || 'STAY'}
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
              Verification:
            </Text>
            <Badge
              label={business.verificationStatus?.toUpperCase() || 'PENDING'}
              variant={isVerified ? 'verified' : 'warning'}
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
              City:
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
                Phone:
              </Text>
              <Text
                style={[styles.detailVal, { color: theme.colors.textPrimary }]}
              >
                {business.phone}
              </Text>
            </View>
          ) : null}

          {business.whatsapp ? (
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
                WhatsApp:
              </Text>
              <Text
                style={[styles.detailVal, { color: theme.colors.textPrimary }]}
              >
                {business.whatsapp}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Verification Request Action */}
        {!isVerified && (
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
                {isPending ? 'Verification Under Review' : 'Get Verified Badge'}
              </Text>
              <Text
                style={[
                  styles.verificationSub,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Verified sanctuaries get 3x higher traveler bookings and
                priority search placement.
              </Text>
            </View>

            {isPending ? (
              <TouchableOpacity
                onPress={() => {
                  haptics.selection();
                  onRequestVerification();
                }}
                disabled={isRequestingVerification}
                style={[
                  styles.verifyBtn,
                  { backgroundColor: theme.colors.primary },
                ]}
              >
                <Text
                  style={[
                    styles.verifyBtnText,
                    { color: theme.colors.textInverse },
                  ]}
                >
                  {isRequestingVerification ? 'Submitting...' : 'Request Audit'}
                </Text>
              </TouchableOpacity>
            ) : null}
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
            style={[
              styles.sectionTitle,
              { color: theme.isDark ? '#F8FAFC' : '#0F172A' },
            ]}
          >
            Services & Packages ({safeServices.length})
          </Text>
          <TouchableOpacity
            onPress={() => {
              haptics.light();
              onAddService();
            }}
            style={[styles.cardActionBtn, { backgroundColor: '#059669' }]}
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
          {safeServices.length} active service(s) listed for traveler
          reservations.
        </Text>

        <TouchableOpacity
          onPress={() => onNavigateTab('SERVICES')}
          style={styles.viewAllRow}
        >
          <Text style={[styles.viewAllText, { color: '#059669' }]}>
            View & Manage All Services →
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
            style={[
              styles.sectionTitle,
              { color: theme.isDark ? '#F8FAFC' : '#0F172A' },
            ]}
          >
            Storefront & Gallery ({safeMedia.length})
          </Text>
          <TouchableOpacity
            onPress={() => {
              haptics.light();
              onAddPhoto();
            }}
            style={[styles.cardActionBtn, { backgroundColor: '#059669' }]}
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
          {safeMedia.length} photos active on your public profile.
        </Text>

        <TouchableOpacity
          onPress={() => onNavigateTab('PHOTOS')}
          style={styles.viewAllRow}
        >
          <Text style={[styles.viewAllText, { color: theme.colors.primary }]}>
            View & Manage All Photos →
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
