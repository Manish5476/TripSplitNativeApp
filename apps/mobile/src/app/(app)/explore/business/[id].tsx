import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '../../../../providers/ThemeProvider';
import { LinearGradient } from 'expo-linear-gradient';

function TornPaperEdge({
  color = '#FFFFFF',
  height = 20,
}: {
  color?: string;
  height?: number;
}) {
  return (
    <Svg
      viewBox="0 0 1200 40"
      preserveAspectRatio="none"
      style={{ width: '100%', height }}
    >
      <Path
        d="M0,0 L1200,0 L1200,12 L1170,22 L1140,14 L1110,26 L1070,10 L1040,24 L1000,12 L960,28 L930,16 L900,24 L860,10 L820,25 L780,14 L750,26 L710,12 L670,22 L630,10 L590,26 L550,14 L520,28 L480,12 L440,24 L400,10 L360,26 L320,12 L280,24 L240,10 L200,26 L160,14 L120,28 L80,12 L40,24 L0,12 Z"
        fill={color}
      />
    </Svg>
  );
}
import { Typography } from '../../../../components/ui/Typography';
import { Button } from '../../../../components/ui/Button';
import { Badge } from '../../../../components/ui/Badge';
import { GlassCard } from '../../../../components/ui/GlassCard';
import { GlobalBackground } from '../../../../components/ui/GlobalBackground';
import GlobalLoader from '../../../../components/common/GlobalLoader';
import AppIcon from '../../../../components/common/AppIcon';
import { haptics } from '../../../../utils/haptics';
import {
  BookingRequestModal,
  CreateReviewModal,
  ReportBusinessModal,
  VenueLocationMapCard,
} from '../../../../components/local';
import { ServiceBadges } from '../../../../components/vendor/ServiceBadges';
import { ServiceCard } from '../../../../components/vendor/ServiceCard';
import {
  useBusinessDetail,
  useBusinessServices,
  useBusinessOffers,
  useBusinessReviews,
  useReviewsSummary,
  useRecordInteraction,
} from '../../../../hooks/useLocal';
import { formatAmount } from '../../../../utils/formatters';

export default function BusinessDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const recordInteraction = useRecordInteraction();

  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [serviceFilter, setServiceFilter] = useState<
    'all' | 'rooms' | 'dining' | 'packages'
  >('all');

  const { data: business, isLoading: isLoadingBusiness } =
    useBusinessDetail(id);
  const { data: services = [] } = useBusinessServices(id);
  const { data: offers = [] } = useBusinessOffers(id);
  const { data: reviews = [] } = useBusinessReviews(id);
  const { data: summary } = useReviewsSummary(id);

  const filteredServices = services.filter(svc => {
    if (serviceFilter === 'all') return true;
    if (serviceFilter === 'rooms') return svc.serviceType === 'room';
    if (serviceFilter === 'dining') {
      return (
        svc.serviceType === 'table' ||
        svc.serviceType === 'menu_item' ||
        Boolean(svc.attributes?.cuisine)
      );
    }
    if (serviceFilter === 'packages') {
      return (
        svc.serviceType === 'package' ||
        svc.serviceType === 'activity' ||
        svc.serviceType === 'tour' ||
        svc.serviceType === 'rental_unit'
      );
    }
    return true;
  });

  const hasDiningServices = services.some(
    svc =>
      svc.serviceType === 'table' ||
      svc.serviceType === 'menu_item' ||
      Boolean(svc.attributes?.cuisine),
  );
  const hasRoomServices = services.some(svc => svc.serviceType === 'room');
  const hasPackageServices = services.some(
    svc =>
      svc.serviceType === 'package' ||
      svc.serviceType === 'activity' ||
      svc.serviceType === 'tour' ||
      svc.serviceType === 'rental_unit',
  );

  if (isLoadingBusiness || !business) {
    return <GlobalLoader message="Loading business details..." />;
  }

  const handleCall = () => {
    if (business.phone) {
      recordInteraction.mutate({ id: business.id, type: 'call' });
      Linking.openURL(`tel:${business.phone}`);
    } else {
      Alert.alert('Notice', 'Phone number not provided.');
    }
  };

  const handleWhatsApp = () => {
    if (business.whatsapp || business.phone) {
      recordInteraction.mutate({ id: business.id, type: 'whatsapp' });
      const num = business.whatsapp || business.phone;
      Linking.openURL(`https://wa.me/${num?.replace(/[^0-9]/g, '')}`);
    } else {
      Alert.alert('Notice', 'WhatsApp contact not available.');
    }
  };

  const handleDirections = () => {
    recordInteraction.mutate({ id: business.id, type: 'directions' });
    if (business.googleMapsUrl) {
      Linking.openURL(business.googleMapsUrl);
      return;
    }
    if (
      business.latitude != null &&
      business.longitude != null &&
      (business.latitude !== 0 || business.longitude !== 0)
    ) {
      Linking.openURL(
        `https://maps.google.com/?q=${business.latitude},${business.longitude}`,
      );
      return;
    }
    const query = encodeURIComponent(
      `${business.businessName}, ${business.address}, ${business.city}`,
    );
    Linking.openURL(`https://maps.google.com/?q=${query}`);
  };

  const coverUrl =
    business.media?.find(m => m.mediaType === 'cover')?.url ||
    business.media?.[0]?.url;

  return (
    <GlobalBackground>
      <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + 90 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Floating Controls Bar */}
          <View
            style={[
              styles.topFloatingBar,
              { top: insets.top + (Platform.OS === 'web' ? 12 : 8) },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                haptics.light();
                router.back();
              }}
              style={styles.circleBtn}
            >
              <AppIcon name="arrow-left" size={18} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  haptics.light();
                  router.push(
                    `/(app)/explore/compare?ids=${business.id}` as any,
                  );
                }}
                style={styles.circleBtn}
              >
                <AppIcon name="columns" size={16} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  haptics.light();
                  setReportModalVisible(true);
                }}
                style={styles.circleBtn}
              >
                <AppIcon name="flag" size={16} color="#F87171" />
              </TouchableOpacity>
            </View>
          </View>

          {/* ─────────────────────────────────────────────────────────────
           * IMAGE 2: EDITORIAL SHOP HEADER & MONOGRAM OVERVIEW
           * ───────────────────────────────────────────────────────────── */}
          <View
            style={[
              styles.editorialCard,
              {
                paddingTop: insets.top + 54,
                backgroundColor: theme.isDark ? '#141E18' : '#FAF8F5',
              },
            ]}
          >
            {/* Top Monogram and Business Name Row */}
            <View style={styles.editorialHeaderRow}>
              <View style={styles.monogramRow}>
                <Text
                  style={[
                    styles.editorialInitialText,
                    { color: theme.isDark ? '#E2E8F0' : '#0F172A' },
                  ]}
                >
                  {business.businessName?.charAt(0).toUpperCase() || 'W'}
                </Text>
                <View style={styles.editorialTitleWrapper}>
                  <Text
                    style={[
                      styles.editorialTitleText,
                      { color: theme.isDark ? '#F8FAFC' : '#0F172A' },
                    ]}
                    numberOfLines={2}
                  >
                    {business.businessName?.slice(1) || 'akeru Spot'}
                  </Text>
                  <Text
                    style={[
                      styles.editorialSubtitleText,
                      { color: theme.isDark ? '#94A3B8' : '#64748B' },
                    ]}
                  >
                    Verified Host & Partner · {business.city || 'Local Area'}
                  </Text>
                </View>
              </View>

              {/* CO2 100 PPM / Eco Cloud Badge (Image 2 Signature Element) */}
              <View
                style={[
                  styles.ecoCloudPill,
                  {
                    backgroundColor: theme.isDark
                      ? 'rgba(16, 185, 129, 0.15)'
                      : 'rgba(5, 150, 105, 0.1)',
                    borderColor: 'rgba(5, 150, 105, 0.25)',
                  },
                ]}
              >
                <AppIcon name="cloud" size={14} color="#059669" />
                <Text style={styles.ecoCloudText}>CO2 100 PPM</Text>
              </View>
            </View>

            {/* Badges and Editorial Chips */}
            <View style={styles.editorialChipsRow}>
              {business.isSponsored && (
                <View style={[styles.editorialChip, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
                  <Text style={[styles.editorialChipText, { color: '#F59E0B' }]}>Featured Spot</Text>
                </View>
              )}
              {business.verificationStatus?.toUpperCase() === 'VERIFIED' && (
                <View style={[styles.editorialChip, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                  <Text style={[styles.editorialChipText, { color: '#10B981' }]}>✓ Verified Venue</Text>
                </View>
              )}
              <View style={styles.editorialChip}>
                <Text style={[styles.editorialChipText, { color: theme.isDark ? '#CBD5E1' : '#334155' }]}>
                  {business.category?.toUpperCase() || 'LOCAL'}
                </Text>
              </View>
              {business.rating !== undefined && (
                <View style={styles.editorialChip}>
                  <Text style={[styles.editorialChipText, { color: '#F59E0B', fontWeight: '700' }]}>
                    ★ {business.rating.toFixed(1)}
                  </Text>
                </View>
              )}
            </View>

            {/* Poetic Tagline Quote */}
            <Text
              style={[
                styles.editorialQuoteText,
                { color: theme.isDark ? '#94A3B8' : '#64748B' },
              ]}
              numberOfLines={2}
            >
              {business.description ||
                'What does not change is the playing heart, and what does not change is the hospitality and ingenuity.'}
            </Text>

            {/* Torn Paper Deckle Edge Transition */}
            <View style={styles.tornPaperWrapper}>
              <TornPaperEdge
                color={theme.isDark ? '#141E18' : '#FAF8F5'}
                height={22}
              />
            </View>
          </View>

          {/* Full-bleed Scenic Storefront Photo Banner */}
          <View style={styles.imageGallery}>
            <Image
              source={{
                uri:
                  coverUrl ||
                  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200',
              }}
              style={styles.mainImage}
              resizeMode="cover"
            />

            {/* Bottom Gradient for smooth transition */}
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.75)']}
              style={styles.bottomGradient}
            />

            {/* Bottom In-Image Badge */}
            <View style={styles.galleryBottomOverlay}>
              <View style={styles.photoCountBadge}>
                <AppIcon name="shield" size={11} color="#10B981" />
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: '#FFFFFF', fontSize: 11, marginLeft: 4 }}
                >
                  Authentic Storefront Verified
                </Typography>
              </View>
            </View>
          </View>

          {/* Core Business Info & Details */}
          <View style={styles.sectionPadding}>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginTop: 4 }}
            >
              📍 {business.address}, {business.city}, {business.country}
            </Typography>

            {/* Rating Summary Banner */}
            {business.rating !== undefined && (
              <View
                style={[
                  styles.ratingBanner,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <View style={styles.ratingNumber}>
                  <Typography
                    variant="h2"
                    weight="bold"
                    style={{ color: '#F59E0B' }}
                  >
                    {business.rating.toFixed(1)}
                  </Typography>
                  <AppIcon name="star" size={20} color="#F59E0B" />
                </View>
                <View style={styles.ratingStats}>
                  <Typography
                    variant="body"
                    weight="semibold"
                    style={{ color: theme.colors.textPrimary }}
                  >
                    {business.reviewCount || 0} Authenticated Reviews
                  </Typography>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textTertiary }}
                  >
                    Reviews backed by confirmed reservations & community checks
                  </Typography>
                </View>
              </View>
            )}

            {/* Description */}
            {business.description && (
              <View style={styles.block}>
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary, marginBottom: 6 }}
                >
                  About
                </Typography>
                <Typography
                  variant="body"
                  style={{ color: theme.colors.textSecondary, lineHeight: 22 }}
                >
                  {business.description}
                </Typography>
              </View>
            )}

            {/* Photos & Storefront Gallery */}
            {business.media && business.media.length > 1 && (
              <View style={styles.block}>
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary, marginBottom: 10 }}
                >
                  Storefront & Photos ({business.media.length})
                </Typography>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 10 }}
                >
                  {business.media.map((m: any) => (
                    <View
                      key={m.id}
                      style={{
                        width: 140,
                        height: 96,
                        borderRadius: 12,
                        overflow: 'hidden',
                        borderWidth: 1,
                        borderColor: theme.colors.borderLight,
                      }}
                    >
                      <Image
                        source={{ uri: m.url }}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="cover"
                      />
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Active Offers */}
            {offers.length > 0 && (
              <View style={styles.block}>
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary, marginBottom: 10 }}
                >
                  Active Deals & Offers
                </Typography>
                {offers.map(offer => (
                  <GlassCard
                    key={offer.id}
                    variant="prominent"
                    padding="md"
                    style={styles.offerCard}
                  >
                    <View style={styles.offerHeader}>
                      <Badge label="SPECIAL OFFER" variant="warning" />
                      <Typography
                        variant="caption"
                        style={{ color: theme.colors.textTertiary }}
                      >
                        Valid: {offer.endAt?.split('T')[0] || 'Ongoing'}
                      </Typography>
                    </View>
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{ color: theme.colors.textPrimary, marginTop: 6 }}
                    >
                      {offer.title}
                    </Typography>
                    {offer.description && (
                      <Typography
                        variant="caption"
                        style={{
                          color: theme.colors.textSecondary,
                          marginTop: 2,
                        }}
                      >
                        {offer.description}
                      </Typography>
                    )}
                  </GlassCard>
                ))}
              </View>
            )}

            {/* Services & Menus */}
            <View style={styles.block}>
              <Typography
                variant="body"
                weight="bold"
                style={{ color: theme.colors.textPrimary, marginBottom: 8 }}
              >
                Services & Menu Catalog ({services.length})
              </Typography>

              {/* Category Filter Chips for Multi-Service Businesses */}
              {services.length > 0 &&
                ((hasDiningServices ? 1 : 0) +
                  (hasRoomServices ? 1 : 0) +
                  (hasPackageServices ? 1 : 0) >
                  1 ||
                  hasDiningServices) && (
                  <View
                    style={{
                      flexDirection: 'row',
                      flexWrap: 'wrap',
                      gap: 6,
                      marginTop: 8,
                      marginBottom: 12,
                    }}
                  >
                    {[
                      { key: 'all', label: `All (${services.length})` },
                      ...(hasRoomServices
                        ? [{ key: 'rooms', label: '🛏️ Rooms & Stays' }]
                        : []),
                      ...(hasDiningServices
                        ? [{ key: 'dining', label: '🍽️ Dining & Food' }]
                        : []),
                      ...(hasPackageServices
                        ? [{ key: 'packages', label: '🎒 Tours & Packages' }]
                        : []),
                    ].map(f => {
                      const isSel = serviceFilter === f.key;
                      return (
                        <TouchableOpacity
                          key={f.key}
                          onPress={() => setServiceFilter(f.key as any)}
                          style={{
                            paddingHorizontal: 10,
                            paddingVertical: 5,
                            borderRadius: 12,
                            borderWidth: 1,
                            borderColor: isSel
                              ? theme.colors.primary
                              : theme.colors.borderLight,
                            backgroundColor: isSel
                              ? theme.colors.primary
                              : 'transparent',
                          }}
                        >
                          <Typography
                            variant="caption"
                            weight={isSel ? 'bold' : 'normal'}
                            style={{
                              color: isSel
                                ? theme.colors.textInverse
                                : theme.colors.textSecondary,
                            }}
                          >
                            {f.label}
                          </Typography>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

              {filteredServices.length > 0 ? (
                filteredServices.map(svc => (
                  <ServiceCard
                    key={svc.id}
                    service={svc}
                    isVendor={false}
                    reviews={reviews}
                    businessRating={business.rating}
                    onBook={() => setBookingModalVisible(true)}
                    onWriteReview={() => setReviewModalVisible(true)}
                  />
                ))
              ) : (
                <GlassCard
                  variant="subtle"
                  padding="md"
                  style={{ borderRadius: 12, marginVertical: 8 }}
                >
                  <Typography
                    variant="caption"
                    style={{
                      color: theme.colors.textSecondary,
                      textAlign: 'center',
                    }}
                  >
                    {services.length > 0
                      ? 'No services found for this filter.'
                      : 'No specific service packages listed online yet. Contact the business directly via Call or WhatsApp for current rates and availability.'}
                  </Typography>
                </GlassCard>
              )}
            </View>

            {/* Venue Location & Neighborhood Map */}
            <VenueLocationMapCard
              venueName={business.businessName}
              category={business.category}
              address={business.address}
              city={business.city}
              country={business.country}
              latitude={business.latitude}
              longitude={business.longitude}
              googleMapsUrl={business.googleMapsUrl}
              phone={business.phone}
              rating={business.rating}
              reviewCount={business.reviewCount}
              cardTitle="Location & Neighborhood"
            />

            {/* Traveler Reviews Section */}
            <View style={styles.block}>
              <View style={styles.reviewsHeader}>
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary }}
                >
                  Traveler Reviews ({reviews.length})
                </Typography>
                <TouchableOpacity onPress={() => setReviewModalVisible(true)}>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{ color: theme.colors.primary }}
                  >
                    + Write Review
                  </Typography>
                </TouchableOpacity>
              </View>

              {reviews.length === 0 ? (
                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textTertiary,
                    fontStyle: 'italic',
                    marginTop: 8,
                  }}
                >
                  No reviews yet. Be the first verified traveler to leave
                  feedback!
                </Typography>
              ) : (
                reviews.map((rev: any) => (
                  <View
                    key={rev.id}
                    style={[
                      styles.reviewCard,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors.borderLight,
                      },
                    ]}
                  >
                    <View style={styles.reviewCardHeader}>
                      <View style={styles.ratingRow}>
                        <AppIcon name="star" size={14} color="#F59E0B" />
                        <Typography
                          variant="caption"
                          weight="bold"
                          style={{
                            color: theme.colors.textPrimary,
                            marginLeft: 4,
                          }}
                        >
                          {rev.rating} / 5
                        </Typography>
                      </View>
                      <Badge
                        label={
                          rev.provenance === 'VERIFIED_BOOKING'
                            ? '✓ Verified Stay'
                            : 'Direct'
                        }
                        variant={
                          rev.provenance === 'VERIFIED_BOOKING'
                            ? 'verified'
                            : 'neutral'
                        }
                      />
                    </View>

                    {rev.comment && (
                      <Typography
                        variant="body"
                        style={{
                          color: theme.colors.textSecondary,
                          marginTop: 8,
                          fontSize: 13,
                          lineHeight: 19,
                        }}
                      >
                        {rev.comment}
                      </Typography>
                    )}

                    {rev.vendorReply && (
                      <View
                        style={[
                          styles.vendorReplyBox,
                          { backgroundColor: theme.colors.borderLight },
                        ]}
                      >
                        <Typography
                          variant="caption"
                          weight="bold"
                          style={{ color: theme.colors.textPrimary }}
                        >
                          Vendor Response:
                        </Typography>
                        <Typography
                          variant="caption"
                          style={{
                            color: theme.colors.textSecondary,
                            marginTop: 2,
                          }}
                        >
                          {rev.vendorReply}
                        </Typography>
                      </View>
                    )}
                  </View>
                ))
              )}
            </View>
          </View>
        </ScrollView>

        {/* Floating Luxury Bottom Bar (Image 4 Style) */}
        <View
          style={[
            styles.floatingBottomBar,
            {
              bottom: insets.bottom + (Platform.OS === 'ios' ? 14 : 10),
              backgroundColor: theme.isDark ? '#1C241E' : '#FFFFFF',
              borderColor: theme.isDark
                ? 'rgba(255, 255, 255, 0.12)'
                : 'rgba(0, 0, 0, 0.08)',
            },
          ]}
        >
          <View style={styles.quickActions}>
            <TouchableOpacity
              onPress={handleCall}
              style={[
                styles.actionBtn,
                {
                  borderColor: theme.isDark
                    ? 'rgba(255, 255, 255, 0.12)'
                    : theme.colors.border,
                  backgroundColor: theme.isDark
                    ? 'rgba(255, 255, 255, 0.06)'
                    : '#F8FAFC',
                },
              ]}
            >
              <AppIcon
                name="phone"
                size={17}
                color={theme.colors.textPrimary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleWhatsApp}
              style={[
                styles.actionBtn,
                {
                  borderColor: 'rgba(16, 185, 129, 0.3)',
                  backgroundColor: 'rgba(16, 185, 129, 0.08)',
                },
              ]}
            >
              <AppIcon name="message-circle" size={17} color="#10B981" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleDirections}
              style={[
                styles.actionBtn,
                {
                  borderColor: theme.isDark
                    ? 'rgba(255, 255, 255, 0.12)'
                    : theme.colors.border,
                  backgroundColor: theme.isDark
                    ? 'rgba(255, 255, 255, 0.06)'
                    : '#F8FAFC',
                },
              ]}
            >
              <AppIcon
                name="navigation"
                size={17}
                color={theme.colors.textPrimary}
              />
            </TouchableOpacity>
          </View>

          <Button
            title="Request Booking"
            variant="primary"
            size="md"
            onPress={() => setBookingModalVisible(true)}
            style={{ flex: 1, borderRadius: 24, height: 46 }}
          />
        </View>

        {/* Modals */}
        <BookingRequestModal
          visible={bookingModalVisible}
          onClose={() => setBookingModalVisible(false)}
          business={business}
          services={services}
        />
        <CreateReviewModal
          visible={reviewModalVisible}
          onClose={() => setReviewModalVisible(false)}
          businessId={business.id}
          services={services}
        />
        <ReportBusinessModal
          visible={reportModalVisible}
          onClose={() => setReportModalVisible(false)}
          businessId={business.id}
        />
      </View>
    </GlobalBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {},
  imageGallery: {
    width: '100%',
    height: 250,
    position: 'relative',
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  topBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 90,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
  },
  galleryBottomOverlay: {
    position: 'absolute',
    bottom: 12,
    right: 16,
  },
  photoCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  sectionPadding: {
    padding: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  ratingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 14,
    gap: 12,
  },
  ratingNumber: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingStats: {
    flex: 1,
  },
  block: {
    marginTop: 20,
  },
  offerCard: {
    borderRadius: 14,
    marginBottom: 8,
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewCard: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  reviewCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vendorReplyBox: {
    marginTop: 8,
    padding: 8,
    borderRadius: 8,
  },
  topFloatingBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  editorialCard: {
    paddingHorizontal: 20,
    paddingBottom: 26,
    position: 'relative',
  },
  editorialHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  monogramRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  editorialInitialText: {
    fontSize: 52,
    fontWeight: '900',
    lineHeight: 54,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    letterSpacing: -1,
  },
  editorialTitleWrapper: {
    flex: 1,
    paddingTop: 4,
  },
  editorialTitleText: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  editorialSubtitleText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  ecoCloudPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 4,
  },
  ecoCloudText: {
    color: '#059669',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  editorialChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 14,
    marginBottom: 8,
  },
  editorialChip: {
    backgroundColor: 'rgba(150,150,150,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  editorialChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  editorialQuoteText: {
    fontSize: 12,
    fontStyle: 'italic',
    lineHeight: 18,
    marginTop: 4,
    marginBottom: 6,
  },
  tornPaperWrapper: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    zIndex: 5,
  },
  floatingBottomBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 36,
    borderWidth: 1,
    zIndex: 100,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.16,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  quickActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
