import { useState } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { usersApi } from '../../../../../services/api/users.api';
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
} from '../../../../../hooks/useLocal';
import type {
  Business,
  BusinessOffer,
  BusinessReview,
  BusinessService,
} from '../../../../../types/local.types';
import { VendorManageTabKey } from '../components/BusinessManageTabs';

export function useVendorBusinessController(id?: string) {
  const [activeTab, setActiveTab] = useState<VendorManageTabKey>('OVERVIEW');
  const [refreshing, setRefreshing] = useState(false);

  // ── Queries ──
  const {
    data: business,
    isLoading: isLoadingBusiness,
    refetch: refetchBusiness,
  } = useVendorBusinessDetail(id);
  const { data: overview, refetch: refetchOverview } = useVendorOverview(id);
  const { data: completeness, refetch: refetchCompleteness } =
    useVendorCompleteness(id);
  const { data: rawBookingRequests = [], refetch: refetchBookings } =
    useVendorBookingRequests(id);
  const { data: rawReservations = [], refetch: refetchReservations } =
    useVendorReservations(id);
  const { data: rawLeads = [], refetch: refetchLeads } = useVendorLeads(id);
  const { data: rawServices = [], refetch: refetchServices } =
    useVendorServices(id);
  const { data: rawMedia = [], refetch: refetchMedia } = useVendorMedia(id);
  const { data: rawOffers = [], refetch: refetchOffers } = useVendorOffers(id);
  const { data: rawReviews = [], refetch: refetchReviews } =
    useVendorReviews(id);

  // ── Defensive Normalization ──
  const services: BusinessService[] = Array.isArray(rawServices)
    ? (rawServices as BusinessService[])
    : Array.isArray((rawServices as any)?.services)
      ? (rawServices as any).services
      : Array.isArray((rawServices as any)?.data)
        ? (rawServices as any).data
        : [];

  const offers: BusinessOffer[] = Array.isArray(rawOffers)
    ? (rawOffers as BusinessOffer[])
    : Array.isArray((rawOffers as any)?.offers)
      ? (rawOffers as any).offers
      : Array.isArray((rawOffers as any)?.data)
        ? (rawOffers as any).data
        : [];

  const media = Array.isArray(rawMedia)
    ? rawMedia
    : Array.isArray((rawMedia as any)?.media)
      ? (rawMedia as any).media
      : Array.isArray((rawMedia as any)?.data)
        ? (rawMedia as any).data
        : [];

  const reviews: BusinessReview[] = Array.isArray(rawReviews)
    ? (rawReviews as BusinessReview[])
    : Array.isArray((rawReviews as any)?.reviews)
      ? (rawReviews as any).reviews
      : Array.isArray((rawReviews as any)?.data)
        ? (rawReviews as any).data
        : [];

  const bookingRequests: any[] = Array.isArray(rawBookingRequests)
    ? rawBookingRequests
    : Array.isArray((rawBookingRequests as any)?.requests)
      ? (rawBookingRequests as any).requests
      : Array.isArray((rawBookingRequests as any)?.bookings)
        ? (rawBookingRequests as any).bookings
        : Array.isArray((rawBookingRequests as any)?.data)
          ? (rawBookingRequests as any).data
          : [];

  const reservations: any[] = Array.isArray(rawReservations)
    ? rawReservations
    : Array.isArray((rawReservations as any)?.reservations)
      ? (rawReservations as any).reservations
      : Array.isArray((rawReservations as any)?.data)
        ? (rawReservations as any).data
        : [];

  const leads: any[] = Array.isArray(rawLeads)
    ? rawLeads
    : Array.isArray((rawLeads as any)?.leads)
      ? (rawLeads as any).leads
      : Array.isArray((rawLeads as any)?.data)
        ? (rawLeads as any).data
        : [];

  // ── Mutations ──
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

  // ── Telemetry Counts ──
  const counts = {
    services: services.length,
    offers: offers.length,
    photos: media.length,
    reviews: reviews.length,
    bookings: bookingRequests.filter(b => {
      const s = String(b?.status || '').toUpperCase();
      return s === 'REQUESTED' || s === 'PENDING';
    }).length,
    reservations: reservations.filter(r => {
      const s = String(r?.status || '').toUpperCase();
      return s === 'CONFIRMED' || s === 'ACTIVE';
    }).length,
    leads: leads.length,
  };

  // ── Pull-to-Refresh ──
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refetchBusiness(),
        refetchOverview(),
        refetchCompleteness(),
        refetchBookings(),
        refetchReservations(),
        refetchLeads(),
        refetchServices(),
        refetchMedia(),
        refetchOffers(),
        refetchReviews(),
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  // ── Edit Profile State & Handlers ──
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const handleSaveProfile = async (data: Partial<Business>) => {
    if (!id) return;
    try {
      setIsSavingProfile(true);
      await updateBusinessMutation.mutateAsync({ id, data });
      setIsEditProfileModalOpen(false);
      refetchBusiness();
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

  // ── Quick Cover Upload ──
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

  // ── Services State & Handlers ──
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

  const handleOpenEditServiceModal = (svc: BusinessService) => {
    setEditingServiceId(svc.id);
    setEditServiceName(svc.serviceName || (svc as any).name || '');
    setEditServiceType(svc.serviceType || 'room');
    const existingPrice =
      (svc.basePriceMinor ?? (svc as any).priceMinor ?? 0) / 100;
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

  // ── Offers State & Handlers ──
  const [isAddOfferModalOpen, setIsAddOfferModalOpen] = useState(false);
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDiscountType, setOfferDiscountType] = useState<
    'PERCENTAGE' | 'FIXED' | 'SPECIAL'
  >('PERCENTAGE');
  const [offerDiscountValue, setOfferDiscountValue] = useState('');
  const [offerTerms, setOfferTerms] = useState('');
  const [offerValidityDays, setOfferValidityDays] = useState<number | null>(30);
  const [isSubmittingOffer, setIsSubmittingOffer] = useState(false);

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
          redemptionInstructions: offerTerms.trim() || undefined,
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

  const handleToggleOfferStatus = async (
    offerId: string,
    currentStatus: string,
  ) => {
    if (!id) return;
    const nextStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await updateOfferStatusMutation.mutateAsync({
        offerId,
        status: nextStatus,
        businessId: id,
      });
      refetchOffers();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update offer status.');
    }
  };

  const handleDeleteOffer = (offerId: string) => {
    Alert.alert(
      'Delete Offer',
      'Are you sure you want to remove this offer deal?',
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

  // ── Media & Photos State & Handlers ──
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

  // ── Reviews State & Handlers ──
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<BusinessReview | null>(
    null,
  );
  const [replyText, setReplyText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  const handleOpenReplyModal = (review: BusinessReview) => {
    setSelectedReview(review);
    const existing =
      typeof review.vendorReply === 'string'
        ? review.vendorReply
        : review.vendorReply?.replyText || '';
    setReplyText(existing);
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

  // ── Bookings & Reservations Actions ──
  const handleBookingAction = async (
    requestId: string,
    status: 'ACCEPTED' | 'DECLINED' | 'REJECTED',
    rejectionReason?: string,
  ) => {
    try {
      await updateBookingMutation.mutateAsync({
        requestId,
        status,
        rejectionReason,
      });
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

  // ── Verification Request ──
  const handleRequestVerification = async () => {
    if (!id) return;
    try {
      await requestVerificationMutation.mutateAsync({ businessId: id });
      refetchBusiness();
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

  return {
    business,
    isLoadingBusiness,
    activeTab,
    setActiveTab,
    refreshing,
    handleRefresh,
    overview,
    completeness,
    services,
    offers,
    media,
    reviews,
    bookingRequests,
    reservations,
    leads,
    counts,
    // Mutations pending states
    isRequestingVerification: requestVerificationMutation.isPending,
    isUpdatingBooking: updateBookingMutation.isPending,
    isCompletingReservation: completeReservationMutation.isPending,
    // Edit Profile
    isEditProfileModalOpen,
    setIsEditProfileModalOpen,
    isSavingProfile,
    handleSaveProfile,
    // Quick Cover
    isUploadingQuickCover,
    handleQuickChangeCover,
    // Services
    isAddServiceModalOpen,
    setIsAddServiceModalOpen,
    serviceName,
    setServiceName,
    serviceType,
    setServiceType,
    serviceAttributes,
    setServiceAttributes,
    servicePrice,
    setServicePrice,
    serviceUnit,
    setServiceUnit,
    serviceDescription,
    setServiceDescription,
    isSubmittingService,
    handleAddService,
    isEditServiceModalOpen,
    setIsEditServiceModalOpen,
    editingServiceId,
    editServiceName,
    setEditServiceName,
    editServiceType,
    setEditServiceType,
    editServiceAttributes,
    setEditServiceAttributes,
    editServicePrice,
    setEditServicePrice,
    editServiceUnit,
    setEditServiceUnit,
    editServiceDescription,
    setEditServiceDescription,
    isSubmittingEditService,
    handleOpenEditServiceModal,
    handleUpdateService,
    handleDeleteService,
    // Offers
    isAddOfferModalOpen,
    setIsAddOfferModalOpen,
    offerTitle,
    setOfferTitle,
    offerDiscountType,
    setOfferDiscountType,
    offerDiscountValue,
    setOfferDiscountValue,
    offerTerms,
    setOfferTerms,
    offerValidityDays,
    setOfferValidityDays,
    isSubmittingOffer,
    handleCreateOffer,
    handleToggleOfferStatus,
    handleDeleteOffer,
    // Media
    isAddMediaModalOpen,
    setIsAddMediaModalOpen,
    mediaUrl,
    setMediaUrl,
    mediaType,
    setMediaType,
    isUploadingMediaFile,
    isSubmittingMedia,
    handlePickMediaFile,
    handleAddMedia,
    handleDeleteMedia,
    handleSetCover,
    // Reviews
    isReplyModalOpen,
    setIsReplyModalOpen,
    selectedReview,
    replyText,
    setReplyText,
    isSubmittingReply,
    handleOpenReplyModal,
    handleSubmitReply,
    // Direct Actions
    handleBookingAction,
    handleCompleteReservation,
    handleRequestVerification,
  };
}
