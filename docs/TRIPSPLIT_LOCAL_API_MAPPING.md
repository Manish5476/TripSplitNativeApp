# TRIPSPLIT / WAKERU LOCAL - EXPO API MAPPING MATRIX

## Architectural Overview

This document specifies the authoritative contract mapping between the canonical Wakeru Local backend endpoints (`/api/v1/*`), the centralized mobile API client services (`src/services/api/local/*.ts`), React Query hooks (`src/hooks/local/*.ts`), and the Expo screens across Traveler, Vendor, and Admin contexts.

All Local API interactions utilize the shared, token-authenticated, network-monitored `apiClient` (`src/services/api/client.ts`), ensuring offline awareness and session validity without corrupting the TripSplit Core financial offline queue.

---

## 1. Discovery / Traveler Endpoints

| Endpoint                                    | Method | Expo API Method                                 | Hook                           | Screen / Component                                  | Auth Required | Request Payload                                            | Response Schema                                 | Cache Key                                      |
| ------------------------------------------- | ------ | ----------------------------------------------- | ------------------------------ | --------------------------------------------------- | ------------- | ---------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------- |
| `/discover/businesses/nearby`               | GET    | `localDiscoverApi.getNearbyBusinesses`          | `useNearbyBusinesses`          | `(app)/explore/index.tsx`, `trips/[id]/local`       | Optional      | `lat`, `lng`, `radius`, `category`                         | `{ success: boolean, data: Business[] }`        | `['local', 'businesses', 'nearby', params]`    |
| `/discover/businesses/destination`          | GET    | `localDiscoverApi.getDestinationBusinesses`     | `useDestinationBusinesses`     | `(app)/explore/destination.tsx`, `trips/[id]/local` | Optional      | `city`, `country`, `category`                              | `{ success: boolean, data: Business[] }`        | `['local', 'businesses', 'dest', params]`      |
| `/discover/businesses/compare`              | GET    | `localDiscoverApi.compareBusinesses`            | `useCompareBusinesses`         | `(app)/explore/compare.tsx`                         | Optional      | `ids: string` (comma-separated)                            | `{ success: boolean, data: Business[] }`        | `['local', 'businesses', 'compare', ids]`      |
| `/discover/businesses/:id`                  | GET    | `localDiscoverApi.getBusinessDetail`            | `useBusinessDetail`            | `(app)/explore/business/[id].tsx`                   | Optional      | None                                                       | `{ success: boolean, data: Business }`          | `['local', 'business', id]`                    |
| `/discover/businesses/:id/services`         | GET    | `localDiscoverApi.getBusinessServices`          | `useBusinessServices`          | `(app)/explore/business/[id].tsx`                   | Optional      | None                                                       | `{ success: boolean, data: BusinessService[] }` | `['local', 'business', id, 'services']`        |
| `/discover/businesses/:id/offers`           | GET    | `localDiscoverApi.getBusinessOffers`            | `useBusinessOffers`            | `(app)/explore/business/[id].tsx`                   | Optional      | None                                                       | `{ success: boolean, data: BusinessOffer[] }`   | `['local', 'business', id, 'offers']`          |
| `/discover/businesses/:id/reviews`          | GET    | `localDiscoverApi.getBusinessReviews`           | `useBusinessReviews`           | `(app)/explore/business/[id]/reviews.tsx`           | Optional      | None                                                       | `{ success: boolean, data: BusinessReview[] }`  | `['local', 'business', id, 'reviews']`         |
| `/discover/businesses/:id/reviews/summary`  | GET    | `localDiscoverApi.getReviewsSummary`            | `useReviewsSummary`            | `(app)/explore/business/[id].tsx`                   | Optional      | None                                                       | `{ success: boolean, data: ReviewSummary }`     | `['local', 'business', id, 'reviews-summary']` |
| `/discover/businesses/:id/interactions`     | POST   | `localDiscoverApi.recordInteraction`            | `useRecordInteraction`         | Business Detail (Call, Directions, WhatsApp)        | Optional      | `{ type: 'call' \| 'whatsapp' \| 'directions' \| 'view' }` | `{ success: boolean }`                          | N/A (Mutation)                                 |
| `/discover/businesses/:id/report`           | POST   | `localDiscoverApi.reportBusiness`               | `useReportBusiness`            | `ReportBusinessModal.tsx`                           | Required      | `{ reason: string, details?: string }`                     | `{ success: boolean }`                          | N/A (Mutation)                                 |
| `/discover/businesses/:id/booking-requests` | POST   | `localDiscoverApi.createBookingRequest`         | `useCreateBookingRequest`      | `BookingRequestModal.tsx`                           | Required      | `{ serviceId?, bookingDate, guests?, notes? }`             | `{ success: boolean, data: BookingRequest }`    | N/A (Invalidates bookings)                     |
| `/discover/booking-requests/:id/cancel`     | POST   | `localDiscoverApi.cancelBookingRequest`         | `useCancelBookingRequest`      | `(app)/bookings/index.tsx`                          | Required      | None                                                       | `{ success: boolean }`                          | N/A (Invalidates bookings)                     |
| `/discover/traveler/bookings`               | GET    | `localDiscoverApi.getTravelerBookings`          | `useTravelerBookings`          | `(app)/bookings/index.tsx`                          | Required      | None                                                       | `{ success: boolean, data: BookingRequest[] }`  | `['local', 'traveler', 'bookings']`            |
| `/discover/traveler/bookings/:id`           | GET    | `localDiscoverApi.getTravelerBookingDetail`     | `useTravelerBookingDetail`     | `(app)/bookings/[id].tsx`                           | Required      | None                                                       | `{ success: boolean, data: BookingRequest }`    | `['local', 'traveler', 'booking', id]`         |
| `/discover/traveler/reservations/:id`       | GET    | `localDiscoverApi.getTravelerReservationDetail` | `useTravelerReservationDetail` | `(app)/reservations/[id].tsx`                       | Required      | None                                                       | `{ success: boolean, data: Reservation }`       | `['local', 'traveler', 'reservation', id]`     |
| `/discover/businesses/:id/reviews`          | POST   | `localDiscoverApi.createReview`                 | `useCreateReview`              | `CreateReviewModal.tsx`                             | Required      | `{ rating: number, comment?: string, provenance }`         | `{ success: boolean, data: BusinessReview }`    | N/A (Invalidates reviews)                      |
| `/discover/reviews/:id/report`              | POST   | `localDiscoverApi.reportReview`                 | `useReportReview`              | Review Card Action                                  | Required      | `{ reason: string }`                                       | `{ success: boolean }`                          | N/A (Mutation)                                 |
| `/discover/events`                          | POST   | `localDiscoverApi.recordAdEvent`                | `useRecordAdEvent`             | `SponsoredBusinessCard.tsx`                         | Optional      | `{ campaignId: string, type: 'impression' \| 'click' }`    | `{ success: boolean }`                          | N/A (Mutation)                                 |
| `/discover/campaigns/eligible`              | GET    | `localDiscoverApi.getEligibleCampaigns`         | `useEligibleCampaigns`         | `(app)/explore/index.tsx`                           | Optional      | `category`, `city`                                         | `{ success: boolean, data: any[] }`             | `['local', 'campaigns', 'eligible', params]`   |

---

## 2. Master Data & Services Endpoints

| Endpoint               | Method | Expo API Method                    | Hook                    | Screen / Component                 | Auth Required | Cache Key                                    |
| ---------------------- | ------ | ---------------------------------- | ----------------------- | ---------------------------------- | ------------- | -------------------------------------------- |
| `/master/categories`   | GET    | `localMasterApi.getCategories`     | `useMasterCategories`   | Category Filter Bar, Business Form | Optional      | `['local', 'master', 'categories']`          |
| `/master/amenities`    | GET    | `localMasterApi.getAmenities`      | `useMasterAmenities`    | Filters, Business Editor           | Optional      | `['local', 'master', 'amenities', category]` |
| `/master/destinations` | GET    | `localMasterApi.getDestinations`   | `useMasterDestinations` | Destination Picker, Trip Link      | Optional      | `['local', 'master', 'destinations']`        |
| `/services/types`      | GET    | `localServicesApi.getServiceTypes` | `useServiceTypes`       | Vendor Service Editor              | Optional      | `['local', 'services', 'types', category]`   |

---

## 3. Vendor Portal Endpoints

| Endpoint                                  | Method | Expo API Method                             | Hook                            | Screen / Component                            | Auth Required |
| ----------------------------------------- | ------ | ------------------------------------------- | ------------------------------- | --------------------------------------------- | ------------- |
| `/vendor/me`                              | GET    | `localVendorApi.getProfile`                 | `useVendorProfile`              | `(app)/vendor/index.tsx`                      | Vendor Role   |
| `/vendor/businesses`                      | GET    | `localVendorApi.getBusinesses`              | `useVendorBusinesses`           | `(app)/vendor/index.tsx`                      | Vendor Role   |
| `/vendor/businesses`                      | POST   | `localVendorApi.createBusiness`             | `useCreateBusiness`             | `(app)/vendor/business/create.tsx`            | Vendor Role   |
| `/vendor/businesses/:id`                  | GET    | `localVendorApi.getBusinessById`            | `useVendorBusinessDetail`       | `(app)/vendor/business/[id].tsx`              | Vendor Role   |
| `/vendor/businesses/:id`                  | PUT    | `localVendorApi.updateBusiness`             | `useUpdateBusiness`             | `(app)/vendor/business/[id]/edit.tsx`         | Vendor Role   |
| `/vendor/businesses/:id/overview`         | GET    | `localVendorApi.getOverview`                | `useVendorOverview`             | `(app)/vendor/business/[id]/overview.tsx`     | Vendor Role   |
| `/vendor/businesses/:id/completeness`     | GET    | `localVendorApi.getCompleteness`            | `useVendorCompleteness`         | `(app)/vendor/business/[id].tsx`              | Vendor Role   |
| `/vendor/businesses/:id/media`            | GET    | `localVendorApi.getMedia`                   | `useVendorMedia`                | `(app)/vendor/business/[id]/media.tsx`        | Vendor Role   |
| `/vendor/businesses/:id/media`            | POST   | `localVendorApi.uploadMedia`                | `useUploadMedia`                | `(app)/vendor/business/[id]/media.tsx`        | Vendor Role   |
| `/vendor/media/:mediaId`                  | DELETE | `localVendorApi.deleteMedia`                | `useDeleteMedia`                | `(app)/vendor/business/[id]/media.tsx`        | Vendor Role   |
| `/vendor/businesses/:id/media/reorder`    | PATCH  | `localVendorApi.reorderMedia`               | `useReorderMedia`               | `(app)/vendor/business/[id]/media.tsx`        | Vendor Role   |
| `/vendor/businesses/:id/media/cover`      | PATCH  | `localVendorApi.setCoverMedia`              | `useSetCoverMedia`              | `(app)/vendor/business/[id]/media.tsx`        | Vendor Role   |
| `/vendor/businesses/:id/offers`           | GET    | `localVendorApi.getOffers`                  | `useVendorOffers`               | `(app)/vendor/business/[id]/offers.tsx`       | Vendor Role   |
| `/vendor/businesses/:id/offers`           | POST   | `localVendorApi.createOffer`                | `useCreateOffer`                | `(app)/vendor/business/[id]/offers.tsx`       | Vendor Role   |
| `/vendor/offers/:offerId/status`          | PATCH  | `localVendorApi.updateOfferStatus`          | `useUpdateOfferStatus`          | `(app)/vendor/business/[id]/offers.tsx`       | Vendor Role   |
| `/vendor/offers/:offerId`                 | DELETE | `localVendorApi.deleteOffer`                | `useDeleteOffer`                | `(app)/vendor/business/[id]/offers.tsx`       | Vendor Role   |
| `/vendor/businesses/:id/services`         | GET    | `localVendorApi.getServices`                | `useVendorServices`             | `(app)/vendor/business/[id]/services.tsx`     | Vendor Role   |
| `/vendor/businesses/:id/services`         | POST   | `localVendorApi.createService`              | `useCreateService`              | `(app)/vendor/business/[id]/services.tsx`     | Vendor Role   |
| `/vendor/services/:serviceId`             | DELETE | `localVendorApi.deleteService`              | `useDeleteService`              | `(app)/vendor/business/[id]/services.tsx`     | Vendor Role   |
| `/vendor/businesses/:id/leads`            | GET    | `localVendorApi.getLeads`                   | `useVendorLeads`                | `(app)/vendor/business/[id]/leads.tsx`        | Vendor Role   |
| `/vendor/businesses/:id/booking-requests` | GET    | `localVendorApi.getBookingRequests`         | `useVendorBookingRequests`      | `(app)/vendor/business/[id]/bookings.tsx`     | Vendor Role   |
| `/vendor/booking-requests/:id`            | PATCH  | `localVendorApi.updateBookingRequestStatus` | `useUpdateBookingRequestStatus` | `(app)/vendor/business/[id]/bookings.tsx`     | Vendor Role   |
| `/vendor/businesses/:id/reservations`     | GET    | `localVendorApi.getReservations`            | `useVendorReservations`         | `(app)/vendor/business/[id]/reservations.tsx` | Vendor Role   |
| `/vendor/reservations/:id/complete`       | PATCH  | `localVendorApi.completeReservation`        | `useCompleteReservation`        | `(app)/vendor/business/[id]/reservations.tsx` | Vendor Role   |
| `/vendor/businesses/:id/reviews`          | GET    | `localVendorApi.getReviews`                 | `useVendorReviews`              | `(app)/vendor/business/[id]/reviews.tsx`      | Vendor Role   |
| `/vendor/reviews/:id/reply`               | POST   | `localVendorApi.replyToReview`              | `useReplyToReview`              | `(app)/vendor/business/[id]/reviews.tsx`      | Vendor Role   |
| `/vendor/businesses/:id/campaigns`        | GET    | `localVendorApi.getCampaigns`               | `useVendorCampaigns`            | `(app)/vendor/business/[id]/campaigns.tsx`    | Vendor Role   |
| `/vendor/businesses/:id/campaigns`        | POST   | `localVendorApi.createCampaign`             | `useCreateCampaign`             | `(app)/vendor/business/[id]/campaigns.tsx`    | Vendor Role   |
| `/vendor/campaigns/:id/status`            | PATCH  | `localVendorApi.updateCampaignStatus`       | `useUpdateCampaignStatus`       | `(app)/vendor/business/[id]/campaigns.tsx`    | Vendor Role   |
| `/vendor/businesses/:id/analytics`        | GET    | `localVendorApi.getAnalytics`               | `useVendorAnalytics`            | `(app)/vendor/business/[id]/analytics.tsx`    | Vendor Role   |

---

## 4. Admin Operational Endpoints

| Endpoint                             | Method | Expo API Method                     | Hook                     | Screen / Component             | Auth Required |
| ------------------------------------ | ------ | ----------------------------------- | ------------------------ | ------------------------------ | ------------- |
| `/admin/businesses`                  | GET    | `localAdminApi.getBusinesses`       | `useAdminBusinesses`     | `(app)/admin/businesses.tsx`   | Admin Role    |
| `/admin/businesses/:id/verify`       | PATCH  | `localAdminApi.verifyBusiness`      | `useVerifyBusiness`      | `(app)/admin/businesses.tsx`   | Admin Role    |
| `/admin/media`                       | GET    | `localAdminApi.getMediaQueue`       | `useAdminMediaQueue`     | `(app)/admin/media.tsx`        | Admin Role    |
| `/admin/media/:id/review`            | POST   | `localAdminApi.reviewMedia`         | `useReviewMedia`         | `(app)/admin/media.tsx`        | Admin Role    |
| `/admin/reviews/reports`             | GET    | `localAdminApi.getReviewReports`    | `useAdminReviewReports`  | `(app)/admin/reviews.tsx`      | Admin Role    |
| `/admin/reviews/reports/:id/dismiss` | PATCH  | `localAdminApi.dismissReviewReport` | `useDismissReviewReport` | `(app)/admin/reviews.tsx`      | Admin Role    |
| `/admin/reviews/:id`                 | DELETE | `localAdminApi.deleteReview`        | `useDeleteReview`        | `(app)/admin/reviews.tsx`      | Admin Role    |
| `/admin/vendors`                     | GET    | `localAdminApi.getVendors`          | `useAdminVendors`        | `(app)/admin/vendors.tsx`      | Admin Role    |
| `/admin/vendors/:id/suspend`         | PATCH  | `localAdminApi.suspendVendor`       | `useSuspendVendor`       | `(app)/admin/vendors.tsx`      | Admin Role    |
| `/admin/booking-requests`            | GET    | `localAdminApi.getBookingQueue`     | `useAdminBookingQueue`   | `(app)/admin/bookings.tsx`     | Admin Role    |
| `/admin/reservations`                | GET    | `localAdminApi.getReservations`     | `useAdminReservations`   | `(app)/admin/reservations.tsx` | Admin Role    |
| `/admin/campaigns`                   | GET    | `localAdminApi.getCampaigns`        | `useAdminCampaigns`      | `(app)/admin/campaigns.tsx`    | Admin Role    |
| `/admin/campaigns/:id/review`        | POST   | `localAdminApi.reviewCampaign`      | `useReviewCampaign`      | `(app)/admin/campaigns.tsx`    | Admin Role    |
| `/admin/audit-logs`                  | GET    | `localAdminApi.getAuditLogs`        | `useAdminAuditLogs`      | `(app)/admin/audit-logs.tsx`   | Admin Role    |
| `/admin/demand-insights`             | GET    | `localAdminApi.getDemandInsights`   | `useAdminDemandInsights` | `(app)/admin/demand.tsx`       | Admin Role    |
