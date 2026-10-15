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
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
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
  useVendorOffers,
  useCreateVendorOffer,
  useUpdateVendorOfferStatus,
  useDeleteVendorOffer,
  useVendorReviews,
  useReplyToReview,
  useUploadVendorMedia,
  useDeleteVendorMedia,
  useSetCoverMedia,
  useCreateVendorService,
  useUpdateVendorService,
  useDeleteVendorService,
  useUpdateBookingRequestStatus,
  useCompleteReservation,
  useRequestBusinessVerification,
  useUpdateVendorBusiness,
} from '../../../../hooks/useLocal';
import { ServiceFacilityForm } from '../../../../components/vendor/ServiceFacilityForm';
import { ServiceBadges } from '../../../../components/vendor/ServiceBadges';
import { ServiceCard } from '../../../../components/vendor/ServiceCard';
import type {
  BusinessOffer,
  BusinessReview,
} from '../../../../types/local.types';

function extractCoordsFromUrl(url?: string): { lat?: number; lng?: number } {
  if (!url || typeof url !== 'string') return {};
  const trimmed = url.trim();
  const atMatch = trimmed.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) {
    const lat = parseFloat(atMatch[1]);
    const lng = parseFloat(atMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng };
  }
  const qMatch = trimmed.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (qMatch) {
    const lat = parseFloat(qMatch[1]);
    const lng = parseFloat(qMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng };
  }
  const llMatch = trimmed.match(/[?&]ll=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (llMatch) {
    const lat = parseFloat(llMatch[1]);
    const lng = parseFloat(llMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng };
  }
  const embedMatch = trimmed.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (embedMatch) {
    const lat = parseFloat(embedMatch[1]);
    const lng = parseFloat(embedMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng };
  }
  return {};
}

const BUSINESS_CATEGORIES = [
  { key: 'hotel', label: 'Hotel' },
  { key: 'resort', label: 'Resort' },
  { key: 'homestay', label: 'Homestay' },
  { key: 'hostel', label: 'Hostel' },
  { key: 'restaurant', label: 'Restaurant' },
  { key: 'cafe', label: 'Cafe' },
  { key: 'bakery', label: 'Bakery' },
  { key: 'cab', label: 'Cab / Taxi' },
  { key: 'bike_rental', label: 'Bike Rental' },
  { key: 'car_rental', label: 'Car Rental' },
  { key: 'tour_guide', label: 'Tour Guide' },
  { key: 'tour_operator', label: 'Tour Operator' },
  { key: 'activity_provider', label: 'Activity Provider' },
  { key: 'shop', label: 'Shop / Store' },
  { key: 'travel_agent', label: 'Travel Agent' },
  { key: 'photographer', label: 'Photographer' },
];

export default function VendorBusinessManageScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const styles = getStyles(theme);
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState<
    | 'OVERVIEW'
    | 'SERVICES'
    | 'OFFERS'
    | 'PHOTOS'
    | 'REVIEWS'
    | 'BOOKINGS'
    | 'RESERVATIONS'
    | 'LEADS'
  >('OVERVIEW');

  const { data: business, isLoading: isLoadingBusiness } =
    useVendorBusinessDetail(id);
  const { data: overview } = useVendorOverview(id);
  const { data: completeness } = useVendorCompleteness(id);
  const { data: rawBookingRequests = [], refetch: refetchBookings } =
    useVendorBookingRequests(id);
  const { data: rawReservations = [], refetch: refetchReservations } =
    useVendorReservations(id);
  const { data: rawLeads = [] } = useVendorLeads(id);
  const { data: rawServices = [], refetch: refetchServices } =
    useVendorServices(id);
  const { data: rawMedia = [], refetch: refetchMedia } = useVendorMedia(id);
  const { data: rawOffers = [], refetch: refetchOffers } = useVendorOffers(id);
  const { data: rawReviews = [], refetch: refetchReviews } =
    useVendorReviews(id);

  const services = Array.isArray(rawServices) ? rawServices : [];
  const offers = Array.isArray(rawOffers) ? rawOffers : [];
  const media = Array.isArray(rawMedia) ? rawMedia : [];
  const reviews = Array.isArray(rawReviews) ? rawReviews : [];
  const bookingRequests: any[] = Array.isArray(rawBookingRequests)
    ? rawBookingRequests
    : (rawBookingRequests as any)?.requests || [];
  const reservations: any[] = Array.isArray(rawReservations)
    ? rawReservations
    : (rawReservations as any)?.reservations || [];
  const leads: any[] = Array.isArray(rawLeads)
    ? rawLeads
    : (rawLeads as any)?.leads || [];

  const updateBookingMutation = useUpdateBookingRequestStatus();
  const completeReservationMutation = useCompleteReservation();
  const requestVerificationMutation = useRequestBusinessVerification();
  const createServiceMutation = useCreateVendorService();
  const updateServiceMutation = useUpdateVendorService();
  const deleteServiceMutation = useDeleteVendorService();
  const uploadMediaMutation = useUploadVendorMedia();
  const deleteMediaMutation = useDeleteVendorMedia();
  const setCoverMediaMutation = useSetCoverMedia();
  const createOfferMutation = useCreateVendorOffer();
  const updateOfferStatusMutation = useUpdateVendorOfferStatus();
  const deleteOfferMutation = useDeleteVendorOffer();
  const replyToReviewMutation = useReplyToReview();
  const updateBusinessMutation = useUpdateVendorBusiness();

  // Edit Main Business Profile State
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [editBusinessName, setEditBusinessName] = useState('');
  const [editCategory, setEditCategory] = useState<string>('hotel');
  const [editSubcategory, setEditSubcategory] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editWhatsApp, setEditWhatsApp] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editWebsite, setEditWebsite] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editState, setEditState] = useState('');
  const [editCountry, setEditCountry] = useState('India');
  const [editPostalCode, setEditPostalCode] = useState('');
  const [editGoogleMapsUrl, setEditGoogleMapsUrl] = useState('');
  const [editLatitude, setEditLatitude] = useState('');
  const [editLongitude, setEditLongitude] = useState('');
  const [editCoverPhotoUrl, setEditCoverPhotoUrl] = useState('');
  const [isUploadingEditCover, setIsUploadingEditCover] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Quick Cover / Storefront Banner Upload State
  const [isUploadingQuickCover, setIsUploadingQuickCover] = useState(false);

  const handleQuickChangeCover = async (useCamera = false) => {
    if (!id) return;
    try {
      const options: any = {
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.85,
      };
      const result = useCamera
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);

      if (!result.canceled && result.assets?.[0]?.uri) {
        setIsUploadingQuickCover(true);
        const res = await usersApi.uploadProfilePicture(result.assets[0].uri);
        const uploadedUrl = res.data?.photoURL || res.data?.url;
        if (uploadedUrl) {
          await uploadMediaMutation.mutateAsync({
            businessId: id,
            data: {
              url: uploadedUrl,
              mediaType: 'cover',
              isCover: true,
              provider: 'url',
            },
          });
          refetchMedia();
          Alert.alert(
            'Storefront Banner Updated',
            'Your new storefront banner has been published and is live!',
          );
        }
      }
    } catch (err: any) {
      Alert.alert(
        'Upload Error',
        err.message || 'Failed to update storefront banner.',
      );
    } finally {
      setIsUploadingQuickCover(false);
    }
  };

  const handlePickEditCover = async (useCamera = false) => {
    try {
      const options: any = {
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.85,
      };
      const result = useCamera
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);

      if (!result.canceled && result.assets?.[0]?.uri) {
        setIsUploadingEditCover(true);
        const res = await usersApi.uploadProfilePicture(result.assets[0].uri);
        const uploadedUrl = res.data?.photoURL || res.data?.url;
        if (uploadedUrl) {
          setEditCoverPhotoUrl(uploadedUrl);
        }
      }
    } catch (err: any) {
      Alert.alert(
        'Upload Error',
        err.message || 'Could not process selected image.',
      );
    } finally {
      setIsUploadingEditCover(false);
    }
  };

  const handleOpenEditProfileModal = () => {
    if (!business) return;
    setEditBusinessName(business.businessName || '');
    setEditCategory((business.category as string) || 'hotel');
    setEditSubcategory(business.subcategory || '');
    setEditDescription(business.description || '');
    setEditPhone(business.phone || '');
    setEditWhatsApp(business.whatsappNumber || business.whatsapp || '');
    setEditEmail(business.email || '');
    setEditWebsite(business.websiteUrl || business.website || '');
    setEditAddress(business.address || '');
    setEditCity(business.city || '');
    setEditState(business.state || '');
    setEditCountry(business.country || 'India');
    setEditPostalCode(business.postalCode || '');
    setEditGoogleMapsUrl(business.googleMapsUrl || '');
    setEditLatitude(business.latitude ? String(business.latitude) : '');
    setEditLongitude(business.longitude ? String(business.longitude) : '');
    const currentCover =
      media.find((m: any) => m.mediaType === 'cover') || media[0];
    setEditCoverPhotoUrl(
      currentCover?.url || (business as any).coverImageUrl || '',
    );
    setIsEditProfileModalOpen(true);
  };

  const handleAutoExtractCoords = () => {
    if (!editGoogleMapsUrl.trim()) {
      Alert.alert('Notice', 'Please paste a Google Maps link first.');
      return;
    }
    const coords = extractCoordsFromUrl(editGoogleMapsUrl.trim());
    if (coords.lat != null && coords.lng != null) {
      setEditLatitude(String(coords.lat));
      setEditLongitude(String(coords.lng));
      Alert.alert(
        'GPS Coordinates Found',
        `Latitude: ${coords.lat}\nLongitude: ${coords.lng}\nCoordinates have been populated automatically!`,
      );
    } else {
      Alert.alert(
        'Notice',
        'Could not automatically detect GPS numbers from this link. You can type Latitude and Longitude manually.',
      );
    }
  };

  const handleSaveProfile = async () => {
    if (!editBusinessName.trim()) {
      Alert.alert('Validation Error', 'Business name is required.');
      return;
    }
    if (!editPhone.trim()) {
      Alert.alert('Validation Error', 'Mobile / phone number is required.');
      return;
    }
    if (editPhone.trim().replace(/\D/g, '').length < 8) {
      Alert.alert(
        'Validation Error',
        'Please enter a valid mobile / phone number (at least 8 digits).',
      );
      return;
    }
    if (!editEmail.trim()) {
      Alert.alert('Validation Error', 'Email address is required.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editEmail.trim())) {
      Alert.alert('Validation Error', 'Please enter a valid email address.');
      return;
    }
    if (!editCity.trim()) {
      Alert.alert('Validation Error', 'City is required.');
      return;
    }
    if (!id) return;

    try {
      setIsSavingProfile(true);
      const latNum = parseFloat(editLatitude);
      const lngNum = parseFloat(editLongitude);

      await updateBusinessMutation.mutateAsync({
        id,
        data: {
          businessName: editBusinessName.trim(),
          category: editCategory,
          subcategory: editSubcategory.trim() || undefined,
          description: editDescription.trim() || undefined,
          phone: editPhone.trim() || undefined,
          whatsappNumber: editWhatsApp.trim() || undefined,
          email: editEmail.trim() || undefined,
          websiteUrl: editWebsite.trim() || undefined,
          address: editAddress.trim() || editCity.trim(),
          city: editCity.trim(),
          state: editState.trim() || undefined,
          country: editCountry.trim() || 'India',
          postalCode: editPostalCode.trim() || undefined,
          googleMapsUrl: editGoogleMapsUrl.trim() || undefined,
          latitude: !isNaN(latNum) ? latNum : undefined,
          longitude: !isNaN(lngNum) ? lngNum : undefined,
        },
      });

      if (editCoverPhotoUrl.trim()) {
        try {
          const currentCover = media.find((m: any) => m.mediaType === 'cover');
          if (currentCover?.url !== editCoverPhotoUrl.trim()) {
            await uploadMediaMutation.mutateAsync({
              businessId: id,
              data: {
                url: editCoverPhotoUrl.trim(),
                mediaType: 'cover',
                isCover: true,
                provider: 'url',
              },
            });
            refetchMedia();
          }
        } catch (mediaErr) {
          console.warn(
            'Could not auto-update cover photo during profile save:',
            mediaErr,
          );
        }
      }

      setIsEditProfileModalOpen(false);
      Alert.alert(
        'Profile Updated',
        'Your business details and store profile have been successfully saved!',
      );
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update business profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const [isAddServiceModalOpen, setIsAddServiceModalOpen] = useState(false);
  const [serviceName, setServiceName] = useState('');
  const [serviceType, setServiceType] = useState('room');
  const [serviceAttributes, setServiceAttributes] = useState<
    Record<string, any>
  >({});
  const [servicePrice, setServicePrice] = useState('');
  const [serviceUnit, setServiceUnit] = useState('per night');
  const [serviceDescription, setServiceDescription] = useState('');
  const [isSubmittingService, setIsSubmittingService] = useState(false);

  // Edit Service State & Handlers
  const [isEditServiceModalOpen, setIsEditServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editServiceName, setEditServiceName] = useState('');
  const [editServiceType, setEditServiceType] = useState('room');
  const [editServiceAttributes, setEditServiceAttributes] = useState<
    Record<string, any>
  >({});
  const [editServicePrice, setEditServicePrice] = useState('');
  const [editServiceUnit, setEditServiceUnit] = useState('per night');
  const [editServiceDescription, setEditServiceDescription] = useState('');
  const [isSubmittingEditService, setIsSubmittingEditService] = useState(false);

  const handleOpenEditServiceModal = (svc: any) => {
    setEditingServiceId(svc.id);
    setEditServiceName(svc.serviceName || svc.name || '');
    setEditServiceType(svc.serviceType || 'room');
    const existingPrice = (svc.basePriceMinor ?? svc.priceMinor ?? 0) / 100;
    setEditServicePrice(existingPrice > 0 ? String(existingPrice) : '');
    setEditServiceUnit(
      svc.priceUnit ||
        (svc.serviceType === 'room' ? 'per night' : 'per person'),
    );
    setEditServiceDescription(svc.description || '');
    const attrs = { ...(svc.attributes || {}) };
    if (!attrs.imageUrl && svc.images?.[0]?.url) {
      attrs.imageUrl = svc.images[0].url;
    }
    setEditServiceAttributes(attrs);
    setIsEditServiceModalOpen(true);
  };

  const handleUpdateService = async () => {
    if (!editServiceName.trim()) {
      Alert.alert('Validation Error', 'Service name is required.');
      return;
    }
    const priceNum = parseFloat(editServicePrice);
    if (isNaN(priceNum) || priceNum < 0) {
      Alert.alert('Validation Error', 'Please enter a valid price.');
      return;
    }
    if (!id || !editingServiceId) return;

    try {
      setIsSubmittingEditService(true);
      const photoUrl =
        editServiceAttributes.imageUrl || editServiceAttributes.image;
      await updateServiceMutation.mutateAsync({
        businessId: id,
        serviceId: editingServiceId,
        data: {
          serviceName: editServiceName.trim(),
          serviceType: editServiceType || 'other',
          basePriceMinor: Math.round(priceNum * 100),
          priceUnit:
            editServiceUnit.trim() ||
            (editServiceType === 'room' ? 'per night' : 'per person'),
          description: editServiceDescription.trim() || undefined,
          images: photoUrl
            ? [{ url: photoUrl, altText: editServiceName.trim() }]
            : undefined,
          attributes:
            Object.keys(editServiceAttributes).length > 0
              ? editServiceAttributes
              : undefined,
        },
      });
      setIsEditServiceModalOpen(false);
      setEditingServiceId(null);
      refetchServices();
      Alert.alert('Success', 'Service updated successfully!');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update service.');
    } finally {
      setIsSubmittingEditService(false);
    }
  };

  // Offers State
  const [isAddOfferModalOpen, setIsAddOfferModalOpen] = useState(false);
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDiscountType, setOfferDiscountType] = useState<
    'PERCENTAGE' | 'FIXED' | 'SPECIAL'
  >('PERCENTAGE');
  const [offerDiscountValue, setOfferDiscountValue] = useState('');
  const [offerTerms, setOfferTerms] = useState('');
  const [offerValidityDays, setOfferValidityDays] = useState<number | null>(30);
  const [isSubmittingOffer, setIsSubmittingOffer] = useState(false);

  // Reviews & Replies State
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<BusinessReview | null>(
    null,
  );
  const [replyText, setReplyText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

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
      const photoUrl = serviceAttributes.imageUrl || serviceAttributes.image;
      await createServiceMutation.mutateAsync({
        businessId: id,
        data: {
          serviceName: serviceName.trim(),
          serviceType: serviceType || 'other',
          basePriceMinor: Math.round(priceNum * 100),
          priceUnit:
            serviceUnit.trim() ||
            (serviceType === 'room' ? 'per night' : 'per person'),
          description: serviceDescription.trim() || undefined,
          images: photoUrl
            ? [{ url: photoUrl, altText: serviceName.trim() }]
            : undefined,
          attributes:
            Object.keys(serviceAttributes).length > 0
              ? serviceAttributes
              : undefined,
        },
      });
      setIsAddServiceModalOpen(false);
      setServiceName('');
      setServicePrice('');
      setServiceDescription('');
      setServiceType('room');
      setServiceAttributes({});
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

  const handleCreateOffer = async () => {
    if (!offerTitle.trim()) {
      Alert.alert('Validation Error', 'Offer title is required.');
      return;
    }
    const valNum = parseFloat(offerDiscountValue);
    if (offerDiscountType !== 'SPECIAL' && (isNaN(valNum) || valNum <= 0)) {
      Alert.alert('Validation Error', 'Please enter a valid discount value.');
      return;
    }
    if (!id) return;

    try {
      setIsSubmittingOffer(true);
      const validUntil = offerValidityDays
        ? new Date(
            Date.now() + offerValidityDays * 24 * 60 * 60 * 1000,
          ).toISOString()
        : undefined;

      await createOfferMutation.mutateAsync({
        businessId: id,
        data: {
          title: offerTitle.trim(),
          discountType: offerDiscountType,
          discountValue: isNaN(valNum) ? 0 : valNum,
          description: offerTerms.trim() || undefined,
          terms: offerTerms.trim() || undefined,
          endAt: validUntil,
        },
      });

      setIsAddOfferModalOpen(false);
      setOfferTitle('');
      setOfferDiscountType('PERCENTAGE');
      setOfferDiscountValue('');
      setOfferTerms('');
      setOfferValidityDays(30);
      refetchOffers();
      Alert.alert(
        'Offer Published',
        'Your promotional deal is now active and visible to travelers!',
      );
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create offer.');
    } finally {
      setIsSubmittingOffer(false);
    }
  };

  const handleToggleOfferStatus = async (offer: BusinessOffer) => {
    if (!id) return;
    const nextStatus = offer.status === 'active' ? 'inactive' : 'active';
    try {
      await updateOfferStatusMutation.mutateAsync({
        offerId: offer.id,
        status: nextStatus,
        businessId: id,
      });
      refetchOffers();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update offer status.');
    }
  };

  const handleDeleteOffer = (offerId: string, offerTitleStr: string) => {
    Alert.alert(
      'Delete Offer',
      `Are you sure you want to remove the offer "${offerTitleStr}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!id) return;
            try {
              await deleteOfferMutation.mutateAsync({
                offerId,
                businessId: id,
              });
              refetchOffers();
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Failed to delete offer.');
            }
          },
        },
      ],
    );
  };

  const handleOpenReplyModal = (review: BusinessReview) => {
    setSelectedReview(review);
    setReplyText(review.vendorReply || '');
    setIsReplyModalOpen(true);
  };

  const handleSubmitReply = async () => {
    if (!selectedReview) return;
    if (replyText.trim().length < 5) {
      Alert.alert(
        'Validation Error',
        'Please write a response of at least 5 characters.',
      );
      return;
    }
    try {
      setIsSubmittingReply(true);
      await replyToReviewMutation.mutateAsync({
        reviewId: selectedReview.id,
        reply: replyText.trim(),
      });
      setIsReplyModalOpen(false);
      setSelectedReview(null);
      setReplyText('');
      refetchReviews();
      Alert.alert('Reply Published', 'Your official response has been posted.');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to post reply.');
    } finally {
      setIsSubmittingReply(false);
    }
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
              numberOfLines={1}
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
          <TouchableOpacity
            onPress={handleOpenEditProfileModal}
            activeOpacity={0.8}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: theme.colors.primary,
              paddingHorizontal: 12,
              paddingVertical: 7,
              borderRadius: 8,
              gap: 5,
            }}
          >
            <AppIcon name="edit" size={14} color={theme.colors.textInverse} />
            <Typography
              variant="caption"
              weight="bold"
              style={{ color: theme.colors.textInverse }}
            >
              Edit
            </Typography>
          </TouchableOpacity>
        </View>

        {/* Tab Selector */}
        <View style={styles.tabsWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsScrollContent}
          >
            {(
              [
                'OVERVIEW',
                'SERVICES',
                'OFFERS',
                'PHOTOS',
                'REVIEWS',
                'BOOKINGS',
                'RESERVATIONS',
                'LEADS',
              ] as const
            ).map(tab => {
              const isSelected = activeTab === tab;
              const count =
                tab === 'SERVICES'
                  ? services.length
                  : tab === 'OFFERS'
                    ? offers.length
                    : tab === 'PHOTOS'
                      ? media.length
                      : tab === 'REVIEWS'
                        ? reviews.length
                        : tab === 'BOOKINGS'
                          ? bookingRequests.filter(
                              b => b.status === 'REQUESTED',
                            ).length
                          : tab === 'RESERVATIONS'
                            ? reservations.filter(r => r.status === 'CONFIRMED')
                                .length
                            : tab === 'LEADS'
                              ? leads.length
                              : undefined;

              return (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={[
                    styles.tabChip,
                    {
                      backgroundColor: isSelected
                        ? theme.colors.primary
                        : theme.colors.card,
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
                    {count !== undefined && count > 0 ? ` (${count})` : ''}
                  </Typography>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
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
              {/* Storefront Hero & Shop Banner Card */}
              {(() => {
                const coverMedia =
                  media.find((m: any) => m.mediaType === 'cover') || media[0];
                const coverUri =
                  coverMedia?.url || (business as any).coverImageUrl;

                return (
                  <GlassCard
                    variant="prominent"
                    padding="none"
                    style={[styles.card, { overflow: 'hidden' }]}
                  >
                    <View
                      style={{
                        height: 160,
                        width: '100%',
                        position: 'relative',
                      }}
                    >
                      {coverUri ? (
                        <Image
                          source={{ uri: coverUri }}
                          style={{ width: '100%', height: '100%' }}
                          resizeMode="cover"
                        />
                      ) : (
                        <View
                          style={{
                            width: '100%',
                            height: '100%',
                            backgroundColor: theme.isDark
                              ? '#1E293B'
                              : '#E2E8F0',
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}
                        >
                          <AppIcon
                            name="image"
                            size={36}
                            color={theme.colors.textTertiary}
                          />
                          <Typography
                            variant="caption"
                            style={{
                              color: theme.colors.textSecondary,
                              marginTop: 6,
                            }}
                          >
                            No storefront banner uploaded yet
                          </Typography>
                        </View>
                      )}
                      <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.7)']}
                        style={StyleSheet.absoluteFill}
                      />
                      <View
                        style={{
                          position: 'absolute',
                          top: 10,
                          left: 12,
                          flexDirection: 'row',
                          gap: 6,
                        }}
                      >
                        <Badge label="📸 STOREFRONT BANNER" variant="warning" />
                        <Badge
                          label={business.category?.toUpperCase() || 'BUSINESS'}
                          variant="primary"
                        />
                      </View>

                      {/* Quick change actions over banner */}
                      <View
                        style={{
                          position: 'absolute',
                          bottom: 10,
                          right: 12,
                          flexDirection: 'row',
                          gap: 8,
                        }}
                      >
                        <TouchableOpacity
                          onPress={() => handleQuickChangeCover(false)}
                          disabled={isUploadingQuickCover}
                          activeOpacity={0.8}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            backgroundColor: 'rgba(0,0,0,0.7)',
                            borderColor: '#fff',
                            borderWidth: 1,
                            paddingHorizontal: 10,
                            paddingVertical: 6,
                            borderRadius: 8,
                            gap: 5,
                          }}
                        >
                          {isUploadingQuickCover ? (
                            <ActivityIndicator size="small" color="#fff" />
                          ) : (
                            <AppIcon name="camera" size={13} color="#fff" />
                          )}
                          <Typography
                            variant="caption"
                            weight="bold"
                            style={{ color: '#fff', fontSize: 11 }}
                          >
                            {isUploadingQuickCover
                              ? 'Uploading...'
                              : 'Change Banner'}
                          </Typography>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </GlassCard>
                );
              })()}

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
                <View style={[styles.rowBetween, { marginBottom: 12 }]}>
                  <Typography
                    variant="body"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary }}
                  >
                    Business Details
                  </Typography>
                  <TouchableOpacity
                    onPress={handleOpenEditProfileModal}
                    activeOpacity={0.8}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: theme.colors.primary + '18',
                      borderColor: theme.colors.primary + '60',
                      borderWidth: 1,
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 6,
                      gap: 4,
                    }}
                  >
                    <AppIcon
                      name="edit"
                      size={13}
                      color={theme.colors.primary}
                    />
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{ color: theme.colors.primary, fontSize: 11 }}
                    >
                      Edit Store Info
                    </Typography>
                  </TouchableOpacity>
                </View>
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

                  return (
                    <ServiceCard
                      key={svc.id}
                      service={svc}
                      isVendor
                      reviews={reviews}
                      businessRating={business.rating}
                      onEdit={() => handleOpenEditServiceModal(svc)}
                      onDelete={() => handleDeleteService(svc.id, sName)}
                    />
                  );
                })
              )}
            </View>
          )}

          {activeTab === 'OFFERS' && (
            <View style={{ gap: 12 }}>
              <View style={styles.rowBetween}>
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary }}
                >
                  Deals & Promotional Offers ({offers.length})
                </Typography>
                <Button
                  title="+ New Offer"
                  variant="primary"
                  size="sm"
                  onPress={() => setIsAddOfferModalOpen(true)}
                />
              </View>

              {offers.length === 0 ? (
                <GlassCard variant="subtle" padding="lg" style={styles.card}>
                  <View style={{ alignItems: 'center', paddingVertical: 24 }}>
                    <AppIcon
                      name="tag"
                      size={44}
                      color={theme.colors.textTertiary}
                    />
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{ color: theme.colors.textPrimary, marginTop: 12 }}
                    >
                      No promotional deals created yet
                    </Typography>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        textAlign: 'center',
                        marginTop: 4,
                        marginBottom: 16,
                        maxWidth: 290,
                      }}
                    >
                      Attract more travelers by publishing early-bird discounts,
                      seasonal perks, or flat booking vouchers.
                    </Typography>
                    <Button
                      title="Create First Offer"
                      variant="primary"
                      size="sm"
                      onPress={() => setIsAddOfferModalOpen(true)}
                    />
                  </View>
                </GlassCard>
              ) : (
                offers.map(offer => {
                  const isActive = offer.status === 'active';
                  const discountLabel =
                    offer.discountType === 'PERCENTAGE'
                      ? `${offer.discountValue || 0}% OFF`
                      : offer.discountType === 'FIXED'
                        ? `₹${offer.discountValue || 0} OFF`
                        : 'SPECIAL DEAL';

                  const expiryStr = offer.endAt
                    ? `Expires ${new Date(offer.endAt).toLocaleDateString()}`
                    : 'Ongoing / No Expiry';

                  return (
                    <GlassCard
                      key={offer.id}
                      variant="subtle"
                      padding="md"
                      style={[styles.card, { opacity: isActive ? 1 : 0.75 }]}
                    >
                      <View style={styles.rowBetween}>
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 8,
                          }}
                        >
                          <Badge
                            label={discountLabel}
                            variant={isActive ? 'warning' : 'neutral'}
                          />
                          <Badge
                            label={isActive ? 'ACTIVE' : 'PAUSED'}
                            variant={isActive ? 'success' : 'neutral'}
                          />
                        </View>
                        <Typography
                          variant="caption"
                          style={{
                            color: theme.colors.textTertiary,
                            fontSize: 11,
                          }}
                        >
                          {expiryStr}
                        </Typography>
                      </View>

                      <Typography
                        variant="body"
                        weight="bold"
                        style={{
                          color: theme.colors.textPrimary,
                          marginTop: 8,
                        }}
                      >
                        {offer.title}
                      </Typography>

                      {offer.description || offer.terms ? (
                        <Typography
                          variant="caption"
                          style={{
                            color: theme.colors.textSecondary,
                            marginTop: 4,
                            lineHeight: 18,
                          }}
                        >
                          {offer.description || offer.terms}
                        </Typography>
                      ) : null}

                      <View
                        style={[
                          styles.actionRow,
                          {
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginTop: 12,
                          },
                        ]}
                      >
                        <Button
                          title={isActive ? 'Pause Deal' : 'Activate Deal'}
                          variant="outline"
                          size="sm"
                          onPress={() => handleToggleOfferStatus(offer)}
                        />
                        <Button
                          title="Delete"
                          variant="danger"
                          size="sm"
                          onPress={() =>
                            handleDeleteOffer(offer.id, offer.title)
                          }
                        />
                      </View>
                    </GlassCard>
                  );
                })
              )}
            </View>
          )}

          {activeTab === 'REVIEWS' && (
            <View style={{ gap: 12 }}>
              <View style={styles.rowBetween}>
                <View>
                  <Typography
                    variant="body"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary }}
                  >
                    Traveler Reviews & Feedback ({reviews.length})
                  </Typography>
                  {reviews.length > 0 && (
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginTop: 2,
                      }}
                    >
                      Average Rating: ⭐{' '}
                      {(
                        reviews.reduce((acc, r) => acc + (r.rating || 0), 0) /
                        reviews.length
                      ).toFixed(1)}{' '}
                      / 5.0
                    </Typography>
                  )}
                </View>
              </View>

              {reviews.length === 0 ? (
                <GlassCard variant="subtle" padding="lg" style={styles.card}>
                  <View style={{ alignItems: 'center', paddingVertical: 24 }}>
                    <AppIcon
                      name="star"
                      size={44}
                      color={theme.colors.textTertiary}
                    />
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{ color: theme.colors.textPrimary, marginTop: 12 }}
                    >
                      No reviews received yet
                    </Typography>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        textAlign: 'center',
                        marginTop: 4,
                        maxWidth: 290,
                      }}
                    >
                      When verified travelers complete bookings or experiences
                      at your business, their ratings and reviews will show up
                      here.
                    </Typography>
                  </View>
                </GlassCard>
              ) : (
                reviews.map(rev => {
                  const hasReply = !!rev.vendorReply;
                  return (
                    <GlassCard
                      key={rev.id}
                      variant="subtle"
                      padding="md"
                      style={styles.card}
                    >
                      <View style={styles.rowBetween}>
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                          }}
                        >
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}
                          >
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
                              rev.provenance === 'VERIFIED_BOOKING' ||
                              rev.provenance === 'VERIFIED_STAY'
                                ? '✓ Verified Stay'
                                : 'Direct Customer'
                            }
                            variant={
                              rev.provenance === 'VERIFIED_BOOKING' ||
                              rev.provenance === 'VERIFIED_STAY'
                                ? 'verified'
                                : 'neutral'
                            }
                          />
                        </View>
                        <Typography
                          variant="caption"
                          style={{
                            color: theme.colors.textTertiary,
                            fontSize: 11,
                          }}
                        >
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </Typography>
                      </View>

                      {rev.comment ? (
                        <Typography
                          variant="body"
                          style={{
                            color: theme.colors.textPrimary,
                            marginTop: 8,
                            fontSize: 13,
                            lineHeight: 19,
                          }}
                        >
                          {rev.comment}
                        </Typography>
                      ) : null}

                      {hasReply ? (
                        <View
                          style={[
                            styles.vendorReplyBox,
                            {
                              backgroundColor: theme.isDark
                                ? 'rgba(255,255,255,0.06)'
                                : 'rgba(0,0,0,0.04)',
                              marginTop: 10,
                            },
                          ]}
                        >
                          <View style={styles.rowBetween}>
                            <Typography
                              variant="caption"
                              weight="bold"
                              style={{ color: theme.colors.primary }}
                            >
                              Your Official Response:
                            </Typography>
                            {rev.vendorRepliedAt ? (
                              <Typography
                                variant="caption"
                                style={{
                                  color: theme.colors.textTertiary,
                                  fontSize: 10,
                                }}
                              >
                                {new Date(
                                  rev.vendorRepliedAt,
                                ).toLocaleDateString()}
                              </Typography>
                            ) : null}
                          </View>
                          <Typography
                            variant="caption"
                            style={{
                              color: theme.colors.textSecondary,
                              marginTop: 4,
                              lineHeight: 18,
                            }}
                          >
                            {rev.vendorReply}
                          </Typography>
                          <View
                            style={{ alignItems: 'flex-end', marginTop: 6 }}
                          >
                            <TouchableOpacity
                              onPress={() => handleOpenReplyModal(rev)}
                              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            >
                              <Typography
                                variant="caption"
                                weight="bold"
                                style={{
                                  color: theme.colors.primary,
                                  fontSize: 12,
                                }}
                              >
                                Edit Response
                              </Typography>
                            </TouchableOpacity>
                          </View>
                        </View>
                      ) : (
                        <View
                          style={{
                            flexDirection: 'row',
                            justifyContent: 'flex-end',
                            marginTop: 10,
                          }}
                        >
                          <Button
                            title="+ Reply to Traveler"
                            variant="outline"
                            size="sm"
                            onPress={() => handleOpenReplyModal(rev)}
                          />
                        </View>
                      )}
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
                    {(req.status === 'REQUESTED' ||
                      req.status === 'pending' ||
                      req.status === 'PENDING') && (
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

                {/* Category-Specific Facilities & Configuration (Rooms, Dining, Rentals, Tours) */}
                <ServiceFacilityForm
                  serviceType={serviceType}
                  attributes={serviceAttributes}
                  onChangeAttributes={setServiceAttributes}
                  onSelectPresetName={suggested => {
                    if (!serviceName.trim()) setServiceName(suggested);
                  }}
                  businessMedia={media}
                />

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

        {/* Edit Service Modal */}
        <Modal
          visible={isEditServiceModalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setIsEditServiceModalOpen(false)}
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
                  Edit Service Details
                </Typography>
                <TouchableOpacity
                  onPress={() => setIsEditServiceModalOpen(false)}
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
                  value={editServiceName}
                  onChangeText={setEditServiceName}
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
                    const isSelected = editServiceType === type.value;
                    return (
                      <TouchableOpacity
                        key={type.value}
                        onPress={() => {
                          setEditServiceType(type.value);
                          if (
                            !editServiceUnit ||
                            editServiceUnit === 'per night' ||
                            editServiceUnit === 'per person'
                          ) {
                            setEditServiceUnit(type.defaultUnit);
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

                {/* Category-Specific Facilities & Configuration (Rooms, Dining, Rentals, Tours) */}
                <ServiceFacilityForm
                  serviceType={editServiceType}
                  attributes={editServiceAttributes}
                  onChangeAttributes={setEditServiceAttributes}
                  onSelectPresetName={suggested => {
                    if (!editServiceName.trim()) setEditServiceName(suggested);
                  }}
                  businessMedia={media}
                />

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
                      value={editServicePrice}
                      onChangeText={setEditServicePrice}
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
                      PRICE UNIT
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
                      placeholder="e.g. per night, per day"
                      placeholderTextColor={theme.colors.textTertiary}
                      value={editServiceUnit}
                      onChangeText={setEditServiceUnit}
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
                  DESCRIPTION (OPTIONAL)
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
                  placeholder="Describe this room/activity/vehicle in detail..."
                  placeholderTextColor={theme.colors.textTertiary}
                  value={editServiceDescription}
                  onChangeText={setEditServiceDescription}
                  multiline
                  numberOfLines={3}
                />

                <View
                  style={{
                    flexDirection: 'row',
                    gap: 12,
                    marginTop: 18,
                    marginBottom: 10,
                  }}
                >
                  <Button
                    title="Cancel"
                    variant="secondary"
                    size="md"
                    onPress={() => setIsEditServiceModalOpen(false)}
                    style={{ flex: 1 }}
                  />
                  <Button
                    title={
                      isSubmittingEditService ? 'Saving...' : 'Save Changes'
                    }
                    variant="primary"
                    size="md"
                    onPress={handleUpdateService}
                    loading={isSubmittingEditService}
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

        {/* Add Promotional Offer Modal */}
        <Modal
          visible={isAddOfferModalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setIsAddOfferModalOpen(false)}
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
                  Create Promotional Offer
                </Typography>
                <TouchableOpacity
                  onPress={() => setIsAddOfferModalOpen(false)}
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
                {/* Offer Title */}
                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  OFFER / DEAL TITLE *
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
                  placeholder="e.g. 20% Off Weekend Special, Free Breakfast Deal"
                  placeholderTextColor={theme.colors.textTertiary}
                  value={offerTitle}
                  onChangeText={setOfferTitle}
                />

                {/* Discount Type Selector */}
                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary, marginTop: 14 },
                  ]}
                >
                  DISCOUNT TYPE
                </Typography>
                <View style={styles.chipGrid}>
                  {(
                    [
                      { key: 'PERCENTAGE', label: '% Percentage Off' },
                      { key: 'FIXED', label: '₹ Flat Amount Off' },
                      { key: 'SPECIAL', label: '🎁 Special Perk / Freebie' },
                    ] as const
                  ).map(t => {
                    const isSelected = offerDiscountType === t.key;
                    return (
                      <TouchableOpacity
                        key={t.key}
                        onPress={() => setOfferDiscountType(t.key)}
                        style={[
                          styles.modalChip,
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
                          {t.label}
                        </Typography>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Discount Value (if not SPECIAL perk) */}
                {offerDiscountType !== 'SPECIAL' && (
                  <View style={{ marginTop: 14 }}>
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={[
                        styles.modalLabel,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      {offerDiscountType === 'PERCENTAGE'
                        ? 'DISCOUNT PERCENTAGE (%) *'
                        : 'DISCOUNT AMOUNT (₹) *'}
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
                      placeholder={
                        offerDiscountType === 'PERCENTAGE'
                          ? 'e.g. 20'
                          : 'e.g. 500'
                      }
                      placeholderTextColor={theme.colors.textTertiary}
                      value={offerDiscountValue}
                      onChangeText={setOfferDiscountValue}
                      keyboardType="numeric"
                    />
                  </View>
                )}

                {/* Validity Period */}
                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary, marginTop: 14 },
                  ]}
                >
                  DEAL VALIDITY
                </Typography>
                <View style={styles.chipGrid}>
                  {[
                    { label: '7 Days', days: 7 },
                    { label: '15 Days', days: 15 },
                    { label: '30 Days', days: 30 },
                    { label: '90 Days', days: 90 },
                    { label: 'Ongoing', days: null },
                  ].map(v => {
                    const isSelected = offerValidityDays === v.days;
                    return (
                      <TouchableOpacity
                        key={v.label}
                        onPress={() => setOfferValidityDays(v.days)}
                        style={[
                          styles.modalChip,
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
                          {v.label}
                        </Typography>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Terms / Redemption Details */}
                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary, marginTop: 14 },
                  ]}
                >
                  TERMS & REDEMPTION DETAILS (OPTIONAL)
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
                      height: 80,
                      textAlignVertical: 'top',
                    },
                  ]}
                  placeholder="e.g. Valid on stays of 2+ nights. Show offer voucher upon arrival."
                  placeholderTextColor={theme.colors.textTertiary}
                  value={offerTerms}
                  onChangeText={setOfferTerms}
                  multiline
                />

                {/* Modal Buttons */}
                <View
                  style={{
                    flexDirection: 'row',
                    gap: 12,
                    marginTop: 20,
                    marginBottom: 10,
                  }}
                >
                  <Button
                    title="Cancel"
                    variant="secondary"
                    size="md"
                    onPress={() => setIsAddOfferModalOpen(false)}
                    style={{ flex: 1 }}
                  />
                  <Button
                    title={
                      isSubmittingOffer ? 'Publishing...' : 'Publish Offer'
                    }
                    variant="primary"
                    size="md"
                    onPress={handleCreateOffer}
                    loading={isSubmittingOffer}
                    style={{ flex: 1 }}
                  />
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Reply to Review Modal */}
        <Modal
          visible={isReplyModalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setIsReplyModalOpen(false)}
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
                  Reply to Customer Review
                </Typography>
                <TouchableOpacity
                  onPress={() => setIsReplyModalOpen(false)}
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
                {selectedReview && (
                  <View
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      backgroundColor: theme.isDark
                        ? 'rgba(255,255,255,0.06)'
                        : 'rgba(0,0,0,0.04)',
                      marginBottom: 16,
                      borderLeftWidth: 3,
                      borderLeftColor: theme.colors.primary,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <View
                        style={{ flexDirection: 'row', alignItems: 'center' }}
                      >
                        <AppIcon name="star" size={14} color="#F59E0B" />
                        <Typography
                          variant="caption"
                          weight="bold"
                          style={{
                            color: theme.colors.textPrimary,
                            marginLeft: 4,
                          }}
                        >
                          {selectedReview.rating} / 5
                        </Typography>
                      </View>
                      <Typography
                        variant="caption"
                        style={{
                          color: theme.colors.textTertiary,
                          fontSize: 10,
                        }}
                      >
                        {new Date(
                          selectedReview.createdAt,
                        ).toLocaleDateString()}
                      </Typography>
                    </View>
                    {selectedReview.comment ? (
                      <Typography
                        variant="caption"
                        style={{
                          color: theme.colors.textSecondary,
                          marginTop: 6,
                          fontStyle: 'italic',
                          lineHeight: 18,
                        }}
                      >
                        "{selectedReview.comment}"
                      </Typography>
                    ) : null}
                  </View>
                )}

                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  OFFICIAL OWNER RESPONSE * (Min 5 chars)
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
                      height: 110,
                      textAlignVertical: 'top',
                    },
                  ]}
                  placeholder="Thank the traveler for visiting, address any questions, or explain improvements you've made..."
                  placeholderTextColor={theme.colors.textTertiary}
                  value={replyText}
                  onChangeText={setReplyText}
                  multiline
                />

                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textTertiary,
                    marginTop: 6,
                    fontSize: 11,
                  }}
                >
                  Your reply will be displayed publicly beneath this review on
                  your verified shop listing.
                </Typography>

                {/* Modal Buttons */}
                <View
                  style={{
                    flexDirection: 'row',
                    gap: 12,
                    marginTop: 20,
                    marginBottom: 10,
                  }}
                >
                  <Button
                    title="Cancel"
                    variant="secondary"
                    size="md"
                    onPress={() => setIsReplyModalOpen(false)}
                    style={{ flex: 1 }}
                  />
                  <Button
                    title={isSubmittingReply ? 'Posting...' : 'Post Reply'}
                    variant="primary"
                    size="md"
                    onPress={handleSubmitReply}
                    loading={isSubmittingReply}
                    style={{ flex: 1 }}
                  />
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Edit Main Business Listing / Store Profile Modal */}
        <Modal
          visible={isEditProfileModalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setIsEditProfileModalOpen(false)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalCard,
                {
                  backgroundColor: theme.colors.card,
                  maxHeight: '90%',
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Typography
                    variant="h3"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary }}
                  >
                    Edit Business Profile
                  </Typography>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary, marginTop: 2 }}
                  >
                    Update store listing, contact channels & GPS location
                  </Typography>
                </View>
                <TouchableOpacity
                  onPress={() => setIsEditProfileModalOpen(false)}
                  style={{ padding: 4 }}
                >
                  <AppIcon
                    name="x"
                    size={20}
                    color={theme.colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ gap: 14, paddingBottom: 24 }}
              >
                {/* Storefront Banner / Cover Photo Section */}
                <View>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 6,
                    }}
                  >
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={[
                        styles.modalLabel,
                        { color: theme.colors.textSecondary, marginBottom: 0 },
                      ]}
                    >
                      STOREFRONT BANNER / COVER PHOTO
                    </Typography>
                    {editCoverPhotoUrl.trim().length > 0 && (
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={{ color: '#10B981', fontSize: 11 }}
                      >
                        ✓ Photo Selected
                      </Typography>
                    )}
                  </View>

                  {/* Banner Preview */}
                  <View
                    style={{
                      height: 140,
                      width: '100%',
                      borderRadius: 12,
                      overflow: 'hidden',
                      borderWidth: 1,
                      borderColor: theme.colors.borderLight,
                      marginBottom: 10,
                      backgroundColor: theme.isDark ? '#1E293B' : '#E2E8F0',
                      position: 'relative',
                    }}
                  >
                    {editCoverPhotoUrl.trim().length > 0 ? (
                      <Image
                        source={{ uri: editCoverPhotoUrl.trim() }}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="cover"
                      />
                    ) : (
                      <View
                        style={{
                          flex: 1,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                      >
                        <AppIcon
                          name="image"
                          size={32}
                          color={theme.colors.textTertiary}
                        />
                        <Typography
                          variant="caption"
                          style={{
                            color: theme.colors.textTertiary,
                            marginTop: 4,
                          }}
                        >
                          No storefront cover photo selected
                        </Typography>
                      </View>
                    )}
                    {isUploadingEditCover && (
                      <View
                        style={[
                          StyleSheet.absoluteFill,
                          {
                            backgroundColor: 'rgba(0,0,0,0.6)',
                            justifyContent: 'center',
                            alignItems: 'center',
                          },
                        ]}
                      >
                        <ActivityIndicator size="small" color="#fff" />
                        <Typography
                          variant="caption"
                          style={{ color: '#fff', marginTop: 4 }}
                        >
                          Processing photo...
                        </Typography>
                      </View>
                    )}
                  </View>

                  {/* Upload Actions */}
                  <View
                    style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}
                  >
                    <TouchableOpacity
                      onPress={() => handlePickEditCover(false)}
                      disabled={isUploadingEditCover}
                      activeOpacity={0.8}
                      style={{
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: theme.colors.primary,
                        paddingVertical: 10,
                        borderRadius: 10,
                        gap: 6,
                      }}
                    >
                      <AppIcon name="image" size={14} color="#fff" />
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={{ color: '#fff' }}
                      >
                        Pick from Gallery
                      </Typography>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handlePickEditCover(true)}
                      disabled={isUploadingEditCover}
                      activeOpacity={0.8}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: theme.isDark
                          ? 'rgba(255,255,255,0.08)'
                          : '#F1F5F9',
                        borderColor: theme.colors.borderLight,
                        borderWidth: 1,
                        paddingHorizontal: 16,
                        paddingVertical: 10,
                        borderRadius: 10,
                        gap: 6,
                      }}
                    >
                      <AppIcon
                        name="camera"
                        size={14}
                        color={theme.colors.textPrimary}
                      />
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={{ color: theme.colors.textPrimary }}
                      >
                        Camera
                      </Typography>
                    </TouchableOpacity>

                    {editCoverPhotoUrl.trim().length > 0 && (
                      <TouchableOpacity
                        onPress={() => setEditCoverPhotoUrl('')}
                        activeOpacity={0.8}
                        style={{
                          justifyContent: 'center',
                          alignItems: 'center',
                          paddingHorizontal: 12,
                          borderRadius: 10,
                          borderWidth: 1,
                          borderColor: '#EF4444',
                          backgroundColor: 'rgba(239,68,68,0.08)',
                        }}
                      >
                        <AppIcon name="x" size={14} color="#EF4444" />
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Photo URL input fallback */}
                  <TextInput
                    style={[
                      styles.modalInput,
                      {
                        color: theme.colors.textPrimary,
                        borderColor: theme.colors.borderLight,
                        backgroundColor: theme.isDark
                          ? 'rgba(255,255,255,0.06)'
                          : 'rgba(0,0,0,0.04)',
                        fontSize: 12,
                        height: 40,
                      },
                    ]}
                    placeholder="Or paste photo link (https://...)"
                    placeholderTextColor={theme.colors.textTertiary}
                    value={
                      editCoverPhotoUrl.startsWith('file://')
                        ? ''
                        : editCoverPhotoUrl
                    }
                    onChangeText={setEditCoverPhotoUrl}
                    autoCapitalize="none"
                  />
                </View>

                {/* Business Name */}
                <View>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={[
                      styles.modalLabel,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    BUSINESS NAME *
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
                    placeholder="e.g. Grand Himalayan Retreat & Spa"
                    placeholderTextColor={theme.colors.textTertiary}
                    value={editBusinessName}
                    onChangeText={setEditBusinessName}
                  />
                </View>

                {/* Category Selection */}
                <View>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={[
                      styles.modalLabel,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    PRIMARY CATEGORY *
                  </Typography>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
                  >
                    {BUSINESS_CATEGORIES.map(cat => {
                      const isSelected = editCategory === cat.key;
                      return (
                        <TouchableOpacity
                          key={cat.key}
                          onPress={() => setEditCategory(cat.key)}
                          activeOpacity={0.7}
                          style={[
                            styles.modalChip,
                            {
                              backgroundColor: isSelected
                                ? theme.colors.primary
                                : theme.isDark
                                  ? 'rgba(255,255,255,0.05)'
                                  : 'rgba(0,0,0,0.03)',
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
                            {cat.label}
                          </Typography>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>

                {/* Subcategory / Specialty Tag */}
                <View>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={[
                      styles.modalLabel,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    SPECIALTY / SUBCATEGORY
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
                    placeholder="e.g. Boutique Riverside Resort, Woodfired Pizza"
                    placeholderTextColor={theme.colors.textTertiary}
                    value={editSubcategory}
                    onChangeText={setEditSubcategory}
                  />
                </View>

                {/* Description */}
                <View>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={[
                      styles.modalLabel,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    DESCRIPTION & OVERVIEW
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
                        height: 90,
                        textAlignVertical: 'top',
                      },
                    ]}
                    placeholder="Highlight your standout amenities, peaceful atmosphere, mountain views, special delicacies, or rental fleet..."
                    placeholderTextColor={theme.colors.textTertiary}
                    value={editDescription}
                    onChangeText={setEditDescription}
                    multiline
                  />
                </View>

                {/* Direct Contact Channels */}
                <View style={{ gap: 10 }}>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{
                      color: theme.colors.primary,
                      fontSize: 12,
                      letterSpacing: 0.5,
                      marginTop: 4,
                    }}
                  >
                    DIRECT CONTACT CHANNELS
                  </Typography>

                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={[
                          styles.modalLabel,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        MOBILE / PHONE NUMBER *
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
                        placeholder="+91 9876543210"
                        placeholderTextColor={theme.colors.textTertiary}
                        value={editPhone}
                        onChangeText={setEditPhone}
                        keyboardType="phone-pad"
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Typography
                        variant="caption"
                        style={[
                          styles.modalLabel,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        WHATSAPP NUMBER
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
                        placeholder="+91 9876543210"
                        placeholderTextColor={theme.colors.textTertiary}
                        value={editWhatsApp}
                        onChangeText={setEditWhatsApp}
                        keyboardType="phone-pad"
                      />
                    </View>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={[
                          styles.modalLabel,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        EMAIL ADDRESS *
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
                        placeholder="contact@business.com"
                        placeholderTextColor={theme.colors.textTertiary}
                        value={editEmail}
                        onChangeText={setEditEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Typography
                        variant="caption"
                        style={[
                          styles.modalLabel,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        WEBSITE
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
                        placeholder="https://mybusiness.com"
                        placeholderTextColor={theme.colors.textTertiary}
                        value={editWebsite}
                        onChangeText={setEditWebsite}
                        keyboardType="url"
                        autoCapitalize="none"
                      />
                    </View>
                  </View>
                </View>

                {/* Location & Address */}
                <View style={{ gap: 10 }}>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{
                      color: theme.colors.primary,
                      fontSize: 12,
                      letterSpacing: 0.5,
                      marginTop: 6,
                    }}
                  >
                    LOCATION & ADDRESS
                  </Typography>

                  <View>
                    <Typography
                      variant="caption"
                      style={[
                        styles.modalLabel,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      STREET / LOCALITY ADDRESS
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
                      placeholder="e.g. Near Hadimba Temple Road, Village Dhungri"
                      placeholderTextColor={theme.colors.textTertiary}
                      value={editAddress}
                      onChangeText={setEditAddress}
                    />
                  </View>

                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Typography
                        variant="caption"
                        style={[
                          styles.modalLabel,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        CITY *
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
                        placeholder="e.g. Manali"
                        placeholderTextColor={theme.colors.textTertiary}
                        value={editCity}
                        onChangeText={setEditCity}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Typography
                        variant="caption"
                        style={[
                          styles.modalLabel,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        STATE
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
                        placeholder="e.g. Himachal Pradesh"
                        placeholderTextColor={theme.colors.textTertiary}
                        value={editState}
                        onChangeText={setEditState}
                      />
                    </View>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Typography
                        variant="caption"
                        style={[
                          styles.modalLabel,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        COUNTRY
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
                        placeholder="India"
                        placeholderTextColor={theme.colors.textTertiary}
                        value={editCountry}
                        onChangeText={setEditCountry}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Typography
                        variant="caption"
                        style={[
                          styles.modalLabel,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        POSTAL CODE / PIN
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
                        placeholder="175131"
                        placeholderTextColor={theme.colors.textTertiary}
                        value={editPostalCode}
                        onChangeText={setEditPostalCode}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                </View>

                {/* Google Maps & GPS Coords */}
                <View style={{ gap: 10 }}>
                  <View style={[styles.rowBetween, { marginTop: 6 }]}>
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{
                        color: theme.colors.primary,
                        fontSize: 12,
                        letterSpacing: 0.5,
                      }}
                    >
                      MAPS & GPS PINPOINT
                    </Typography>
                    {editGoogleMapsUrl.trim().length > 0 && (
                      <TouchableOpacity
                        onPress={handleAutoExtractCoords}
                        activeOpacity={0.7}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          backgroundColor: theme.colors.primary + '20',
                          paddingHorizontal: 8,
                          paddingVertical: 3,
                          borderRadius: 6,
                          gap: 4,
                        }}
                      >
                        <AppIcon
                          name="map-pin"
                          size={12}
                          color={theme.colors.primary}
                        />
                        <Typography
                          variant="caption"
                          weight="bold"
                          style={{ color: theme.colors.primary, fontSize: 10 }}
                        >
                          Auto Extract GPS
                        </Typography>
                      </TouchableOpacity>
                    )}
                  </View>

                  <View>
                    <Typography
                      variant="caption"
                      style={[
                        styles.modalLabel,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      GOOGLE MAPS SHARE LINK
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
                      placeholder="https://maps.google.com/?q=..."
                      placeholderTextColor={theme.colors.textTertiary}
                      value={editGoogleMapsUrl}
                      onChangeText={setEditGoogleMapsUrl}
                      keyboardType="url"
                      autoCapitalize="none"
                    />
                  </View>

                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Typography
                        variant="caption"
                        style={[
                          styles.modalLabel,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        LATITUDE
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
                        placeholder="e.g. 32.2432"
                        placeholderTextColor={theme.colors.textTertiary}
                        value={editLatitude}
                        onChangeText={setEditLatitude}
                        keyboardType="numeric"
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Typography
                        variant="caption"
                        style={[
                          styles.modalLabel,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        LONGITUDE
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
                        placeholder="e.g. 77.1892"
                        placeholderTextColor={theme.colors.textTertiary}
                        value={editLongitude}
                        onChangeText={setEditLongitude}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                </View>

                {/* Submit Actions */}
                <View
                  style={{
                    flexDirection: 'row',
                    gap: 12,
                    marginTop: 16,
                    marginBottom: 10,
                  }}
                >
                  <Button
                    title="Cancel"
                    variant="secondary"
                    size="md"
                    onPress={() => setIsEditProfileModalOpen(false)}
                    style={{ flex: 1 }}
                  />
                  <Button
                    title={isSavingProfile ? 'Saving...' : 'Save Changes'}
                    variant="primary"
                    size="md"
                    onPress={handleSaveProfile}
                    loading={isSavingProfile}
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

function getStyles(theme: ReturnType<typeof useTheme>) {
  return StyleSheet.create({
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
    tabsWrapper: {
      marginBottom: theme.spacing[3],
    },
    tabsScrollContent: {
      paddingHorizontal: theme.spacing[4],
      gap: theme.spacing[2],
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
    vendorReplyBox: {
      padding: 10,
      borderRadius: 10,
      marginTop: 8,
    },
  });
}
