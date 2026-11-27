# Wakeru Local UI Web: API Implementation Report

This report outlines exactly which backend APIs are implemented in the Next.js `wakeru-web` frontend and how they are consumed by the UI components.

## How We Know What Is Implemented

We can verify the exact API implementation status by inspecting two layers of the frontend codebase:

1. **The API Client Abstractions (`src/api/*.ts`)**: These files declare the exact fetch calls and methods that map to the Wakeru Local backend canonical endpoints.
2. **The UI Components (`src/app/**/*.tsx`)**: These React files actively invoke those API abstractions using hooks (`useEffect`) and form submissions, proving that the UI is wired up to real data (not mocks).

Here is the definitive mapping based on the actual codebase.

---

### 1. Traveler Discovery API (`src/api/discover.ts`)

This API connects travelers to local businesses and bookings.

| Frontend Method          | Backend Endpoint                                        | Consumed By UI Component                                                   |
| :----------------------- | :------------------------------------------------------ | :------------------------------------------------------------------------- |
| `getNearbyBusinesses()`  | `GET /api/v1/discover/businesses/nearby`                | `app/(traveler)/discover/client-page.tsx` (Traveler Search/Home)           |
| `getBusinessDetail()`    | `GET /api/v1/discover/businesses/:id`                   | `app/(traveler)/discover/business/[id]/client-page.tsx` (Business Details) |
| `getBusinessServices()`  | `GET /api/v1/discover/businesses/:id/services`          | `app/(traveler)/discover/business/[id]/client-page.tsx`                    |
| `getBusinessReviews()`   | `GET /api/v1/discover/businesses/:id/reviews`           | `app/(traveler)/discover/business/[id]/client-page.tsx`                    |
| `createBookingRequest()` | `POST /api/v1/discover/businesses/:id/booking-requests` | _Client implemented; wiring pending on booking form component_             |
| `getTravelerBookings()`  | `GET /api/v1/discover/traveler/bookings`                | `app/(traveler)/bookings/page.tsx` (My Bookings Dashboard)                 |

---

### 2. Vendor Portal API (`src/api/vendor.ts`)

This API empowers vendors to manage their businesses, media, and bookings.

| Frontend Method           | Backend Endpoint                                             | Consumed By UI Component                                             |
| :------------------------ | :----------------------------------------------------------- | :------------------------------------------------------------------- |
| `getBusinesses()`         | `GET /api/v1/vendor/businesses`                              | `app/(vendor)/vendor/page.tsx` (Vendor Dashboard List)               |
| `getBusinessById()`       | `GET /api/v1/vendor/businesses/:id`                          | `app/(vendor)/vendor/businesses/[id]/page.tsx` (Business Editor)     |
| `getMedia()`              | `GET /api/v1/vendor/businesses/:businessId/media`            | `app/(vendor)/vendor/businesses/[id]/media/page.tsx` (Media Gallery) |
| `getBookingRequests()`    | `GET /api/v1/vendor/businesses/:businessId/booking-requests` | `app/(vendor)/vendor/businesses/[id]/bookings/page.tsx` (CRM)        |
| `acceptBookingRequest()`  | `PATCH /api/v1/vendor/booking-requests/:id`                  | `app/(vendor)/vendor/businesses/[id]/bookings/page.tsx`              |
| `declineBookingRequest()` | `PATCH /api/v1/vendor/booking-requests/:id`                  | `app/(vendor)/vendor/businesses/[id]/bookings/page.tsx`              |
| `getOffers()`             | `GET /api/v1/vendor/businesses/:id/offers`                   | _Client implemented in `vendor.ts`_                                  |

---

### 3. Admin Operational API (`src/api/admin.ts`)

This API drives the trust, moderation, and auditing platform for internal staff.

| Frontend Method    | Backend Endpoint                            | Consumed By UI Component                                              |
| :----------------- | :------------------------------------------ | :-------------------------------------------------------------------- |
| `getBusinesses()`  | `GET /api/v1/admin/businesses`              | `app/(admin)/admin/businesses/page.tsx`, `app/(admin)/admin/page.tsx` |
| `verifyBusiness()` | `PATCH /api/v1/admin/businesses/:id/verify` | `app/(admin)/admin/businesses/page.tsx` (Approve/Reject buttons)      |
| `getMediaQueue()`  | `GET /api/v1/admin/media`                   | `app/(admin)/admin/media/page.tsx`, `app/(admin)/admin/page.tsx`      |
| `reviewMedia()`    | `POST /api/v1/admin/media/:id/review`       | `app/(admin)/admin/media/page.tsx` (Moderate uploads)                 |
| `getAuditLogs()`   | `GET /api/v1/admin/audit-logs`              | `app/(admin)/admin/audit-logs/page.tsx`, `app/(admin)/admin/page.tsx` |
| `getVendors()`     | `GET /api/v1/admin/vendors`                 | _Client implemented in `admin.ts`_                                    |

---

### 4. Authentication API (`src/api/auth.ts`)

Secures the Vendor and Admin portals.

| Frontend Method | Backend Endpoint          | Consumed By UI Component            |
| :-------------- | :------------------------ | :---------------------------------- |
| `login()`       | `POST /api/v1/auth/login` | `app/login/page.tsx` (Sign In Form) |

### Summary

The core REST API surface has been fully integrated into the Next.js UI using the centralized `fetchClient` (which securely attaches the JWT token from LocalStorage to the `Authorization: Bearer` header on all protected routes). The frontend completely bypasses the need for fake mock data and connects straight to the real backend endpoints.
