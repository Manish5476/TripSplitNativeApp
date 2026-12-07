import apiClient from '../client';
import {
  AdminOverview,
  AdminReviewReportRow,
  AuditLog,
  BookingRequest,
  Business,
  BusinessMedia,
  Campaign,
  DemandInsight,
  LocalPaginationMeta,
  Reservation,
  VendorProfile,
} from '../../../types/local.types';

export interface AdminListParams {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  view?: 'summary' | 'full';
  fields?: string;
}

export type AdminBusinessSection =
  'media' | 'services' | 'offers' | 'verifications' | 'campaigns';

export const localAdminApi = {
  getOverview: () =>
    apiClient.get<{ success: boolean; data: AdminOverview }>('/admin/overview'),

  getBusinesses: (
    pageOrParams: number | AdminListParams = 1,
    status?: string,
  ) => {
    const opts: AdminListParams =
      typeof pageOrParams === 'number'
        ? { page: pageOrParams, limit: 20, view: 'summary', status }
        : { page: 1, limit: 20, view: 'summary', ...pageOrParams };
    return apiClient.get<{
      success: boolean;
      data: Business[];
      pagination?: LocalPaginationMeta;
    }>('/admin/businesses', {
      params: {
        page: opts.page,
        limit: Math.min(50, Math.max(1, opts.limit ?? 20)),
        view: opts.view ?? 'summary',
        ...(opts.status && opts.status !== 'ALL'
          ? { status: opts.status }
          : {}),
        ...(opts.search ? { search: opts.search } : {}),
        ...(opts.fields ? { fields: opts.fields } : {}),
      },
    });
  },

  getBusinessById: (id: string, options?: { view?: 'summary' | 'full' }) =>
    apiClient.get<{ success: boolean; data: Business }>(
      `/admin/businesses/${id}`,
      options?.view ? { params: { view: options.view } } : undefined,
    ),

  getBusinessSection: <T = Record<string, unknown>>(
    id: string,
    section: AdminBusinessSection,
    params?: { page?: number; limit?: number },
  ) =>
    apiClient.get<{
      success: boolean;
      data: T[];
      pagination?: LocalPaginationMeta;
    }>(`/admin/businesses/${id}/${section}`, {
      params: {
        page: params?.page ?? 1,
        limit: Math.min(50, Math.max(1, params?.limit ?? 20)),
      },
    }),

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

  getMediaQueue: (params?: {
    page?: number;
    limit?: number;
    status?: string;
    view?: 'summary' | 'full';
  }) =>
    apiClient.get<{
      success: boolean;
      data: BusinessMedia[];
      pagination?: LocalPaginationMeta;
    }>('/admin/media', {
      params: {
        page: params?.page ?? 1,
        limit: Math.min(50, Math.max(1, params?.limit ?? 20)),
        view: params?.view ?? 'summary',
        ...(params?.status ? { status: params.status } : {}),
      },
    }),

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

  getReviewReports: (
    statusOrParams:
      string | { status?: string; page?: number; limit?: number } = 'pending',
  ) => {
    const isObj = typeof statusOrParams === 'object' && statusOrParams !== null;
    const rawStatus = isObj
      ? (statusOrParams.status ?? 'pending')
      : statusOrParams;
    return apiClient.get<{
      success: boolean;
      data: AdminReviewReportRow[];
      pagination?: LocalPaginationMeta;
    }>('/admin/reviews/reports', {
      params: {
        ...(rawStatus === 'ALL'
          ? { status: 'ALL' }
          : rawStatus
            ? { status: rawStatus.toLowerCase() }
            : {}),
        ...(isObj && statusOrParams.page !== undefined
          ? { page: statusOrParams.page }
          : { page: 1 }),
        ...(isObj && statusOrParams.limit !== undefined
          ? { limit: Math.min(50, Math.max(1, statusOrParams.limit)) }
          : { limit: 20 }),
      },
    });
  },

  getReviewById: (reviewId: string) =>
    apiClient.get<{ success: boolean; data: Record<string, unknown> }>(
      `/admin/reviews/${reviewId}`,
    ),

  dismissReviewReport: (reportId: string) =>
    apiClient.patch<{ success: boolean }>(
      `/admin/reviews/reports/${reportId}/dismiss`,
    ),

  deleteReview: (reviewId: string) =>
    apiClient.delete<{ success: boolean }>(`/admin/reviews/${reviewId}`),

  getVendors: (pageOrParams: number | AdminListParams = 1) => {
    const opts: AdminListParams =
      typeof pageOrParams === 'number'
        ? { page: pageOrParams, limit: 20 }
        : { page: 1, limit: 20, ...pageOrParams };
    return apiClient.get<{
      success: boolean;
      data: VendorProfile[];
      pagination?: LocalPaginationMeta;
    }>('/admin/vendors', {
      params: {
        page: opts.page,
        limit: Math.min(50, Math.max(1, opts.limit ?? 20)),
        ...(opts.status && opts.status !== 'ALL'
          ? { status: opts.status }
          : {}),
        ...(opts.search ? { search: opts.search } : {}),
      },
    });
  },

  suspendVendor: (id: string) =>
    apiClient.patch<{ success: boolean }>(`/admin/vendors/${id}/suspend`, {
      action: 'suspend',
    }),

  getBookingQueue: (pageOrParams: number | AdminListParams = 1) => {
    const opts: AdminListParams =
      typeof pageOrParams === 'number'
        ? { page: pageOrParams, limit: 20, view: 'summary' }
        : { page: 1, limit: 20, view: 'summary', ...pageOrParams };
    return apiClient.get<{
      success: boolean;
      data: BookingRequest[];
      pagination?: LocalPaginationMeta;
    }>('/admin/booking-requests', {
      params: {
        page: opts.page,
        limit: Math.min(50, Math.max(1, opts.limit ?? 20)),
        view: opts.view ?? 'summary',
        ...(opts.status && opts.status !== 'ALL'
          ? { status: opts.status }
          : {}),
        ...(opts.search ? { search: opts.search } : {}),
        ...(opts.fields ? { fields: opts.fields } : {}),
      },
    });
  },

  getBookingById: (id: string) =>
    apiClient.get<{ success: boolean; data: BookingRequest }>(
      `/admin/booking-requests/${id}`,
    ),

  getReservations: (pageOrParams: number | AdminListParams = 1) => {
    const opts: AdminListParams =
      typeof pageOrParams === 'number'
        ? { page: pageOrParams, limit: 20, view: 'summary' }
        : { page: 1, limit: 20, view: 'summary', ...pageOrParams };
    return apiClient.get<{
      success: boolean;
      data: Reservation[];
      pagination?: LocalPaginationMeta;
    }>('/admin/reservations', {
      params: {
        page: opts.page,
        limit: Math.min(50, Math.max(1, opts.limit ?? 20)),
        view: opts.view ?? 'summary',
        ...(opts.status && opts.status !== 'ALL'
          ? { status: opts.status }
          : {}),
        ...(opts.search ? { search: opts.search } : {}),
        ...(opts.fields ? { fields: opts.fields } : {}),
      },
    });
  },

  getReservationById: (id: string) =>
    apiClient.get<{ success: boolean; data: Reservation }>(
      `/admin/reservations/${id}`,
    ),

  getCampaigns: (pageOrParams: number | AdminListParams = 1) => {
    const opts: AdminListParams =
      typeof pageOrParams === 'number'
        ? { page: pageOrParams, limit: 20, view: 'summary' }
        : { page: 1, limit: 20, view: 'summary', ...pageOrParams };
    return apiClient.get<{
      success: boolean;
      data: Campaign[];
      pagination?: LocalPaginationMeta;
    }>('/admin/campaigns', {
      params: {
        page: opts.page,
        limit: Math.min(50, Math.max(1, opts.limit ?? 20)),
        view: opts.view ?? 'summary',
        ...(opts.status && opts.status !== 'ALL'
          ? { status: opts.status }
          : {}),
        ...(opts.search ? { search: opts.search } : {}),
      },
    });
  },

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

  getAuditLogs: (
    pageOrParams:
      | number
      | { page?: number; limit?: number; action?: string; search?: string } = 1,
  ) => {
    const opts =
      typeof pageOrParams === 'number'
        ? { page: pageOrParams, limit: 20 }
        : { page: 1, limit: 20, ...pageOrParams };
    return apiClient.get<{
      success: boolean;
      data: AuditLog[];
      pagination?: LocalPaginationMeta;
    }>('/admin/local/audit-logs', {
      params: {
        page: opts.page,
        limit: Math.min(50, Math.max(1, opts.limit ?? 20)),
        ...(opts.action && opts.action !== 'ALL'
          ? { action: opts.action }
          : {}),
        ...(opts.search ? { search: opts.search } : {}),
      },
    });
  },

  getDemandInsights: () =>
    apiClient.get<{ success: boolean; data: DemandInsight[] }>(
      '/admin/demand-insights',
    ),
};
