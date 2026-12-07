import apiClient, { ApiError } from '../client';
import {
  buildVendorStatusUpdatePayload,
  VendorStatusActionInput,
} from '../../../utils/bookingHelpers';
import {
  Business,
  BusinessMedia,
  BusinessOffer,
  BusinessService,
  BookingRequest,
  Reservation,
  BusinessReview,
  BusinessLead,
  Campaign,
  LocalPaginationMeta,
  VendorDashboardData,
  VendorDashboardSummary,
  VendorProfile,
  BusinessConversation,
  BusinessMessage,
  VendorPayoutsResponse,
  ServiceAvailabilityOverride,
  ServiceTimeSlot,
  VendorOrganizationPortfolio,
  VendorWalletSummary,
  VendorWalletLedgerEntry,
  VendorGstStatement,
} from '../../../types/local.types';

function mapVendorOwnershipForbidden(err: unknown): never {
  if (err instanceof ApiError && err.statusCode === 403) {
    throw new ApiError(
      'You do not have permission to access this business resource with your current merchant account.',
      403,
      'FORBIDDEN_VENDOR_RESOURCE',
      err.details,
    );
  }
  throw err;
}

export const localVendorApi = {
  getDashboard: () =>
    apiClient.get<{ success: boolean; data: VendorDashboardData }>(
      '/vendor/dashboard',
    ),

  getDashboardSummary: () =>
    apiClient.get<{ success: boolean; data: VendorDashboardSummary }>(
      '/vendor/dashboard/summary',
    ),

  getSession: () =>
    apiClient.get<{
      success: boolean;
      data: {
        hasVendorAccount: boolean;
        vendor: VendorProfile | null;
        token: string | null;
      };
    }>('/vendor/session'),

  activateBusinessMode: (phone?: string) =>
    apiClient.post<{
      success: boolean;
      data: { vendor: VendorProfile; token: string; isNew: boolean };
    }>('/vendor/session', { phone }),

  getProfile: () =>
    apiClient.get<{ success: boolean; data: VendorProfile }>('/vendor/me'),

  updateProfile: (data: Partial<VendorProfile>) =>
    apiClient.patch<{ success: boolean; data: VendorProfile }>(
      '/vendor/me',
      data,
    ),

  getBusinesses: () =>
    apiClient.get<{ success: boolean; data: Business[] }>('/vendor/businesses'),

  getBusinessesSummary: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    verified?: boolean;
    fields?: string;
  }) =>
    apiClient.get<{
      success: boolean;
      data: Business[];
      pagination?: LocalPaginationMeta;
    }>('/vendor/businesses', {
      params: {
        view: 'summary',
        page: params?.page ?? 1,
        limit: Math.min(50, Math.max(1, params?.limit ?? 20)),
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.status && params.status !== 'ALL'
          ? { status: params.status }
          : {}),
        ...(params?.verified !== undefined
          ? { verified: String(params.verified) }
          : {}),
        ...(params?.fields ? { fields: params.fields } : {}),
      },
    }),

  createBusiness: (data: Partial<Business>) =>
    apiClient.post<{ success: boolean; data: Business }>(
      '/vendor/businesses',
      data,
    ),

  getBusinessById: (id: string, options?: { view?: 'summary' | 'full' }) =>
    apiClient.get<{ success: boolean; data: Business }>(
      `/vendor/businesses/${id}`,
      options?.view ? { params: { view: options.view } } : undefined,
    ),

  updateBusiness: (id: string, data: Partial<Business>) =>
    apiClient.patch<{ success: boolean; data: Business }>(
      `/vendor/businesses/${id}`,
      data,
    ),

  getOverview: (id: string) =>
    apiClient.get<{ success: boolean; data: any }>(
      `/vendor/businesses/${id}/overview`,
    ),

  getCompleteness: (id: string) =>
    apiClient.get<{
      success: boolean;
      data: { score: number; missingFields: string[] };
    }>(`/vendor/businesses/${id}/completeness`),

  requestVerification: (
    businessId: string,
    documents: {
      documentType: string;
      documentUrl: string;
      issuedAt?: string;
      expiresAt?: string;
      metadataJson?: Record<string, unknown>;
    }[] = [],
  ) =>
    apiClient.post<{ success: boolean; data: any }>(
      `/vendor/businesses/${businessId}/verification`,
      { documents },
    ),

  getVerification: async (businessId: string) => {
    try {
      return await apiClient.get<{ success: boolean; data: any }>(
        `/vendor/businesses/${businessId}/verification`,
      );
    } catch (err) {
      return mapVendorOwnershipForbidden(err);
    }
  },

  getMedia: (businessId: string) =>
    apiClient.get<{ success: boolean; data: BusinessMedia[] }>(
      `/vendor/businesses/${businessId}/media`,
    ),

  uploadMedia: (businessId: string, data: Partial<BusinessMedia>) =>
    apiClient.post<{ success: boolean; data: BusinessMedia }>(
      `/vendor/businesses/${businessId}/media`,
      data,
    ),

  deleteMedia: (mediaId: string) =>
    apiClient.delete<{ success: boolean }>(`/vendor/media/${mediaId}`),

  reorderMedia: (
    businessId: string,
    updates: { id: string; sortOrder: number }[],
  ) =>
    apiClient.patch<{ success: boolean }>(
      `/vendor/businesses/${businessId}/media/reorder`,
      {
        updates,
      },
    ),

  setCoverMedia: (businessId: string, mediaId: string) =>
    apiClient.patch<{ success: boolean }>(
      `/vendor/businesses/${businessId}/media/cover`,
      {
        mediaId,
      },
    ),

  getOffers: (businessId: string) =>
    apiClient.get<{ success: boolean; data: BusinessOffer[] }>(
      `/vendor/businesses/${businessId}/offers`,
    ),

  createOffer: (businessId: string, data: Partial<BusinessOffer>) =>
    apiClient.post<{ success: boolean; data: BusinessOffer }>(
      `/vendor/businesses/${businessId}/offers`,
      data,
    ),

  updateOfferStatus: (
    offerId: string,
    status: 'active' | 'inactive' | 'expired',
  ) =>
    apiClient.patch<{ success: boolean; data: BusinessOffer }>(
      `/vendor/offers/${offerId}/status`,
      { status },
    ),

  deleteOffer: (offerId: string) =>
    apiClient.delete<{ success: boolean }>(`/vendor/offers/${offerId}`),

  getServices: (businessId: string) =>
    apiClient.get<{ success: boolean; data: BusinessService[] }>(
      `/vendor/businesses/${businessId}/services`,
    ),

  createService: (businessId: string, data: Partial<BusinessService>) =>
    apiClient.post<{ success: boolean; data: BusinessService }>(
      `/vendor/businesses/${businessId}/services`,
      data,
    ),

  updateService: (serviceId: string, data: Partial<BusinessService>) =>
    apiClient.patch<{ success: boolean; data: BusinessService }>(
      `/vendor/services/${serviceId}`,
      data,
    ),

  deleteService: (serviceId: string) =>
    apiClient.delete<{ success: boolean }>(`/vendor/services/${serviceId}`),

  duplicateService: (serviceId: string) =>
    apiClient.post<{ success: boolean; data: BusinessService }>(
      `/vendor/services/${serviceId}/duplicate`,
    ),

  getLeads: (businessId: string) =>
    apiClient.get<{ success: boolean; data: BusinessLead[] }>(
      `/vendor/businesses/${businessId}/leads`,
    ),

  updateLeadStatus: (leadId: string, status: string) =>
    apiClient.patch<{ success: boolean }>(`/vendor/leads/${leadId}/status`, {
      status,
    }),

  getAllBookingRequests: (params?: {
    statusGroup?: 'new' | 'accepted' | 'upcoming' | 'past' | 'all';
    status?: string;
    page?: number;
    limit?: number;
  }) =>
    apiClient.get<{
      success: boolean;
      data: BookingRequest[];
      requests?: BookingRequest[];
      pagination?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    }>('/vendor/booking-requests', { params }),

  getBookingRequests: (
    businessId: string,
    params?: { status?: string; page?: number; limit?: number },
  ) =>
    apiClient.get<{
      success: boolean;
      data: BookingRequest[];
      pagination?: any;
    }>(
      `/vendor/businesses/${businessId}/booking-requests`,
      params ? { params } : undefined,
    ),

  getBookingRequestDetail: (requestId: string) =>
    apiClient.get<{ success: boolean; data: BookingRequest }>(
      `/vendor/booking-requests/${requestId}`,
    ),

  updateBookingRequestStatus: (
    requestId: string,
    status: VendorStatusActionInput,
    reason?: string,
  ) => {
    const payload = buildVendorStatusUpdatePayload(status, reason);
    if (payload.action === 'complete') {
      return apiClient
        .patch<{ success: boolean; data: any }>(
          `/vendor/reservations/${requestId}/complete`,
        )
        .catch(() =>
          apiClient.patch<{ success: boolean; data: any }>(
            `/vendor/booking-requests/${requestId}`,
            {
              action: 'complete',
              status: 'COMPLETED',
            },
          ),
        );
    }

    return apiClient.patch<{ success: boolean; data: BookingRequest }>(
      `/vendor/booking-requests/${requestId}`,
      payload,
    );
  },

  getReservations: (businessId: string) =>
    apiClient.get<{ success: boolean; data: Reservation[] }>(
      `/vendor/businesses/${businessId}/reservations`,
    ),

  completeReservation: (reservationId: string) =>
    apiClient.patch<{ success: boolean; data: Reservation }>(
      `/vendor/reservations/${reservationId}/complete`,
    ),

  getReviews: (businessId: string) =>
    apiClient.get<{ success: boolean; data: BusinessReview[] }>(
      `/vendor/businesses/${businessId}/reviews`,
    ),

  replyToReview: (reviewId: string, reply: string) =>
    apiClient.post<{ success: boolean; data: BusinessReview }>(
      `/vendor/reviews/${reviewId}/reply`,
      { reply, replyText: reply },
    ),

  getCampaigns: (businessId: string) =>
    apiClient.get<{ success: boolean; data: Campaign[] }>(
      `/vendor/businesses/${businessId}/campaigns`,
    ),

  createCampaign: (businessId: string, data: Partial<Campaign>) =>
    apiClient.post<{ success: boolean; data: Campaign }>(
      `/vendor/businesses/${businessId}/campaigns`,
      data,
    ),

  updateCampaignStatus: (campaignId: string, status: string) =>
    apiClient.patch<{ success: boolean; data: Campaign }>(
      `/vendor/campaigns/${campaignId}/status`,
      { status },
    ),

  getAnalytics: (businessId: string, timeframe?: string) =>
    apiClient.get<{ success: boolean; data: any }>(
      `/vendor/businesses/${businessId}/analytics`,
      { params: { timeframe } },
    ),

  getInboxConversations: (businessId?: string) =>
    apiClient.get<{ success: boolean; data: BusinessConversation[] }>(
      '/vendor/inbox/conversations',
      businessId ? { params: { businessId } } : undefined,
    ),

  getConversationMessages: (conversationId: string) =>
    apiClient.get<{
      success: boolean;
      data: { conversation: BusinessConversation; messages: BusinessMessage[] };
    }>(`/vendor/inbox/conversations/${conversationId}/messages`),

  sendConversationMessage: (
    conversationId: string,
    body: string,
    bookingRequestId?: string,
  ) =>
    apiClient.post<{
      success: boolean;
      data: { conversation: BusinessConversation; message: BusinessMessage };
    }>(`/vendor/inbox/conversations/${conversationId}/messages`, {
      body,
      ...(bookingRequestId ? { bookingRequestId } : {}),
    }),

  markConversationRead: (conversationId: string) =>
    apiClient.patch<{ success: boolean }>(
      `/vendor/inbox/conversations/${conversationId}/read`,
    ),

  getPayoutSettings: () =>
    apiClient.get<{ success: boolean; data: VendorPayoutsResponse }>(
      '/vendor/payouts',
    ),

  updatePayoutSettings: (data: {
    accountHolderName: string;
    upiId?: string;
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    payoutSchedule?: 'daily' | 'weekly' | 'monthly';
    razorpayLinkedAccountId?: string;
    stripeConnectedAccountId?: string;
    iban?: string;
    swiftCode?: string;
    bankCountry?: string;
    payoutCurrency?: string;
  }) =>
    apiClient.put<{ success: boolean; data: VendorPayoutsResponse }>(
      '/vendor/payouts',
      data,
    ),

  getOrganization: () =>
    apiClient.get<{ success: boolean; data: VendorOrganizationPortfolio }>(
      '/vendor/organization',
    ),

  updateOrganization: (data: Partial<VendorOrganizationPortfolio>) =>
    apiClient.patch<{ success: boolean; data: VendorOrganizationPortfolio }>(
      '/vendor/organization',
      data,
    ),

  getTimeSlots: async (
    serviceId: string,
    params?: { from?: string; to?: string },
  ) => {
    try {
      return await apiClient.get<{ success: boolean; data: ServiceTimeSlot[] }>(
        `/vendor/services/${serviceId}/time-slots`,
        params ? { params } : undefined,
      );
    } catch (err) {
      return mapVendorOwnershipForbidden(err);
    }
  },

  upsertTimeSlots: (
    serviceId: string,
    slots: Array<{
      slotDate: string;
      startTime: string;
      endTime?: string;
      totalSeats: number;
      isBlocked?: boolean;
    }>,
  ) =>
    apiClient.post<{ success: boolean; data: ServiceTimeSlot[] }>(
      `/vendor/services/${serviceId}/time-slots`,
      { slots },
    ),

  getWallet: () =>
    apiClient.get<{ success: boolean; data: VendorWalletSummary }>(
      '/vendor/wallet',
    ),

  getLedger: (page = 1, limit = 25) =>
    apiClient.get<{
      success: boolean;
      data: {
        items: VendorWalletLedgerEntry[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      };
    }>('/vendor/ledger', { params: { page, limit } }),

  createPayoutBatch: (amountMinor?: string | number) =>
    apiClient.post<{ success: boolean; data: any }>(
      '/vendor/payouts/batch',
      amountMinor !== undefined ? { amountMinor: String(amountMinor) } : {},
    ),

  getGstStatements: (params?: { from?: string; to?: string }) =>
    apiClient.get<{ success: boolean; data: VendorGstStatement }>(
      '/vendor/gst-statements',
      params ? { params } : undefined,
    ),

  getAvailabilityOverrides: (
    businessId: string,
    params?: { serviceId?: string; from?: string; to?: string },
  ) =>
    apiClient.get<{ success: boolean; data: ServiceAvailabilityOverride[] }>(
      `/vendor/businesses/${businessId}/availability-overrides`,
      params ? { params } : undefined,
    ),

  upsertAvailabilityOverride: (
    businessId: string,
    data: {
      serviceId?: string | null;
      startDate: string;
      endDate?: string;
      inclusiveEnd?: boolean;
      isBlocked?: boolean;
      priceOverrideMinor?: number | null;
      unitsAvailableOverride?: number | null;
      note?: string | null;
    },
  ) =>
    apiClient.post<{ success: boolean; data: ServiceAvailabilityOverride }>(
      `/vendor/businesses/${businessId}/availability-overrides`,
      data,
    ),

  deleteAvailabilityOverride: (overrideId: string) =>
    apiClient.delete<{ success: boolean }>(
      `/vendor/availability-overrides/${overrideId}`,
    ),
};
