import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { GlobalBackground } from '../../../../components/ui/GlobalBackground';
import GlobalLoader from '../../../../components/common/GlobalLoader';
import { appAlert } from '../../../../utils/dialog';
import { haptics } from '../../../../utils/haptics';
import {
  BookingRequestModal,
  CreateReviewModal,
  ReportBusinessModal,
  VenueLocationMapCard,
} from '../../../../components/local';
import {
  useBusinessDetail,
  useBusinessServices,
  useBusinessOffers,
  useBusinessReviews,
  useReviewsSummary,
  useRecordInteraction,
  useVendorSession,
  useVendorBusinesses,
  useStartTravelerConversation,
} from '../../../../hooks/useLocal';
import { normalizeApiError } from '../../../../utils/error';
import { BusinessService } from '../../../../types/local.types';
import {
  BusinessHeroGallery,
  BusinessHeaderOverview,
  BusinessHighlightsStrip,
  BusinessServicesListView,
  ServiceDetailModal,
  BusinessOffersSection,
  BusinessReviewsSection,
  BusinessBottomBar,
} from './components';

export default function BusinessDetailScreen() {
  const { id, preview } = useLocalSearchParams<{
    id: string;
    preview?: string;
  }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const recordInteraction = useRecordInteraction();
  const startConversationMutation = useStartTravelerConversation();
  const isPreviewAsCustomer = preview === 'customer';

  // Modal & Selection States
  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [reportModalVisible, setReportModalVisible] = useState(false);

  // Detail view state for when a user clicks "View Details" on a service/room
  const [selectedServiceForDetail, setSelectedServiceForDetail] =
    useState<BusinessService | null>(null);

  // Selected service to prefill in the booking request modal
  const [selectedServiceForBooking, setSelectedServiceForBooking] =
    useState<BusinessService | null>(null);

  // Server Queries
  const { data: business, isLoading: isLoadingBusiness } =
    useBusinessDetail(id);
  const { data: services = [] } = useBusinessServices(id);
  const { data: vendorSession } = useVendorSession();
  const hasVendorAccount = Boolean(
    vendorSession?.hasVendorAccount && vendorSession?.vendor,
  );
  const { data: vendorBusinessesRaw = [] } =
    useVendorBusinesses(hasVendorAccount);
  const vendorBusinesses = Array.isArray(vendorBusinessesRaw)
    ? vendorBusinessesRaw
    : [];

  const isOwnListing = Boolean(
    business?.isOwnedByCurrentUser ||
    (vendorSession?.vendor?.id &&
      business?.vendorId &&
      vendorSession.vendor.id === business.vendorId) ||
    (business?.id &&
      vendorBusinesses.some((b: any) => (b.id || b._id) === business.id)),
  );

  const handleTogglePreview = () => {
    if (!business?.id) return;
    haptics.selection();
    router.setParams({
      preview: isPreviewAsCustomer ? undefined : 'customer',
    });
  };

  const handleManageListing = () => {
    if (!business?.id) return;
    haptics.selection();
    router.push(`/(app)/vendor/business/${business.id}` as any);
  };
  const { data: offers = [] } = useBusinessOffers(id);
  const { data: reviews = [] } = useBusinessReviews(id);
  const { data: summary } = useReviewsSummary(id);

  if (isLoadingBusiness || !business) {
    return <GlobalLoader message="Loading luxury sanctuary..." />;
  }

  // Concierge & Navigation Handlers
  const handleCall = () => {
    if (business.phone) {
      recordInteraction.mutate({ id: business.id, type: 'call' });
      Linking.openURL(`tel:${business.phone}`);
    } else {
      appAlert('Notice', 'Phone contact is not available for this venue.');
    }
  };

  const handleWhatsApp = () => {
    if (business.whatsapp || business.phone) {
      recordInteraction.mutate({ id: business.id, type: 'whatsapp' });
      const num = business.whatsapp || business.phone;
      Linking.openURL(`https://wa.me/${num?.replace(/[^0-9]/g, '')}`);
    } else {
      appAlert('Notice', 'WhatsApp concierge contact is not available.');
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

  const handleCompare = () => {
    router.push(`/(app)/explore/compare?ids=${business.id}` as any);
  };

  const handleMessageHost = async () => {
    if (isOwnListing) {
      appAlert(
        'This is your listing',
        'Switch to Business Mode Inbox to reply to travelers.',
      );
      return;
    }
    try {
      const res: any = await startConversationMutation.mutateAsync({
        businessId: business.id,
      });
      const convId = res?.data?.conversation?.id;
      if (convId) {
        router.push(
          `/(app)/vendor/inbox/${convId}?asTraveler=1&title=${encodeURIComponent(
            business.businessName || 'Business',
          )}&subtitle=${encodeURIComponent(business.city || '')}` as any,
        );
      }
    } catch (err: any) {
      appAlert('Unable to Message', normalizeApiError(err).message);
    }
  };

  // Service Interactions: Open full detail modal vs. direct booking
  const handleViewServiceDetails = (service: BusinessService) => {
    setSelectedServiceForDetail(service);
  };

  const handleBookService = (service: BusinessService) => {
    if (isOwnListing) {
      appAlert(
        'This is your listing',
        'Owners cannot book their own business listing.',
      );
      return;
    }
    setSelectedServiceForBooking(service);
    setSelectedServiceForDetail(null);
    setBookingModalVisible(true);
  };

  const handleRequestGeneralBooking = () => {
    if (isOwnListing) {
      appAlert(
        'This is your listing',
        'Owners cannot book their own business listing.',
      );
      return;
    }
    setSelectedServiceForBooking(services[0] || null);
    setBookingModalVisible(true);
  };

  // Starting price calculation
  const startingPriceMinor =
    services.length > 0
      ? Math.min(
          ...services.map(
            s => s.basePriceMinor ?? s.priceMinor ?? business.priceMinor ?? 0,
          ),
        )
      : business.priceMinor;

  return (
    <View style={styles.container}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <GlobalBackground />
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 140 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Immersive Hero Gallery with Floating Transparent Controls */}
        <BusinessHeroGallery
          business={business}
          media={business.media || []}
          insetsTop={insets.top}
          onBack={() => router.back()}
          onCompare={handleCompare}
          onReport={() => setReportModalVisible(true)}
        />

        {/* 2. Editorial Header Overview & Monogram Crest */}
        <BusinessHeaderOverview
          business={business}
          onDirections={handleDirections}
          isOwnListing={isOwnListing}
          isPreviewAsCustomer={isPreviewAsCustomer}
          onTogglePreview={handleTogglePreview}
          onManageListing={handleManageListing}
        />

        {/* 3. Curated Luxury Hospitality Amenities Strip */}
        <BusinessHighlightsStrip />

        <View style={styles.mainContentPadding}>
          {/* 4. Storefront & Property Photo Gallery (if multiple images) */}
          {business.media && business.media.length > 1 && (
            <View style={styles.sectionBlock}>
              <Typography
                variant="body"
                weight="bold"
                style={{
                  color: theme.isDark ? '#F8FAFC' : '#0F172A',
                  fontSize: 17,
                  letterSpacing: -0.2,
                  marginBottom: 10,
                }}
              >
                Sanctuary Gallery ({business.media.length})
              </Typography>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 10 }}
              >
                {business.media.map(m => (
                  <View
                    key={m.id}
                    style={[
                      styles.galleryThumbnail,
                      { borderColor: theme.colors.borderLight },
                    ]}
                  >
                    <Image
                      source={{ uri: m.url }}
                      style={styles.galleryImage}
                      resizeMode="cover"
                    />
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* 5. Curated Deals & Privileges */}
          <BusinessOffersSection offers={offers} />

          {/* 6. Available Stays & Services List View (Primary user request) */}
          <BusinessServicesListView
            services={services}
            reviews={reviews}
            isOwnListing={isOwnListing}
            onViewDetails={handleViewServiceDetails}
            onBook={handleBookService}
          />

          {/* 7. Venue Location & Neighborhood Map */}
          <View style={styles.sectionBlock}>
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
              cardTitle="Sanctuary Location & Surroundings"
            />
          </View>

          {/* 8. Verified Traveler Reviews with Service-Level Filtering & Tagging */}
          <BusinessReviewsSection
            reviews={reviews}
            services={services}
            isOwnListing={isOwnListing}
            onWriteReview={(serviceId?: string) => {
              if (isOwnListing) {
                appAlert(
                  'This is your listing',
                  'Owners cannot review their own business.',
                );
                return;
              }
              if (serviceId) {
                setSelectedServiceForBooking(
                  services.find(s => s.id === serviceId) || null,
                );
              }
              setReviewModalVisible(true);
            }}
          />
        </View>
      </ScrollView>

      {/* 9. Floating Luxury Concierge & Reservation Bar */}
      <BusinessBottomBar
        insetsBottom={insets.bottom}
        startingPriceMinor={startingPriceMinor}
        isOwnListing={isOwnListing}
        isPreviewAsCustomer={isPreviewAsCustomer}
        onCall={handleCall}
        onWhatsApp={handleWhatsApp}
        onMessage={handleMessageHost}
        onDirections={handleDirections}
        onRequestBooking={handleRequestGeneralBooking}
        onPreviewAsCustomer={handleTogglePreview}
        onManageListing={handleManageListing}
      />

      {/* 10. Complete Booking & Suite Details Modal (Mounted on demand with Room Reviews) */}
      {selectedServiceForDetail ? (
        <ServiceDetailModal
          visible={Boolean(selectedServiceForDetail)}
          service={selectedServiceForDetail}
          business={business}
          reviews={reviews}
          isOwnListing={isOwnListing}
          onClose={() => setSelectedServiceForDetail(null)}
          onBook={handleBookService}
          onWriteReview={(serviceId: string) => {
            if (isOwnListing) {
              appAlert(
                'This is your listing',
                'Owners cannot review their own business.',
              );
              return;
            }
            setSelectedServiceForBooking(selectedServiceForDetail);
            setReviewModalVisible(true);
          }}
        />
      ) : null}

      {/* 11. Booking Flow Modal */}
      <BookingRequestModal
        visible={bookingModalVisible}
        onClose={() => {
          setBookingModalVisible(false);
          setSelectedServiceForBooking(null);
        }}
        business={business}
        services={services}
        initialServiceId={selectedServiceForBooking?.id}
        isOwnListing={isOwnListing}
      />

      {/* 12. Review & Report Modals */}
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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {},
  mainContentPadding: {
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  sectionBlock: {
    marginTop: 20,
  },
  galleryThumbnail: {
    width: 148,
    height: 100,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
  },
  galleryImage: {
    width: '100%',
    height: '100%',
  },
});
