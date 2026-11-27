# Wakeru Local: Advertisement & Booking API Reference

This document provides a comprehensive list of all backend API endpoints inside the Wakeru Local (`src/advertisement`) module, categorized by their consumer and purpose.

---

## 1. Discovery & Traveler API (`discovery.routes.ts`)

These endpoints are designed for the Wakeru Local traveler app. They allow users to search for businesses, view details, leave reviews, and make booking/lead requests.

### Discovery & Search

- `GET /api/v1/discover/businesses/nearby` - Fetch organic and sponsored businesses within a bounding box / radius around a `lat`/`lng`. Includes ad serving logic.
- `GET /api/v1/discover/businesses/destination` - Fetch businesses within a specific city/destination.
- `GET /api/v1/discover/businesses/compare` - Compare multiple businesses side-by-side using their IDs.
- `GET /api/v1/discover/businesses/:id` - Get detailed information about a specific business.
- `GET /api/v1/discover/businesses/:id/offers` - List active offers or discounts for a business.
- `GET /api/v1/discover/businesses/:id/services` - List services/menus/rentals available at a business.
- `GET /api/v1/discover/campaigns/eligible` - Internal endpoint used to fetch eligible ad campaigns based on destination context.

### Interaction & Advertising (Abuse Protected)

- `POST /api/v1/discover/events` - **Public.** Track observation events (views, impressions) and financial/billable events (clicks, calls) into the AdEvent pipelines.
- `POST /api/v1/discover/businesses/:id/interactions` - **Idempotent.** Record a traveler interacting with a business (Lead generation) such as clicking WhatsApp or requesting contact.

### Booking Requests (Abuse Protected)

- `POST /api/v1/discover/businesses/:id/booking-requests` - **Idempotent.** Submit a new category-aware booking request (Stay, Dining, Activity, etc.). Generates an immutable price snapshot and `WK-` reference.
- `POST /api/v1/discover/booking-requests/:id/cancel` - Cancel a pending booking request.
- `GET /api/v1/discover/traveler/bookings` - Get a history of all booking requests and reservations for the authenticated traveler.

### Reviews & Trust

- `GET /api/v1/discover/businesses/:id/reviews` - Paginated list of reviews for a business.
- `GET /api/v1/discover/businesses/:id/reviews/summary` - Aggregated rating metrics and counts.
- `POST /api/v1/discover/businesses/:id/reviews` - Submit a new review. Automatically attaches `verified_booking` provenance if the traveler has a completed reservation.
- `POST /api/v1/discover/reviews/:id/report` - Report a review for moderation.

---

## 2. Vendor Portal API (`vendor.routes.ts`)

These endpoints are protected by vendor JWT authentication and are used by business owners to manage their presence on Wakeru Local.

### Account & Onboarding

- `POST /api/v1/vendor/register` - Register a new vendor account.
- `POST /api/v1/vendor/login` - Authenticate and receive a vendor token.
- `GET /api/v1/vendor/me` - Get current vendor profile.

### Business Management

- `POST /api/v1/vendor/businesses` - Create a new business listing.
- `GET /api/v1/vendor/businesses` - List all businesses owned by the vendor.
- `GET /api/v1/vendor/businesses/:id` - Get details of a specific owned business.
- `PUT /api/v1/vendor/businesses/:id` - Update business details.
- `GET /api/v1/vendor/businesses/:businessId/completeness` - Get the completeness score (0-100) and missing requirements.

### Verification (Trust System)

- `POST /api/v1/vendor/businesses/:businessId/verification` - Submit documents and evidence to request a "Verified" badge.
- `GET /api/v1/vendor/businesses/:businessId/verification` - Check current verification status.

### Leads & Bookings Management

- `GET /api/v1/vendor/businesses/:businessId/leads` - View traveler leads (clicks, contact requests).
- `PATCH /api/v1/vendor/leads/:leadId/status` - Update the status of a lead (e.g., contacted, converted).
- `GET /api/v1/vendor/businesses/:businessId/booking-requests` - View incoming booking requests.
- `PATCH /api/v1/vendor/booking-requests/:requestId` - Accept or Decline a booking request. Accepting transitions it to a `Reservation`.
- `GET /api/v1/vendor/businesses/:businessId/reservations` - View confirmed reservations.
- `PATCH /api/v1/vendor/reservations/:reservationId/complete` - Mark a reservation as completed (enables verified review eligibility).

### Reviews

- `POST /api/v1/vendor/reviews/:reviewId/reply` - Post a public vendor response to a traveler's review.

### Advertising & Offers

- `POST /api/v1/vendor/businesses/:businessId/campaigns` - Create a Sponsored Ad campaign (requires verified business).
- `GET /api/v1/vendor/businesses/:businessId/campaigns` - View ad campaigns and budgets.
- `PUT /api/v1/vendor/campaigns/:campaignId/status` - Pause or resume an ad campaign.
- `POST /api/v1/vendor/businesses/:businessId/offers` - Create a promotional offer/discount.

### Analytics

- `GET /api/v1/vendor/businesses/:businessId/analytics` - Get aggregated performance metrics (views, clicks, spend, leads).

---

## 3. Services API (`services.routes.ts`)

Sub-domain for managing category-specific services (e.g., specific rooms for a hotel, menu items for a restaurant, specific vehicles for a rental).

- `GET /api/v1/services/businesses/:businessId` - (Public) List all services.
- `GET /api/v1/services/businesses/:businessId/type/:type` - (Public) Filter services by type.
- `POST /api/v1/services/businesses/:businessId` - (Vendor) Create a new service.
- `GET /api/v1/services/businesses/:businessId/manage` - (Vendor) List services with management metadata.
- `PUT /api/v1/services/:serviceId` - (Vendor) Update a service (price, availability, capacity).
- `DELETE /api/v1/services/:serviceId` - (Vendor) Delete a service.

---

## 4. Master Data API (`master.routes.ts`)

Manages canonical categorization (e.g., "WiFi", "Air Conditioning", "Hotel", "Restaurant"). Uses `MasterDataMemoryCache` for read operations.

### Public Reads

- `GET /api/v1/master/categories` - List all canonical categories.
- `GET /api/v1/master/categories/:slug/items` - List tags/items under a category.
- `GET /api/v1/master/business-categories/:slug/config` - Get UI and validation config for a specific business category.
- `GET /api/v1/master/businesses/:businessId/items` - Get the resolved master tags for a business.

### Vendor Tagging

- `PUT /api/v1/master/vendor/businesses/:businessId/master-items` - Link canonical tags (e.g., amenities) to an owned business.

### Admin Mutations

- `POST /api/v1/master/admin/categories` - Create a new root category.
- `PUT /api/v1/master/admin/categories/:id` - Update category.
- `GET /api/v1/master/admin/items` - Search canonical items.
- `POST /api/v1/master/admin/items` - Create canonical item.
- `PUT /api/v1/master/admin/items/:id` - Update item.
- `PATCH /api/v1/master/admin/items/:id/status` - Activate/deactivate item.
- `POST /api/v1/master/admin/category-mappings` - Map items.
- `DELETE /api/v1/master/admin/category-mappings/:id` - Remove mapping.
- `GET /api/v1/master/admin/stats` - Master data taxonomy statistics.

---

## 5. Admin API (`admin.routes.ts`)

Internal tools for Wakeru staff to moderate and manage the Local ecosystem.

- `GET /api/v1/admin/businesses` - List businesses (filtered/search).
- `PATCH /api/v1/admin/businesses/:id/verify` - Directly alter a business's verification status.
- `POST /api/v1/admin/verifications/:id/review` - Review and approve/reject vendor verification evidence.
- `POST /api/v1/admin/media/:id/review` - Manually moderate reported or pending media.
- `GET /api/v1/admin/campaigns` - View all active ad campaigns across the platform.
- `PATCH /api/v1/admin/campaigns/:id/review` - Approve or reject an ad campaign.
- `GET /api/v1/admin/vendors` - List registered vendors.
- `PATCH /api/v1/admin/vendors/:id/suspend` - Suspend a vendor account.
- `GET /api/v1/admin/stats` - Platform-wide KPI stats.
- `GET /api/v1/admin/demand-insights` - Analytics on search volume and category demand.
