# Wakeru Local: Canonical API Contract

This document serves as the **frozen API contract** for the Next.js Traveler Portal, Vendor Portal, and Admin Portal.
No arbitrary endpoint modifications are permitted past this baseline.

## 1. CANONICAL NAMESPACE

All endpoints should ideally be prefixed with `/api/v1/discover`, `/api/v1/vendor`, `/api/v1/admin`, `/api/v1/services`, or `/api/v1/master`.

### Traveler (Discovery) APIs

- `GET /api/v1/discover/businesses/nearby` - Find nearby businesses.
- `GET /api/v1/discover/businesses/destination` - Find businesses by destination/city.
- `GET /api/v1/discover/businesses/compare` - Compare businesses.
- `GET /api/v1/discover/businesses/:id` - Business details.
- `GET /api/v1/discover/businesses/:id/services` - Business services.
- `GET /api/v1/discover/businesses/:id/offers` - Business offers.
- `POST /api/v1/discover/businesses/:id/interactions` - Record Lead/Contact Interaction.
- `POST /api/v1/discover/businesses/:id/booking-requests` - Create Booking/Reservation Request.
- `POST /api/v1/discover/businesses/:id/report` - Report Business Issues.
- `POST /api/v1/discover/booking-requests/:id/cancel` - Cancel a Booking Request.
- `GET /api/v1/discover/traveler/bookings` - List Traveler Bookings.
- `GET /api/v1/discover/traveler/bookings/:id` - Specific Booking Detail.
- `GET /api/v1/discover/traveler/reservations/:id` - Specific Reservation Detail.
- `GET /api/v1/discover/businesses/:id/reviews` - Read Reviews.
- `GET /api/v1/discover/businesses/:id/reviews/summary` - Review Summary.
- `POST /api/v1/discover/businesses/:id/reviews` - Submit Review.
- `POST /api/v1/discover/reviews/:id/report` - Report Review.
- `POST /api/v1/discover/events` - Submit ad telemetry.

### Vendor APIs

- `POST /api/v1/vendor/register` - Vendor Registration.
- `POST /api/v1/vendor/login` - Vendor Authentication.
- `GET /api/v1/vendor/me` - Profile Info.
- `POST /api/v1/vendor/businesses` - Create Business.
- `GET /api/v1/vendor/businesses` - List Businesses.
- `GET /api/v1/vendor/businesses/:id` - Business Detail.
- `PUT /api/v1/vendor/businesses/:id` - Update Business.
- `GET /api/v1/vendor/businesses/:businessId/overview` - Dashboard Summary metrics.
- `GET /api/v1/vendor/businesses/:businessId/freshness` - Profile Freshness flags.
- `GET /api/v1/vendor/businesses/:businessId/completeness` - Profile Completeness.
- `POST /api/v1/vendor/businesses/:businessId/verification` - Submit Verification Request.
- `GET /api/v1/vendor/businesses/:businessId/verification` - Verification Status.
- `GET /api/v1/vendor/businesses/:businessId/media` - Get Media.
- `POST /api/v1/vendor/businesses/:businessId/media` - Add/Upload Media.
- `PUT /api/v1/vendor/media/:mediaId` - Replace Media.
- `DELETE /api/v1/vendor/media/:mediaId` - Delete Media.
- `PATCH /api/v1/vendor/media/:mediaId/order` - Update Media sequence.
- `PATCH /api/v1/vendor/media/:mediaId/cover` - Set Media as cover.
- `GET /api/v1/vendor/businesses/:businessId/offers` - List Offers.
- `POST /api/v1/vendor/businesses/:businessId/offers` - Create Offer.
- `GET /api/v1/vendor/offers/:offerId` - Get Offer Detail.
- `PUT /api/v1/vendor/offers/:offerId` - Update Offer.
- `DELETE /api/v1/vendor/offers/:offerId` - Delete Offer.
- `PATCH /api/v1/vendor/offers/:offerId/status` - Pause/Activate Offer.
- `GET /api/v1/vendor/businesses/:businessId/leads` - List Leads.
- `PATCH /api/v1/vendor/leads/:leadId/status` - Update Lead status.
- `GET /api/v1/vendor/businesses/:businessId/booking-requests` - List Booking Requests.
- `GET /api/v1/vendor/booking-requests/:requestId` - Booking Request Detail.
- `PATCH /api/v1/vendor/booking-requests/:requestId` - Accept/Decline Booking Request.
- `GET /api/v1/vendor/businesses/:businessId/reservations` - List Reservations.
- `GET /api/v1/vendor/reservations/:reservationId` - Reservation Detail.
- `PATCH /api/v1/vendor/reservations/:reservationId/complete` - Mark Reservation Completed.
- `POST /api/v1/vendor/reviews/:reviewId/reply` - Vendor Review Response.
- `POST /api/v1/vendor/businesses/:businessId/campaigns` - Create Ad Campaign.
- `GET /api/v1/vendor/businesses/:businessId/campaigns` - List Ad Campaigns.
- `PUT /api/v1/vendor/campaigns/:campaignId/status` - Pause/Activate Ad Campaign.
- `GET /api/v1/vendor/businesses/:businessId/analytics` - Vendor Analytics dashboard data.

### Admin APIs

- `GET /api/v1/admin/businesses` - List businesses.
- `GET /api/v1/admin/businesses/:id` - Complete Business detail & audit.
- `PATCH /api/v1/admin/businesses/:id/verify` - Bypass direct verification.
- `GET /api/v1/admin/media` - Queue of Pending Media.
- `POST /api/v1/admin/media/:id/review` - Approve/Reject Media.
- `GET /api/v1/admin/reviews/reports` - Queue of Reported Reviews.
- `GET /api/v1/admin/reviews/:id` - Specific Review + Reports detail.
- `GET /api/v1/admin/vendors` - List Vendors.
- `PATCH /api/v1/admin/vendors/:id/suspend` - Suspend Vendor.
- `GET /api/v1/admin/booking-requests` - Audit Booking Requests.
- `GET /api/v1/admin/booking-requests/:id` - Detailed Audit of a Booking.
- `GET /api/v1/admin/reservations` - Audit Reservations.
- `GET /api/v1/admin/reservations/:id` - Detailed Audit of a Reservation.
- `GET /api/v1/admin/campaigns` - Active Campaigns.
- `PATCH /api/v1/admin/campaigns/:id/review` - Moderate Campaigns.
- `GET /api/v1/admin/audit-logs` - System-wide Audit Log queue.
- `GET /api/v1/admin/stats` - KPIs.
- `GET /api/v1/admin/demand-insights` - Demand metrics.

### Canonical Master Data APIs

- `GET /api/v1/master/categories`
- `GET /api/v1/master/categories/:slug/items`
- `GET /api/v1/master/business-categories/:slug/config`
- Admin Master routes for taxonomy management (`/api/v1/master/admin/*`)

### Canonical Services API

- `GET /api/v1/services/businesses/:businessId`
- Vendor Service Management routes (`/api/v1/services/*`)

---

## 2. LEGACY COMPATIBILITY

- Any old `GET /api/v1/local/*` endpoints are maintained structurally but point internally to the `discover` routes. Next.js applications MUST use `/api/v1/discover/*`.

## 3. DEPRECATED

- Standalone `/api/v1/local/booking` is deprecated. Use `/api/v1/discover/businesses/:id/booking-requests`.

## 4. INTERNAL

- `GET /api/v1/discover/campaigns/eligible` (Ad engine use only)
- `GET /api/v1/master/businesses/:businessId/items` (Internal DB joins preferable, exposed for raw debugging)
