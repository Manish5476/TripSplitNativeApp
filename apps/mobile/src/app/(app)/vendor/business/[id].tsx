import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Platform,
  Linking,
  Modal,
  TextInput,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { GlassCard } from '../../../../components/ui/GlassCard';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import { GlobalBackground } from '../../../../components/ui/GlobalBackground';
import GlobalLoader from '../../../../components/common/GlobalLoader';
import AppIcon from '../../../../components/common/AppIcon';
import { BookingCard } from '../../../../components/local';
import { usersApi } from '../../../../services/api/users.api';
import {
  useVendorBusinessDetail,
  useVendorOverview,
  useVendorCompleteness,
  useVendorBookingRequests,
  useVendorReservations,
  useVendorLeads,
  useVendorServices,
  useVendorMedia,
  useUploadVendorMedia,
  useDeleteVendorMedia,
  useSetCoverMedia,
  useCreateVendorService,
  useDeleteVendorService,
  useUpdateBookingRequestStatus,
  useCompleteReservation,
  useRequestBusinessVerification,
} from '../../../../hooks/useLocal';

export default function VendorBusinessManageScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const styles = getStyles(theme);
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState<
    'OVERVIEW' | 'PHOTOS' | 'SERVICES' | 'BOOKINGS' | 'RESERVATIONS' | 'LEADS'
  >('OVERVIEW');

  const { data: business, isLoading: isLoadingBusiness } =
    useVendorBusinessDetail(id);
  const { data: overview } = useVendorOverview(id);
  const { data: completeness } = useVendorCompleteness(id);
  const { data: bookingRequests = [], refetch: refetchBookings } =
    useVendorBookingRequests(id);
  const { data: reservations = [], refetch: refetchReservations } =
    useVendorReservations(id);
  const { data: leads = [] } = useVendorLeads(id);
  const { data: services = [], refetch: refetchServices } =
    useVendorServices(id);
  const { data: media = [], refetch: refetchMedia } = useVendorMedia(id);

  const updateBookingMutation = useUpdateBookingRequestStatus();
  const completeReservationMutation = useCompleteReservation();
  const requestVerificationMutation = useRequestBusinessVerification();
  const createServiceMutation = useCreateVendorService();
  const deleteServiceMutation = useDeleteVendorService();
  const uploadMediaMutation = useUploadVendorMedia();
  const deleteMediaMutation = useDeleteVendorMedia();
  const setCoverMediaMutation = useSetCoverMedia();

  const [isAddServiceModalOpen, setIsAddServiceModalOpen] = useState(false);
  const [serviceName, setServiceName] = useState('');
  const [serviceType, setServiceType] = useState('room');
  const [serviceCuisine, setServiceCuisine] = useState('');
  const [serviceDietary, setServiceDietary] = useState<
    'veg' | 'non_veg' | 'vegan' | 'none'
  >('none');
  const [serviceMealPeriod, setServiceMealPeriod] = useState('');
  const [servicePrice, setServicePrice] = useState('');
  const [serviceUnit, setServiceUnit] = useState('per night');
  const [serviceDescription, setServiceDescription] = useState('');
  const [isSubmittingService, setIsSubmittingService] = useState(false);

  const [isAddMediaModalOpen, setIsAddMediaModalOpen] = useState(false);
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'cover' | 'logo'>(
    'image',
  );
  const [isUploadingMediaFile, setIsUploadingMediaFile] = useState(false);
  const [isSubmittingMedia, setIsSubmittingMedia] = useState(false);

  const handlePickMediaFile = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.85,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setIsUploadingMediaFile(true);
        const res = await usersApi.uploadProfilePicture(result.assets[0].uri);
        const uploadedUrl = res.data?.photoURL || res.data?.url;
        if (uploadedUrl) {
          setMediaUrl(uploadedUrl);
        }
      }
    } catch (err: any) {
      Alert.alert(
        'Upload Error',
        err.message || 'Could not process selected image.',
      );
    } finally {
      setIsUploadingMediaFile(false);
    }
  };

  const handleAddMedia = async () => {
    if (!mediaUrl.trim()) {
      Alert.alert(
        'Validation Error',
        'Please enter an image URL or choose a photo from your gallery.',
      );
      return;
    }
    if (!id) return;
    try {
      setIsSubmittingMedia(true);
      await uploadMediaMutation.mutateAsync({
        businessId: id,
        data: {
          url: mediaUrl.trim(),
          mediaType,
          isCover: mediaType === 'cover',
          provider: 'url',
        },
      });
      setIsAddMediaModalOpen(false);
      setMediaUrl('');
      setMediaType('image');
      refetchMedia();
      Alert.alert(
        'Photo Added',
        'Your photo has been uploaded and queued for verified display.',
      );
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to upload photo.');
    } finally {
      setIsSubmittingMedia(false);
    }
  };

  const handleDeleteMedia = (mediaId: string) => {
    Alert.alert(
      'Delete Photo',
      'Are you sure you want to remove this photo from your shop listing?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!id) return;
            try {
              await deleteMediaMutation.mutateAsync({
                mediaId,
                businessId: id,
              });
              refetchMedia();
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Failed to delete photo.');
            }
          },
        },
      ],
    );
  };

  const handleSetCover = async (mediaId: string) => {
    if (!id) return;
    try {
      await setCoverMediaMutation.mutateAsync({ businessId: id, mediaId });
      refetchMedia();
      Alert.alert('Success', 'Cover photo updated!');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to set cover photo.');
    }
  };

  const handleRequestVerification = async () => {
    if (!id) return;
    try {
      await requestVerificationMutation.mutateAsync({ businessId: id });
      Alert.alert(
        'Verification Submitted',
        'Your business verification request has been submitted for admin review.',
      );
    } catch (err: any) {
      Alert.alert(
        'Error',
        err.message || 'Failed to submit verification request.',
      );
    }
  };

  if (isLoadingBusiness) {
    return <GlobalLoader message="Loading business portal..." />;
  }

  if (!business) {
    return (
      <GlobalBackground>
        <View
          style={[
            styles.container,
            {
              paddingTop: insets.top + (Platform.OS === 'web' ? 16 : 8),
              paddingHorizontal: 16,
            },
          ]}
        >
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backBtn}
            >
              <AppIcon
                name="arrow-left"
                size={20}
                color={theme.colors.textPrimary}
              />
            </TouchableOpacity>
          </View>
          <View
            style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
          >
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

  const handleBookingAction = async (
    requestId: string,
    status: 'ACCEPTED' | 'DECLINED',
  ) => {
    try {
      await updateBookingMutation.mutateAsync({ requestId, status });
      refetchBookings();
      refetchReservations();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Action failed.');
    }
  };

  const handleCompleteReservation = async (reservationId: string) => {
    try {
      await completeReservationMutation.mutateAsync(reservationId);
      refetchReservations();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to complete.');
    }
  };

  const handleAddService = async () => {
    if (!serviceName.trim()) {
      Alert.alert('Validation Error', 'Service name is required.');
      return;
    }
    const priceNum = parseFloat(servicePrice);
    if (isNaN(priceNum) || priceNum < 0) {
      Alert.alert('Validation Error', 'Please enter a valid price.');
      return;
    }
    if (!id) return;

    try {
      setIsSubmittingService(true);
      const attributes: Record<string, any> = {};
      if (serviceCuisine.trim()) attributes.cuisine = serviceCuisine.trim();
      if (serviceDietary === 'veg') attributes.isVeg = true;
      if (serviceDietary === 'non_veg') attributes.isVeg = false;
      if (serviceDietary === 'vegan') {
        attributes.isVeg = true;
        attributes.isVegan = true;
      }
      if (serviceMealPeriod.trim())
        attributes.mealPeriod = serviceMealPeriod.trim();

      await createServiceMutation.mutateAsync({
        businessId: id,
        data: {
          serviceName: serviceName.trim(),
          serviceType: serviceType || 'other',
          basePriceMinor: Math.round(priceNum * 100),
          priceUnit: serviceUnit.trim() || 'per person',
          description: serviceDescription.trim() || undefined,
          attributes:
            Object.keys(attributes).length > 0 ? attributes : undefined,
        },
      });
      setIsAddServiceModalOpen(false);
      setServiceName('');
      setServicePrice('');
      setServiceDescription('');
      setServiceType('room');
      setServiceCuisine('');
      setServiceDietary('none');
      setServiceMealPeriod('');
      setServiceUnit('per night');
      refetchServices();
      Alert.alert('Success', 'Service created successfully!');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create service.');
    } finally {
      setIsSubmittingService(false);
    }
  };

  const handleDeleteService = (serviceId: string, sName: string) => {
    Alert.alert(
      'Delete Service',
      `Are you sure you want to delete "${sName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!id) return;
            try {
              await deleteServiceMutation.mutateAsync({
                serviceId,
                businessId: id,
              });
              refetchServices();
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Failed to delete service.');
            }
          },
        },
      ],
    );
  };

  return (
    <GlobalBackground>
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + (Platform.OS === 'web' ? 16 : 8) },
        ]}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <AppIcon
              name="arrow-left"
              size={20}
              color={theme.colors.textPrimary}
            />
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Typography
              variant="h2"
              weight="bold"
              style={{ color: theme.colors.textPrimary }}
            >
              {business.businessName}
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary }}
            >
              Vendor Operations & CRM Hub
            </Typography>
          </View>
        </View>

        {/* Tab Selector */}
        <View style={styles.tabsRow}>
          {(
            [
              'OVERVIEW',
              'SERVICES',
              'BOOKINGS',
              'RESERVATIONS',
              'LEADS',
            ] as const
          ).map(tab => {
            const isSelected = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[
                  styles.tabChip,
                  {
                    backgroundColor: isSelected
                      ? theme.colors.primary
                      : 'transparent',
                    borderColor: isSelected
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight={isSelected ? 'bold' : 'normal'}
                  style={{
                    color: isSelected
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                  }}
                >
                  {tab.charAt(0) + tab.slice(1).toLowerCase()}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={[
            styles.scrollBody,
            { paddingBottom: insets.bottom + 40 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 'OVERVIEW' && (
            <View style={{ gap: 12 }}>
              {/* Profile Completeness Card */}
              {completeness && (
                <GlassCard variant="prominent" padding="md" style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{ color: theme.colors.textPrimary }}
                    >
                      Listing Quality Score
                    </Typography>
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{ color: theme.colors.primary }}
                    >
                      {completeness.score}%
                    </Typography>
                  </View>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary, marginTop: 4 }}
                  >
                    {completeness.missingFields?.length > 0
                      ? `Missing: ${completeness.missingFields.join(', ')}`
                      : '✓ Listing is 100% complete and optimized for discovery.'}
                  </Typography>
                </GlassCard>
              )}

              {/* Status & Category */}
              <GlassCard variant="subtle" padding="md" style={styles.card}>
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary, marginBottom: 8 }}
                >
                  Business Details
                </Typography>
                <View style={styles.infoRow}>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    Category:
                  </Typography>
                  <Badge label={business.category} variant="primary" />
                </View>
                <View style={styles.infoRow}>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    Verification:
                  </Typography>
                  <Badge
                    label={
                      business.verificationStatus?.toUpperCase() || 'PENDING'
                    }
                    variant={
                      business.verificationStatus?.toUpperCase() === 'VERIFIED'
                        ? 'verified'
                        : 'warning'
                    }
                  />
                </View>
                <View style={styles.infoRow}>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    City:
                  </Typography>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary }}
                  >
                    {business.city}, {business.country}
                  </Typography>
                </View>

                {((business.latitude != null && business.latitude !== 0) ||
                  (business.longitude != null && business.longitude !== 0)) && (
                  <View style={styles.infoRow}>
                    <Typography
                      variant="caption"
                      style={{ color: theme.colors.textSecondary }}
                    >
                      Coordinates:
                    </Typography>
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{ color: theme.colors.textPrimary }}
                    >
                      {business.latitude?.toFixed(4)},{' '}
                      {business.longitude?.toFixed(4)}
                    </Typography>
                  </View>
                )}

                {business.googleMapsUrl && (
                  <View style={[styles.infoRow, { alignItems: 'center' }]}>
                    <Typography
                      variant="caption"
                      style={{ color: theme.colors.textSecondary, width: 90 }}
                    >
                      Google Maps:
                    </Typography>
                    <TouchableOpacity
                      onPress={() => {
                        if (business.googleMapsUrl) {
                          Linking.openURL(business.googleMapsUrl).catch(() => {
                            Alert.alert(
                              'Error',
                              'Could not open Google Maps link.',
                            );
                          });
                        }
                      }}
                      style={{
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <Typography
                        variant="caption"
                        weight="semibold"
                        style={{ color: theme.colors.primary, marginRight: 4 }}
                        numberOfLines={1}
                      >
                        Open in Google Maps
                      </Typography>
                      <AppIcon
                        name="external-link"
                        size={12}
                        color={theme.colors.primary}
                      />
                    </TouchableOpacity>
                  </View>
                )}

                {(business.verificationStatus === 'REJECTED' ||
                  (business as any).verificationStatus === 'rejected') &&
                  (business as any).rejectionReason && (
                    <View
                      style={{
                        marginTop: 12,
                        padding: 10,
                        borderRadius: 10,
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        borderWidth: 1,
                        borderColor: 'rgba(239, 68, 68, 0.3)',
                      }}
                    >
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={{ color: '#EF4444' }}
                      >
                        Review Rejection Reason:
                      </Typography>
                      <Typography
                        variant="caption"
                        style={{
                          color: theme.colors.textSecondary,
                          marginTop: 4,
                        }}
                      >
                        {(business as any).rejectionReason}
                      </Typography>
                    </View>
                  )}

                {business.verificationStatus?.toUpperCase() !== 'VERIFIED' && (
                  <View style={{ marginTop: 14 }}>
                    <Button
                      title={
                        business.verificationStatus?.toUpperCase() ===
                        'UNDER_REVIEW'
                          ? 'Verification Under Review'
                          : business.verificationStatus?.toUpperCase() ===
                              'REJECTED'
                            ? 'Re-submit for Review'
                            : 'Submit for Review'
                      }
                      variant={
                        business.verificationStatus?.toUpperCase() ===
                        'UNDER_REVIEW'
                          ? 'secondary'
                          : 'primary'
                      }
                      disabled={
                        business.verificationStatus?.toUpperCase() ===
                          'UNDER_REVIEW' ||
                        requestVerificationMutation.isPending
                      }
                      loading={requestVerificationMutation.isPending}
                      onPress={handleRequestVerification}
                    />
                  </View>
                )}
              </GlassCard>

              {/* Quick Services Overview Card */}
              <GlassCard variant="prominent" padding="md" style={styles.card}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{ color: theme.colors.textPrimary }}
                    >
                      Services & Packages ({services.length})
                    </Typography>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginTop: 2,
                      }}
                    >
                      {services.length === 0
                        ? 'No services listed yet. Add rooms, meals, rentals, or tours.'
                        : `${services.length} active service(s) available for traveler bookings.`}
                    </Typography>
                  </View>
                  <Button
                    title="+ Add Service"
                    variant="primary"
                    size="sm"
                    onPress={() => setIsAddServiceModalOpen(true)}
                  />
                </View>
                {services.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setActiveTab('SERVICES')}
                    style={{ marginTop: 10, alignSelf: 'flex-start' }}
                  >
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{ color: theme.colors.primary }}
                    >
                      View & Manage All Services →
                    </Typography>
                  </TouchableOpacity>
                )}
              </GlassCard>

              {/* Quick Photos Overview Card */}
              <GlassCard variant="prominent" padding="md" style={styles.card}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{ color: theme.colors.textPrimary }}
                    >
                      Storefront & Shop Photos ({media.length})
                    </Typography>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginTop: 2,
                      }}
                    >
                      {media.length === 0
                        ? 'No photos uploaded yet. Add shop photos to attract travelers.'
                        : `${media.length} photo(s) active on your public profile.`}
                    </Typography>
                  </View>
                  <Button
                    title="+ Add Photo"
                    variant="primary"
                    size="sm"
                    onPress={() => setIsAddMediaModalOpen(true)}
                  />
                </View>

                {media.length > 0 && (
                  <View style={{ marginTop: 12 }}>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ gap: 8 }}
                    >
                      {media.map((m: any) => (
                        <View
                          key={m.id}
                          style={{
                            width: 72,
                            height: 72,
                            borderRadius: 10,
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
                          {m.mediaType === 'cover' && (
                            <View
                              style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                backgroundColor: 'rgba(0,0,0,0.6)',
                                alignItems: 'center',
                                paddingVertical: 1,
                              }}
                            >
                              <Typography
                                variant="caption"
                                style={{
                                  color: '#fff',
                                  fontSize: 8,
                                  fontWeight: 'bold',
                                }}
                              >
                                COVER
                              </Typography>
                            </View>
                          )}
                        </View>
                      ))}
                    </ScrollView>

                    <TouchableOpacity
                      onPress={() => setActiveTab('PHOTOS')}
                      style={{ marginTop: 10, alignSelf: 'flex-start' }}
                    >
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={{ color: theme.colors.primary }}
                      >
                        View & Manage All Photos →
                      </Typography>
                    </TouchableOpacity>
                  </View>
                )}
              </GlassCard>
            </View>
          )}

          {activeTab === 'PHOTOS' && (
            <View style={{ gap: 12 }}>
              <View style={styles.rowBetween}>
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary }}
                >
                  Shop Photos & Storefront ({media.length})
                </Typography>
                <Button
                  title="+ Add Photo"
                  variant="primary"
                  size="sm"
                  onPress={() => setIsAddMediaModalOpen(true)}
                />
              </View>

              {media.length === 0 ? (
                <GlassCard variant="subtle" padding="lg" style={styles.card}>
                  <View style={{ alignItems: 'center', paddingVertical: 24 }}>
                    <AppIcon
                      name="image"
                      size={44}
                      color={theme.colors.textTertiary}
                    />
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{ color: theme.colors.textPrimary, marginTop: 12 }}
                    >
                      No shop photos uploaded yet
                    </Typography>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        textAlign: 'center',
                        marginTop: 4,
                        marginBottom: 16,
                        maxWidth: 280,
                      }}
                    >
                      Upload photos of your storefront, rooms, food menu, or
                      vehicles to attract travelers on Wakeru.
                    </Typography>
                    <Button
                      title="Add Your First Photo"
                      variant="primary"
                      size="sm"
                      onPress={() => setIsAddMediaModalOpen(true)}
                    />
                  </View>
                </GlassCard>
              ) : (
                media.map((m: any) => {
                  const isCover = m.mediaType === 'cover';
                  const isApproved = m.moderationStatus === 'APPROVED';

                  return (
                    <GlassCard
                      key={m.id}
                      variant="subtle"
                      padding="none"
                      style={[styles.card, { overflow: 'hidden' }]}
                    >
                      <View
                        style={{
                          height: 190,
                          width: '100%',
                          position: 'relative',
                        }}
                      >
                        <Image
                          source={{ uri: m.url }}
                          style={{ width: '100%', height: '100%' }}
                          resizeMode="cover"
                        />
                        <View
                          style={{
                            position: 'absolute',
                            top: 10,
                            left: 10,
                            flexDirection: 'row',
                            gap: 6,
                          }}
                        >
                          {isCover && (
                            <Badge label="COVER PHOTO" variant="warning" />
                          )}
                          <Badge
                            label={m.moderationStatus || 'APPROVED'}
                            variant={isApproved ? 'verified' : 'neutral'}
                          />
                        </View>
                      </View>

                      <View style={{ padding: 12 }}>
                        <View style={styles.rowBetween}>
                          <Typography
                            variant="caption"
                            style={{
                              color: theme.colors.textTertiary,
                              textTransform: 'uppercase',
                            }}
                          >
                            Type: {m.mediaType || 'image'}
                          </Typography>
                          <View style={{ flexDirection: 'row', gap: 8 }}>
                            {!isCover && (
                              <Button
                                title="Set as Cover"
                                variant="secondary"
                                size="sm"
                                onPress={() => handleSetCover(m.id)}
                              />
                            )}
                            <Button
                              title="Delete"
                              variant="danger"
                              size="sm"
                              onPress={() => handleDeleteMedia(m.id)}
                            />
                          </View>
                        </View>
                      </View>
                    </GlassCard>
                  );
                })
              )}
            </View>
          )}

          {activeTab === 'SERVICES' && (
            <View style={{ gap: 12 }}>
              <View style={styles.rowBetween}>
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary }}
                >
                  Services ({services.length})
                </Typography>
                <Button
                  title="+ Add Service"
                  variant="primary"
                  size="sm"
                  onPress={() => setIsAddServiceModalOpen(true)}
                />
              </View>

              {services.length === 0 ? (
                <GlassCard variant="subtle" padding="lg" style={styles.card}>
                  <View style={{ alignItems: 'center', paddingVertical: 20 }}>
                    <AppIcon
                      name="layers"
                      size={40}
                      color={theme.colors.textTertiary}
                    />
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{ color: theme.colors.textPrimary, marginTop: 12 }}
                    >
                      No services listed yet
                    </Typography>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        textAlign: 'center',
                        marginTop: 4,
                        marginBottom: 16,
                      }}
                    >
                      Offer rooms, dining packages, tours, rentals, or
                      experiences to travelers.
                    </Typography>
                    <Button
                      title="Add Your First Service"
                      variant="primary"
                      size="sm"
                      onPress={() => setIsAddServiceModalOpen(true)}
                    />
                  </View>
                </GlassCard>
              ) : (
                services.map((svc: any) => {
                  const sName =
                    svc.serviceName || svc.name || 'Unnamed Service';
                  const price =
                    (svc.basePriceMinor != null
                      ? svc.basePriceMinor
                      : svc.priceMinor || 0) / 100;
                  const unit = svc.priceUnit || 'per person';

                  return (
                    <GlassCard
                      key={svc.id}
                      variant="subtle"
                      padding="md"
                      style={styles.card}
                    >
                      <View style={styles.rowBetween}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                          <Typography
                            variant="body"
                            weight="bold"
                            style={{ color: theme.colors.textPrimary }}
                          >
                            {sName}
                          </Typography>
                          <View
                            style={{
                              flexDirection: 'row',
                              flexWrap: 'wrap',
                              gap: 6,
                              marginTop: 4,
                            }}
                          >
                            {svc.serviceType && (
                              <Badge
                                label={svc.serviceType
                                  .replace('_', ' ')
                                  .toUpperCase()}
                                variant="info"
                              />
                            )}
                            {svc.attributes?.cuisine && (
                              <Badge
                                label={`🍽️ ${svc.attributes.cuisine}`}
                                variant="accent"
                              />
                            )}
                            {svc.attributes?.isVeg === true && (
                              <Badge label="🟢 VEG" variant="success" />
                            )}
                            {svc.attributes?.isVeg === false && (
                              <Badge label="🔴 NON-VEG" variant="danger" />
                            )}
                            {svc.attributes?.isVegan === true && (
                              <Badge label="🌱 VEGAN" variant="success" />
                            )}
                            {svc.attributes?.mealPeriod && (
                              <Badge
                                label={svc.attributes.mealPeriod.toUpperCase()}
                                variant="neutral"
                              />
                            )}
                          </View>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          <Typography
                            variant="body"
                            weight="bold"
                            style={{ color: theme.colors.primary }}
                          >
                            ₹{price.toLocaleString('en-IN')}
                          </Typography>
                          <Typography
                            variant="caption"
                            style={{ color: theme.colors.textTertiary }}
                          >
                            {unit}
                          </Typography>
                        </View>
                      </View>

                      {svc.description ? (
                        <Typography
                          variant="caption"
                          style={{
                            color: theme.colors.textSecondary,
                            marginTop: 8,
                          }}
                        >
                          {svc.description}
                        </Typography>
                      ) : null}

                      <View
                        style={[
                          styles.actionRow,
                          { justifyContent: 'flex-end', marginTop: 12 },
                        ]}
                      >
                        <Button
                          title="Delete"
                          variant="danger"
                          size="sm"
                          onPress={() => handleDeleteService(svc.id, sName)}
                        />
                      </View>
                    </GlassCard>
                  );
                })
              )}
            </View>
          )}

          {activeTab === 'BOOKINGS' && (
            <View style={{ gap: 8 }}>
              {bookingRequests.length === 0 ? (
                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textTertiary,
                    textAlign: 'center',
                    marginTop: 30,
                  }}
                >
                  No pending booking requests from travelers.
                </Typography>
              ) : (
                bookingRequests.map((req: any) => (
                  <GlassCard
                    key={req.id}
                    variant="subtle"
                    padding="md"
                    style={styles.card}
                  >
                    <BookingCard booking={req} onPress={() => {}} isVendor />
                    {req.status === 'REQUESTED' && (
                      <View style={styles.actionRow}>
                        <Button
                          title="Decline"
                          variant="danger"
                          size="sm"
                          onPress={() =>
                            handleBookingAction(req.id, 'DECLINED')
                          }
                          style={{ flex: 1 }}
                        />
                        <Button
                          title="Accept Request"
                          variant="primary"
                          size="sm"
                          onPress={() =>
                            handleBookingAction(req.id, 'ACCEPTED')
                          }
                          style={{ flex: 1 }}
                        />
                      </View>
                    )}
                  </GlassCard>
                ))
              )}
            </View>
          )}

          {activeTab === 'RESERVATIONS' && (
            <View style={{ gap: 8 }}>
              {reservations.length === 0 ? (
                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textTertiary,
                    textAlign: 'center',
                    marginTop: 30,
                  }}
                >
                  No confirmed reservations currently active.
                </Typography>
              ) : (
                reservations.map((res: any) => (
                  <GlassCard
                    key={res.id}
                    variant="subtle"
                    padding="md"
                    style={styles.card}
                  >
                    <View style={styles.rowBetween}>
                      <Typography
                        variant="body"
                        weight="bold"
                        style={{ color: theme.colors.textPrimary }}
                      >
                        Ref #{res.bookingReference || res.id.slice(0, 8)}
                      </Typography>
                      <Badge
                        label={res.status}
                        variant={
                          res.status === 'COMPLETED' ? 'success' : 'verified'
                        }
                      />
                    </View>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginTop: 4,
                      }}
                    >
                      Date: {res.bookingDate}{' '}
                      {res.serviceName ? `· ${res.serviceName}` : ''}
                    </Typography>

                    {res.status === 'CONFIRMED' && (
                      <Button
                        title="Mark Experience Completed"
                        variant="primary"
                        size="sm"
                        onPress={() => handleCompleteReservation(res.id)}
                        style={{ marginTop: 10 }}
                      />
                    )}
                  </GlassCard>
                ))
              )}
            </View>
          )}

          {activeTab === 'LEADS' && (
            <View style={{ gap: 8 }}>
              {leads.length === 0 ? (
                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textTertiary,
                    textAlign: 'center',
                    marginTop: 30,
                  }}
                >
                  No customer interaction leads recorded yet.
                </Typography>
              ) : (
                leads.map((lead: any) => (
                  <GlassCard
                    key={lead.id}
                    variant="subtle"
                    padding="md"
                    style={styles.card}
                  >
                    <View style={styles.rowBetween}>
                      <Badge
                        label={lead.interactionType.toUpperCase()}
                        variant="info"
                      />
                      <Typography
                        variant="caption"
                        style={{ color: theme.colors.textTertiary }}
                      >
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </Typography>
                    </View>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginTop: 6,
                      }}
                    >
                      Contact:{' '}
                      {lead.travelerPhone ||
                        lead.travelerEmail ||
                        'Anonymous Traveler'}
                    </Typography>
                  </GlassCard>
                ))
              )}
            </View>
          )}
        </ScrollView>

        {/* Add Service Modal */}
        <Modal
          visible={isAddServiceModalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setIsAddServiceModalOpen(false)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalCard,
                {
                  backgroundColor: theme.isDark ? theme.colors.card : '#FFFFFF',
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <Typography
                  variant="h3"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary }}
                >
                  Add New Service
                </Typography>
                <TouchableOpacity
                  onPress={() => setIsAddServiceModalOpen(false)}
                >
                  <AppIcon
                    name="x"
                    size={22}
                    color={theme.colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  SERVICE NAME *
                </Typography>
                <TextInput
                  style={[
                    styles.modalInput,
                    {
                      color: theme.colors.textPrimary,
                      borderColor: theme.colors.borderLight,
                      backgroundColor: theme.isDark
                        ? 'rgba(255,255,255,0.06)'
                        : 'rgba(0,0,0,0.04)',
                    },
                  ]}
                  placeholder="e.g. Deluxe Room, Sunset Tour, Bike Rental"
                  placeholderTextColor={theme.colors.textTertiary}
                  value={serviceName}
                  onChangeText={setServiceName}
                />

                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary, marginTop: 12 },
                  ]}
                >
                  SERVICE CATEGORY
                </Typography>
                <View style={styles.chipGrid}>
                  {[
                    {
                      label: 'Room / Stay',
                      value: 'room',
                      defaultUnit: 'per night',
                    },
                    {
                      label: 'Dining / Meal Plan',
                      value: 'table',
                      defaultUnit: 'per person',
                    },
                    {
                      label: 'Cuisine / Dish',
                      value: 'menu_item',
                      defaultUnit: 'per plate',
                    },
                    {
                      label: 'Buffet / Package',
                      value: 'package',
                      defaultUnit: 'per person',
                    },
                    {
                      label: 'Activity',
                      value: 'activity',
                      defaultUnit: 'per person',
                    },
                    { label: 'Tour', value: 'tour', defaultUnit: 'per person' },
                    {
                      label: 'Rental',
                      value: 'rental_unit',
                      defaultUnit: 'per day',
                    },
                    { label: 'Other', value: 'other', defaultUnit: 'per item' },
                  ].map(type => {
                    const isSelected = serviceType === type.value;
                    return (
                      <TouchableOpacity
                        key={type.value}
                        onPress={() => {
                          setServiceType(type.value);
                          if (
                            !serviceUnit ||
                            serviceUnit === 'per night' ||
                            serviceUnit === 'per person'
                          ) {
                            setServiceUnit(type.defaultUnit);
                          }
                        }}
                        style={[
                          styles.modalChip,
                          {
                            backgroundColor: isSelected
                              ? theme.colors.primary
                              : theme.isDark
                                ? 'rgba(255,255,255,0.06)'
                                : 'rgba(0,0,0,0.04)',
                            borderColor: isSelected
                              ? theme.colors.primary
                              : theme.colors.borderLight,
                          },
                        ]}
                      >
                        <Typography
                          variant="caption"
                          weight={isSelected ? 'bold' : 'normal'}
                          style={{
                            color: isSelected
                              ? theme.colors.textInverse
                              : theme.colors.textSecondary,
                          }}
                        >
                          {type.label}
                        </Typography>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Cuisine & Food Details (Active for Dining, Menu Items, Packages) */}
                {(serviceType === 'table' ||
                  serviceType === 'menu_item' ||
                  serviceType === 'package') && (
                  <View
                    style={{
                      marginTop: 14,
                      padding: 12,
                      borderRadius: 12,
                      backgroundColor: theme.isDark
                        ? 'rgba(255,255,255,0.04)'
                        : 'rgba(0,0,0,0.02)',
                      borderWidth: 1,
                      borderColor: theme.colors.borderLight,
                    }}
                  >
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{ color: theme.colors.primary, marginBottom: 8 }}
                    >
                      CUISINE & DIETARY DETAILS
                    </Typography>

                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginBottom: 6,
                      }}
                    >
                      Cuisine Type
                    </Typography>
                    <View
                      style={{
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        gap: 6,
                        marginBottom: 12,
                      }}
                    >
                      {[
                        'North Indian',
                        'South Indian',
                        'Chinese',
                        'Continental',
                        'Italian',
                        'Coastal / Seafood',
                        'Mughlai',
                        'Pan-Asian',
                        'Bakery / Desserts',
                        'Beverages / Bar',
                        'Multi-Cuisine',
                      ].map(c => {
                        const isSel = serviceCuisine === c;
                        return (
                          <TouchableOpacity
                            key={c}
                            onPress={() => setServiceCuisine(isSel ? '' : c)}
                            style={{
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                              borderRadius: 8,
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
                              style={{
                                color: isSel
                                  ? theme.colors.textInverse
                                  : theme.colors.textSecondary,
                                fontSize: 11,
                              }}
                            >
                              {c}
                            </Typography>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginBottom: 6,
                      }}
                    >
                      Dietary Preference
                    </Typography>
                    <View
                      style={{
                        flexDirection: 'row',
                        gap: 8,
                        marginBottom: 12,
                      }}
                    >
                      {[
                        { key: 'veg', label: '🟢 Veg' },
                        { key: 'non_veg', label: '🔴 Non-Veg' },
                        { key: 'vegan', label: '🌱 Vegan' },
                        { key: 'none', label: 'Not Specified' },
                      ].map(d => {
                        const isSel = serviceDietary === d.key;
                        return (
                          <TouchableOpacity
                            key={d.key}
                            onPress={() => setServiceDietary(d.key as any)}
                            style={{
                              flex: 1,
                              paddingVertical: 7,
                              borderRadius: 8,
                              alignItems: 'center',
                              borderWidth: 1,
                              borderColor: isSel
                                ? theme.colors.primary
                                : theme.colors.borderLight,
                              backgroundColor: isSel
                                ? theme.isDark
                                  ? 'rgba(99,102,241,0.2)'
                                  : 'rgba(99,102,241,0.1)'
                                : 'transparent',
                            }}
                          >
                            <Typography
                              variant="caption"
                              weight={isSel ? 'bold' : 'normal'}
                              style={{
                                color: isSel
                                  ? theme.colors.primary
                                  : theme.colors.textSecondary,
                                fontSize: 11,
                              }}
                            >
                              {d.label}
                            </Typography>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginBottom: 6,
                      }}
                    >
                      Meal Period (Optional)
                    </Typography>
                    <View
                      style={{
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        gap: 6,
                      }}
                    >
                      {[
                        'Breakfast',
                        'Lunch',
                        'Dinner',
                        'All Day',
                        'Buffet',
                      ].map(m => {
                        const isSel = serviceMealPeriod === m;
                        return (
                          <TouchableOpacity
                            key={m}
                            onPress={() => setServiceMealPeriod(isSel ? '' : m)}
                            style={{
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                              borderRadius: 8,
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
                              style={{
                                color: isSel
                                  ? theme.colors.textInverse
                                  : theme.colors.textSecondary,
                                fontSize: 11,
                              }}
                            >
                              {m}
                            </Typography>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}

                <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={[
                        styles.modalLabel,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      PRICE (₹ INR) *
                    </Typography>
                    <TextInput
                      style={[
                        styles.modalInput,
                        {
                          color: theme.colors.textPrimary,
                          borderColor: theme.colors.borderLight,
                          backgroundColor: theme.isDark
                            ? 'rgba(255,255,255,0.06)'
                            : 'rgba(0,0,0,0.04)',
                        },
                      ]}
                      placeholder="e.g. 1500"
                      placeholderTextColor={theme.colors.textTertiary}
                      value={servicePrice}
                      onChangeText={setServicePrice}
                      keyboardType="numeric"
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={[
                        styles.modalLabel,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      UNIT
                    </Typography>
                    <TextInput
                      style={[
                        styles.modalInput,
                        {
                          color: theme.colors.textPrimary,
                          borderColor: theme.colors.borderLight,
                          backgroundColor: theme.isDark
                            ? 'rgba(255,255,255,0.06)'
                            : 'rgba(0,0,0,0.04)',
                        },
                      ]}
                      placeholder="e.g. per night"
                      placeholderTextColor={theme.colors.textTertiary}
                      value={serviceUnit}
                      onChangeText={setServiceUnit}
                    />
                  </View>
                </View>

                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary, marginTop: 12 },
                  ]}
                >
                  DESCRIPTION
                </Typography>
                <TextInput
                  style={[
                    styles.modalInput,
                    {
                      height: 80,
                      textAlignVertical: 'top',
                      color: theme.colors.textPrimary,
                      borderColor: theme.colors.borderLight,
                      backgroundColor: theme.isDark
                        ? 'rgba(255,255,255,0.06)'
                        : 'rgba(0,0,0,0.04)',
                    },
                  ]}
                  placeholder="What is included in this service?"
                  placeholderTextColor={theme.colors.textTertiary}
                  value={serviceDescription}
                  onChangeText={setServiceDescription}
                  multiline
                />

                <View
                  style={{
                    flexDirection: 'row',
                    gap: 12,
                    marginTop: 20,
                    marginBottom: 16,
                  }}
                >
                  <Button
                    title="Cancel"
                    variant="secondary"
                    size="md"
                    onPress={() => setIsAddServiceModalOpen(false)}
                    style={{ flex: 1 }}
                  />
                  <Button
                    title={isSubmittingService ? 'Adding...' : 'Create Service'}
                    variant="primary"
                    size="md"
                    onPress={handleAddService}
                    loading={isSubmittingService}
                    style={{ flex: 1 }}
                  />
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Add Photo / Media Modal */}
        <Modal
          visible={isAddMediaModalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setIsAddMediaModalOpen(false)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <Typography
                  variant="h3"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary }}
                >
                  Add Shop Photo
                </Typography>
                <TouchableOpacity
                  onPress={() => setIsAddMediaModalOpen(false)}
                  style={{ padding: 4 }}
                >
                  <AppIcon
                    name="x"
                    size={20}
                    color={theme.colors.textTertiary}
                  />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Pick from Gallery Button */}
                <TouchableOpacity
                  onPress={handlePickMediaFile}
                  disabled={isUploadingMediaFile}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    padding: 14,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderStyle: 'dashed',
                    borderColor: theme.colors.primary,
                    backgroundColor: theme.isDark
                      ? 'rgba(99, 102, 241, 0.08)'
                      : 'rgba(99, 102, 241, 0.05)',
                    marginTop: 8,
                    marginBottom: 14,
                  }}
                >
                  <AppIcon
                    name="image"
                    size={20}
                    color={theme.colors.primary}
                  />
                  <Typography
                    variant="body"
                    weight="semibold"
                    style={{ color: theme.colors.primary }}
                  >
                    {isUploadingMediaFile
                      ? 'Processing Image...'
                      : 'Choose Photo from Gallery'}
                  </Typography>
                </TouchableOpacity>

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 12,
                  }}
                >
                  <View
                    style={{
                      flex: 1,
                      height: 1,
                      backgroundColor: theme.colors.borderLight,
                    }}
                  />
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textTertiary }}
                  >
                    OR ENTER URL
                  </Typography>
                  <View
                    style={{
                      flex: 1,
                      height: 1,
                      backgroundColor: theme.colors.borderLight,
                    }}
                  />
                </View>

                {/* Photo URL Input */}
                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  IMAGE URL *
                </Typography>
                <TextInput
                  style={[
                    styles.modalInput,
                    {
                      color: theme.colors.textPrimary,
                      borderColor: theme.colors.borderLight,
                      backgroundColor: theme.isDark
                        ? 'rgba(255,255,255,0.06)'
                        : 'rgba(0,0,0,0.04)',
                    },
                  ]}
                  placeholder="https://images.unsplash.com/... or cloud URL"
                  placeholderTextColor={theme.colors.textTertiary}
                  value={mediaUrl}
                  onChangeText={setMediaUrl}
                  autoCapitalize="none"
                  keyboardType="url"
                />

                {/* Live Image Preview */}
                {mediaUrl.trim().length > 0 && (
                  <View style={{ marginTop: 12, marginBottom: 8 }}>
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{
                        color: theme.colors.textSecondary,
                        marginBottom: 6,
                      }}
                    >
                      PREVIEW
                    </Typography>
                    <View
                      style={{
                        height: 140,
                        borderRadius: 12,
                        overflow: 'hidden',
                        borderWidth: 1,
                        borderColor: theme.colors.borderLight,
                      }}
                    >
                      <Image
                        source={{ uri: mediaUrl.trim() }}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="cover"
                      />
                    </View>
                  </View>
                )}

                {/* Photo Type Selector */}
                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary, marginTop: 12 },
                  ]}
                >
                  PHOTO ROLE
                </Typography>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                  {[
                    { key: 'image', label: 'Storefront / General' },
                    { key: 'cover', label: 'Cover Banner' },
                    { key: 'logo', label: 'Logo / Signage' },
                  ].map(t => (
                    <TouchableOpacity
                      key={t.key}
                      onPress={() => setMediaType(t.key as any)}
                      style={{
                        flex: 1,
                        paddingVertical: 10,
                        borderRadius: 10,
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderWidth: 1,
                        borderColor:
                          mediaType === t.key
                            ? theme.colors.primary
                            : theme.colors.borderLight,
                        backgroundColor:
                          mediaType === t.key
                            ? theme.colors.primary
                            : 'transparent',
                      }}
                    >
                      <Typography
                        variant="caption"
                        weight={mediaType === t.key ? 'bold' : 'normal'}
                        style={{
                          color:
                            mediaType === t.key
                              ? theme.colors.textInverse
                              : theme.colors.textSecondary,
                          fontSize: 11,
                          textAlign: 'center',
                        }}
                      >
                        {t.label}
                      </Typography>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Submit Actions */}
                <View
                  style={{
                    flexDirection: 'row',
                    gap: 12,
                    marginTop: 20,
                    marginBottom: 16,
                  }}
                >
                  <Button
                    title="Cancel"
                    variant="secondary"
                    size="md"
                    onPress={() => setIsAddMediaModalOpen(false)}
                    style={{ flex: 1 }}
                  />
                  <Button
                    title={isSubmittingMedia ? 'Uploading...' : 'Save Photo'}
                    variant="primary"
                    size="md"
                    onPress={handleAddMedia}
                    loading={isSubmittingMedia}
                    style={{ flex: 1 }}
                  />
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
    </GlobalBackground>
  );
}

const getStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing[4],
      marginBottom: theme.spacing[3],
    },
    backBtn: {
      padding: theme.spacing[1.5],
    },
    tabsRow: {
      flexDirection: 'row',
      paddingHorizontal: theme.spacing[4],
      gap: theme.spacing[2],
      marginBottom: theme.spacing[3],
    },
    tabChip: {
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[1.5],
      borderRadius: theme.borderRadius.full,
      borderWidth: 1,
    },
    content: {
      flex: 1,
    },
    scrollBody: {
      paddingHorizontal: theme.spacing[4],
    },
    card: {
      borderRadius: theme.borderRadius.xl,
      marginBottom: theme.spacing[2.5],
    },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: theme.spacing[2],
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    actionRow: {
      flexDirection: 'row',
      gap: theme.spacing[2],
      marginTop: theme.spacing[2.5],
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'flex-end',
    },
    modalCard: {
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: Platform.OS === 'ios' ? 40 : 24,
      maxHeight: '85%',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    modalLabel: {
      fontSize: 11,
      letterSpacing: 0.5,
      marginBottom: 6,
    },
    modalInput: {
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 14,
    },
    chipGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    modalChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      borderWidth: 1,
    },
  });
