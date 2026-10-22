import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { Button } from '../../../../components/ui/Button';
import { GlobalBackground } from '../../../../components/ui/GlobalBackground';
import GlobalLoader from '../../../../components/common/GlobalLoader';
import AppIcon from '../../../../components/common/AppIcon';
import { useVendorBusinessController } from './hooks/useVendorBusinessController';
import {
  BusinessManageHeader,
  BusinessManageTabs,
  OverviewTab,
  ServicesTab,
  OffersTab,
  PhotosTab,
  ReviewsTab,
  BookingsTab,
  ReservationsTab,
  LeadsTab,
  EditBusinessProfileModal,
  ServiceFormModal,
  AddPhotoModal,
  CreateOfferModal,
  ReplyReviewModal,
} from './components';

export default function VendorBusinessManageScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const c = useVendorBusinessController(id);

  if (c.isLoadingBusiness) {
    return <GlobalLoader message="Loading business portal..." />;
  }

  if (!c.business) {
    return (
      <GlobalBackground>
        <View
          style={[
            styles.notFoundContainer,
            {
              paddingTop: insets.top + (Platform.OS === 'web' ? 16 : 8),
              backgroundColor: 'transparent',
            },
          ]}
        >
          <View style={styles.notFoundHeader}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={[
                styles.backBtn,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <AppIcon
                name="arrow-left"
                size={20}
                color={theme.colors.textPrimary}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.notFoundContent}>
            <Typography
              variant="body"
              weight="bold"
              style={{ color: theme.colors.textPrimary, marginBottom: 8 }}
            >
              Business Not Found
            </Typography>
            <Typography
              variant="caption"
              style={{
                color: theme.colors.textSecondary,
                marginBottom: 16,
                textAlign: 'center',
              }}
            >
              This listing may have been removed or is currently unavailable.
            </Typography>
            <Button
              title="Go Back"
              variant="outline"
              onPress={() => router.back()}
            />
          </View>
        </View>
      </GlobalBackground>
    );
  }

  return (
    <GlobalBackground>
      <View
        style={[
          styles.container,
          {
            paddingTop:
              Math.max(insets.top + 8, Platform.OS === 'android' ? 46 : 24) +
              (Platform.OS === 'web' ? 16 : 4),
            backgroundColor: 'transparent',
          },
        ]}
      >
        {/* Navigation & Venue Header */}
        <BusinessManageHeader
          businessName={c.business.businessName}
          category={c.business.category as string}
          onEdit={() => c.setIsEditProfileModalOpen(true)}
        />

        {/* Tab Selection Strip */}
        <BusinessManageTabs
          activeTab={c.activeTab}
          onSelectTab={c.setActiveTab}
          counts={c.counts}
        />

        {/* Main Tab Content View */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 40 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={c.refreshing}
              onRefresh={c.handleRefresh}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
            />
          }
        >
          {c.activeTab === 'OVERVIEW' && (
            <OverviewTab
              business={c.business}
              media={c.media}
              services={c.services}
              offers={c.offers}
              reviews={c.reviews}
              completeness={c.completeness}
              isUploadingCover={c.isUploadingQuickCover}
              onQuickChangeCover={() => c.handleQuickChangeCover(false)}
              onOpenEditProfile={() => c.setIsEditProfileModalOpen(true)}
              onRequestVerification={c.handleRequestVerification}
              isRequestingVerification={c.isRequestingVerification}
              onNavigateTab={c.setActiveTab}
              onAddService={() => c.setIsAddServiceModalOpen(true)}
              onAddOffer={() => c.setIsAddOfferModalOpen(true)}
              onAddPhoto={() => c.setIsAddMediaModalOpen(true)}
            />
          )}

          {c.activeTab === 'SERVICES' && (
            <ServicesTab
              services={c.services}
              businessRating={c.business.rating}
              onAddService={() => c.setIsAddServiceModalOpen(true)}
              onEditService={c.handleOpenEditServiceModal}
              onDeleteService={serviceId => {
                const s = c.services.find((x: any) => x.id === serviceId);
                c.handleDeleteService(
                  serviceId,
                  s?.serviceName || (s as any)?.name || 'Service',
                );
              }}
            />
          )}

          {c.activeTab === 'OFFERS' && (
            <OffersTab
              offers={c.offers}
              onAddOffer={() => c.setIsAddOfferModalOpen(true)}
              onToggleStatus={c.handleToggleOfferStatus}
              onDeleteOffer={c.handleDeleteOffer}
            />
          )}

          {c.activeTab === 'PHOTOS' && (
            <PhotosTab
              media={c.media}
              onAddPhoto={() => c.setIsAddMediaModalOpen(true)}
              onSetCover={c.handleSetCover}
              onDeletePhoto={c.handleDeleteMedia}
            />
          )}

          {c.activeTab === 'REVIEWS' && (
            <ReviewsTab reviews={c.reviews} onReply={c.handleOpenReplyModal} />
          )}

          {c.activeTab === 'BOOKINGS' && (
            <BookingsTab
              bookingRequests={c.bookingRequests}
              onAccept={reqId => c.handleBookingAction(reqId, 'ACCEPTED')}
              onDecline={(reqId, reason) =>
                c.handleBookingAction(reqId, 'DECLINED', reason)
              }
              isUpdatingStatus={c.isUpdatingBooking}
            />
          )}

          {c.activeTab === 'RESERVATIONS' && (
            <ReservationsTab
              reservations={c.reservations}
              onCompleteReservation={c.handleCompleteReservation}
              isCompleting={c.isCompletingReservation}
            />
          )}

          {c.activeTab === 'LEADS' && <LeadsTab leads={c.leads} />}
        </ScrollView>

        {/* Modal Dialogs */}
        <EditBusinessProfileModal
          visible={c.isEditProfileModalOpen}
          business={c.business}
          onClose={() => c.setIsEditProfileModalOpen(false)}
          onSave={c.handleSaveProfile}
          isSaving={c.isSavingProfile}
        />

        <ServiceFormModal
          visible={c.isAddServiceModalOpen}
          onClose={() => c.setIsAddServiceModalOpen(false)}
          isEdit={false}
          serviceName={c.serviceName}
          setServiceName={c.setServiceName}
          serviceType={c.serviceType}
          setServiceType={c.setServiceType}
          servicePrice={c.servicePrice}
          setServicePrice={c.setServicePrice}
          serviceUnit={c.serviceUnit}
          setServiceUnit={c.setServiceUnit}
          serviceDescription={c.serviceDescription}
          setServiceDescription={c.setServiceDescription}
          serviceAttributes={c.serviceAttributes}
          setServiceAttributes={c.setServiceAttributes}
          businessMedia={c.media}
          onSubmit={c.handleAddService}
          loading={c.isSubmittingService}
        />

        <ServiceFormModal
          visible={c.isEditServiceModalOpen}
          onClose={() => {
            c.setIsEditServiceModalOpen(false);
          }}
          isEdit={true}
          serviceName={c.editServiceName}
          setServiceName={c.setEditServiceName}
          serviceType={c.editServiceType}
          setServiceType={c.setEditServiceType}
          servicePrice={c.editServicePrice}
          setServicePrice={c.setEditServicePrice}
          serviceUnit={c.editServiceUnit}
          setServiceUnit={c.setEditServiceUnit}
          serviceDescription={c.editServiceDescription}
          setServiceDescription={c.setEditServiceDescription}
          serviceAttributes={c.editServiceAttributes}
          setServiceAttributes={c.setEditServiceAttributes}
          businessMedia={c.media}
          onSubmit={c.handleUpdateService}
          loading={c.isSubmittingEditService}
        />

        <AddPhotoModal
          visible={c.isAddMediaModalOpen}
          onClose={() => c.setIsAddMediaModalOpen(false)}
          mediaUrl={c.mediaUrl}
          setMediaUrl={c.setMediaUrl}
          mediaType={c.mediaType}
          setMediaType={c.setMediaType}
          onPickImage={c.handlePickMediaFile}
          isUploadingFile={c.isUploadingMediaFile}
          onSubmit={c.handleAddMedia}
          loading={c.isSubmittingMedia}
        />

        <CreateOfferModal
          visible={c.isAddOfferModalOpen}
          onClose={() => c.setIsAddOfferModalOpen(false)}
          title={c.offerTitle}
          setTitle={c.setOfferTitle}
          discountType={c.offerDiscountType}
          setDiscountType={c.setOfferDiscountType}
          discountValue={c.offerDiscountValue}
          setDiscountValue={c.setOfferDiscountValue}
          validityDays={c.offerValidityDays}
          setValidityDays={c.setOfferValidityDays}
          terms={c.offerTerms}
          setTerms={c.setOfferTerms}
          onSubmit={c.handleCreateOffer}
          loading={c.isSubmittingOffer}
        />

        <ReplyReviewModal
          visible={c.isReplyModalOpen}
          onClose={() => {
            c.setIsReplyModalOpen(false);
          }}
          selectedReview={c.selectedReview}
          replyText={c.replyText}
          setReplyText={c.setReplyText}
          onSubmit={c.handleSubmitReply}
          loading={c.isSubmittingReply}
        />
      </View>
    </GlobalBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  notFoundContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  notFoundHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
