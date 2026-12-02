import apiClient from '../client';
import {
  Business,
  BusinessMedia,
  VendorProfile,
  Campaign,
  AuditLog,
  DemandInsight,
  BookingRequest,
  Reservation,
} from '../../../types/local.types';

export const localAdminApi = {
  getBusinesses: (page = 1) =>
    apiClient.get<{ success: boolean; data: Business[]; pagination?: any }>(
      '/admin/businesses',
      {
        params: { page },
      },
    ),

  getBusinessById: (id: string) =>
    apiClient.get<{ success: boolean; data: Business }>(
      `/admin/businesses/${id}`,
    ),

  verifyBusiness: (
    id: string,
    verificationStatus: 'VERIFIED' | 'REJECTED' | 'REVOKED',
    rejectionReason?: string,
  ) =>
    apiClient.patch<{ success: boolean; data: Business }>(
      `/admin/businesses/${id}/verify`,
      {
        verificationStatus,
        status: verificationStatus === 'VERIFIED' ? 'approved' : 'rejected',
        action: verificationStatus === 'VERIFIED' ? 'approve' : 'reject',
        rejectionReason:
          rejectionReason ||
          (verificationStatus === 'REJECTED' || verificationStatus === 'REVOKED'
            ? 'Listing details do not meet marketplace verification requirements.'
            : undefined),
      },
    ),

  getMediaQueue: () =>
    apiClient.get<{ success: boolean; data: BusinessMedia[] }>('/admin/media'),

  reviewMedia: (
    id: string,
    moderationStatus: 'APPROVED' | 'REJECTED' | 'HIDDEN',
    reason?: string,
  ) => {
    const action =
      moderationStatus === 'APPROVED'
        ? 'approve'
        : moderationStatus === 'HIDDEN'
          ? 'hide'
          : 'reject';
    return apiClient.post<{ success: boolean }>(`/admin/media/${id}/review`, {
      action,
      moderationStatus,
      status: moderationStatus,
      reason:
        reason ||
        (action !== 'approve'
          ? 'Media violates content guidelines.'
          : undefined),
    });
  },

  getReviewReports: () =>
    apiClient.get<{ success: boolean; data: any[] }>('/admin/reviews/reports'),

  dismissReviewReport: (reportId: string) =>
    apiClient.patch<{ success: boolean }>(
      `/admin/reviews/reports/${reportId}/dismiss`,
    ),

  deleteReview: (reviewId: string) =>
    apiClient.delete<{ success: boolean }>(`/admin/reviews/${reviewId}`),

  getVendors: (page = 1) =>
    apiClient.get<{
      success: boolean;
      data: VendorProfile[];
      pagination?: any;
    }>('/admin/vendors', {
      params: { page },
    }),

  suspendVendor: (id: string) =>
    apiClient.patch<{ success: boolean }>(`/admin/vendors/${id}/suspend`, {
      action: 'suspend',
    }),

  getBookingQueue: () =>
    apiClient.get<{ success: boolean; data: BookingRequest[] }>(
      '/admin/booking-requests',
    ),

  getReservations: () =>
    apiClient.get<{ success: boolean; data: Reservation[] }>(
      '/admin/reservations',
    ),

  getCampaigns: () =>
    apiClient.get<{ success: boolean; data: Campaign[] }>('/admin/campaigns'),

  reviewCampaign: (
    id: string,
    status: 'active' | 'rejected',
    reason?: string,
  ) => {
    const action = status === 'active' ? 'approve' : 'reject';
    return apiClient.post<{ success: boolean }>(
      `/admin/campaigns/${id}/review`,
      {
        action,
        status,
        reason:
          reason ||
          (action !== 'approve'
            ? 'Campaign violates advertising guidelines.'
            : undefined),
      },
    );
  },

  getAuditLogs: (page = 1) =>
    apiClient.get<{ success: boolean; data: AuditLog[]; pagination?: any }>(
      '/admin/local/audit-logs',
      {
        params: { page },
      },
    ),

  getDemandInsights: () =>
    apiClient.get<{ success: boolean; data: DemandInsight[] }>(
      '/admin/demand-insights',
    ),
};
