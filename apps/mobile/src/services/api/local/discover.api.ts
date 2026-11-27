import apiClient from '../client';
import {
  Business,
  BusinessService,
  BusinessOffer,
  BusinessReview,
  ReviewSummary,
  BookingRequest,
  Reservation,
  BusinessConversation,
  BusinessMessage,
} from '../../../types/local.types';

export const localDiscoverApi = {
  getNearbyBusinesses: (
    lat: number,
    lng: number,
    radius?: number,
    category?: string,
  ) =>
    apiClient.get<{ success: boolean; data: Business[] }>(
      '/discover/businesses/nearby',
      {
        params: {
          lat: String(lat),
          lng: String(lng),
          radiusKm: String(radius || 15),
          category: category || undefined,
        },
      },
    ),

  getDestinationBusinesses: (
    city: string,
    country: string,
    category?: string,
  ) =>
    apiClient.get<{ success: boolean; data: Business[] }>(
      '/discover/businesses/destination',
      {
        params: { city, country, category },
      },
    ),

  compareBusinesses: (ids: string) =>
    apiClient.get<{ success: boolean; data: Business[] }>(
      '/discover/businesses/compare',
      {
        params: { ids },
      },
    ),

  getBusinessDetail: (id: string) =>
    apiClient.get<{ success: boolean; data: Business }>(
      `/discover/businesses/${id}`,
    ),

  getBusinessServices: (id: string) =>
    apiClient.get<{ success: boolean; data: BusinessService[] }>(
      `/discover/businesses/${id}/services`,
    ),

  getBusinessOffers: (id: string) =>
    apiClient.get<{ success: boolean; data: BusinessOffer[] }>(
      `/discover/businesses/${id}/offers`,
    ),

  getBusinessReviews: (id: string) =>
    apiClient.get<{ success: boolean; data: BusinessReview[] }>(
      `/discover/businesses/${id}/reviews`,
    ),

  getReviewsSummary: (id: string) =>
    apiClient.get<{ success: boolean; data: ReviewSummary }>(
      `/discover/businesses/${id}/reviews/summary`,
    ),

  recordInteraction: (
    id: string,
    type: 'call' | 'whatsapp' | 'directions' | 'view' | 'enquiry',
  ) =>
    apiClient.post<{ success: boolean }>(
      `/discover/businesses/${id}/interactions`,
      { type, interactionType: type },
    ),

  reportBusiness: (id: string, reason: string, details?: string) =>
    apiClient.post<{ success: boolean }>(`/discover/businesses/${id}/report`, {
      reason,
      details,
    }),

  checkAvailability: (
    businessId: string,
    params: {
      serviceId?: string;
      checkIn: string;
      checkOut?: string;
      unitsNeeded?: number;
    },
  ) =>
    apiClient.get<{
      success: boolean;
      data: {
        businessId: string;
        serviceId: string;
        serviceName?: string;
        available: boolean;
        availableUnits: number;
        totalInventory: number;
        bookedUnits: number;
        startAt: string;
        endAt: string;
      };
    }>(`/discover/businesses/${businessId}/availability`, { params }),

  createBookingRequest: (
    businessId: string,
    payload: {
      serviceId?: string;
      bookingDate: string;
      checkInDate?: string;
      checkOutDate?: string;
      guestCount?: number;
      unitsCount?: number;
      tripId?: string;
      notes?: string;
      idempotencyKey?: string;
    },
  ) => {
    const cleanBody: Record<string, any> = {
      bookingDate: payload.bookingDate,
      guestCount: Number(payload.guestCount) || 1,
      unitsCount: Number(payload.unitsCount) || 1,
    };
    if (payload.serviceId) cleanBody.serviceId = payload.serviceId;
    if (payload.checkInDate) cleanBody.checkInDate = payload.checkInDate;
    if (payload.checkOutDate) cleanBody.checkOutDate = payload.checkOutDate;
    if (payload.tripId) cleanBody.tripId = payload.tripId;
    if (payload.notes) cleanBody.notes = payload.notes;
    if (payload.idempotencyKey)
      cleanBody.idempotencyKey = payload.idempotencyKey;

    return apiClient.post<{ success: boolean; data: BookingRequest }>(
      `/discover/businesses/${businessId}/booking-requests`,
      cleanBody,
      payload.idempotencyKey
        ? { headers: { 'Idempotency-Key': payload.idempotencyKey } }
        : undefined,
    );
  },

  cancelBookingRequest: (requestId: string, reason?: string) =>
    apiClient.post<{ success: boolean; data?: BookingRequest }>(
      `/discover/booking-requests/${requestId}/cancel`,
      reason ? { reason } : {},
    ),

  getTravelerBookings: (params?: {
    status?: string;
    page?: number;
    limit?: number;
  }) =>
    apiClient.get<{ success: boolean; data: BookingRequest[] }>(
      '/discover/traveler/bookings',
      params ? { params } : undefined,
    ),

  getTravelerBookingDetail: (id: string) =>
    apiClient.get<{ success: boolean; data: BookingRequest }>(
      `/discover/traveler/bookings/${id}`,
    ),

  getTravelerReservationDetail: (id: string) =>
    apiClient.get<{ success: boolean; data: Reservation }>(
      `/discover/traveler/reservations/${id}`,
    ),

  createReview: (
    businessId: string,
    payload: {
      rating: number;
      comment?: string;
      provenance:
        'VERIFIED_BOOKING' | 'VERIFIED_SERVICE' | 'VERIFIED_STAY' | 'DIRECT';
      reservationId?: string;
    },
  ) =>
    apiClient.post<{ success: boolean; data: BusinessReview }>(
      `/discover/businesses/${businessId}/reviews`,
      payload,
    ),

  reportReview: (reviewId: string, reason: string) =>
    apiClient.post<{ success: boolean }>(
      `/discover/reviews/${reviewId}/report`,
      { reason },
    ),

  recordAdEvent: (campaignId: string, type: 'impression' | 'click') =>
    apiClient.post<{ success: boolean }>('/discover/events', {
      campaignId,
      type,
    }),

  getEligibleCampaigns: (category?: string, city?: string) =>
    apiClient.get<{ success: boolean; data: any[] }>(
      '/discover/campaigns/eligible',
      {
        params: { category, city },
      },
    ),

  getConversations: () =>
    apiClient.get<{ success: boolean; data: BusinessConversation[] }>(
      '/discover/traveler/conversations',
    ),

  startConversation: (
    businessId: string,
    payload?: { message?: string; bookingRequestId?: string },
  ) =>
    apiClient.post<{
      success: boolean;
      data: {
        conversation: BusinessConversation;
        message?: BusinessMessage | null;
      };
    }>(`/discover/businesses/${businessId}/conversations`, payload || {}),

  getConversationMessages: (conversationId: string) =>
    apiClient.get<{
      success: boolean;
      data: { conversation: BusinessConversation; messages: BusinessMessage[] };
    }>(`/discover/traveler/conversations/${conversationId}/messages`),

  sendConversationMessage: (
    conversationId: string,
    body: string,
    bookingRequestId?: string,
  ) =>
    apiClient.post<{
      success: boolean;
      data: { conversation: BusinessConversation; message: BusinessMessage };
    }>(`/discover/traveler/conversations/${conversationId}/messages`, {
      body,
      ...(bookingRequestId ? { bookingRequestId } : {}),
    }),
};
