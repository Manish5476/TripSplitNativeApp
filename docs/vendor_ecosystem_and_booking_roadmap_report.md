# Wakeru Local Vendor Ecosystem: Operational Architecture & Booking Feature Report

## 1. Executive Summary

The **Wakeru Local** platform is a direct merchant & local discovery ecosystem natively embedded within the **TripSplit Native** application. Unlike traditional OTA platforms (e.g. Booking.com, Airbnb, MakeMyTrip) that take 15–30% commissions and hide traveler contact info behind proxies, Wakeru Local operates on a **Direct Merchant Model**:

- **Zero Commission**: 100% of the transaction value remains between the traveler and the local merchant.
- **Direct Communication**: Travelers can call, WhatsApp, or request bookings directly with local hosts.
- **Immutable Price Snapshots**: Booking requests lock in the exact pricing snapshot agreed upon at the time of request generation.
- **GPS-Aware Spatial Discovery**: Stays, dining, rentals, and activities are pinned to exact coordinates and surface dynamically based on real device GPS or trip stops.

---

## 2. End-to-End Vendor Lifecycle: How Our Vendor System Works

```mermaid
flowchart TD
    subgraph 1_Onboarding["1. Onboarding & Listing Creation"]
        TravelerUser["TripSplit User"] -->|1-Tap Switch| VendorMode["Turn On Business Mode (vendor/index)"]
        VendorMode --> CreateBiz["Create Business Listing (vendor/business/create)"]
        CreateBiz --> PinGPS["Map Location & Lat/Lng Pinning"]
        CreateBiz --> CategorySelect["Dynamic Master Categories (Hotel, Dining, Rental, Tour, etc.)"]
        CreateBiz --> SubmitBiz["Submit for Verification (PENDING)"]
    end

    subgraph 2_Operations["2. Storefront Operations & Catalog Hub"]
        SubmitBiz --> Hub["Vendor Operations Hub (vendor/business/[id])"]
        Hub --> TabServices["SERVICES: Rooms, Menus, Vehicles, Activities"]
        Hub --> TabPhotos["PHOTOS: Storefront & Ambiance Media Gallery"]
        Hub --> TabOffers["OFFERS: Deals, %, Flat Discounts, Promos"]
        Hub --> TabLeads["LEADS: Track WhatsApp, Calls & Directions"]
    end

    subgraph 3_TravelerDiscovery["3. Traveler Discovery & Engagement"]
        Traveler["Traveler on Mobile / Trip Itinerary"]
        ExploreFeed["Explore Feed & Trip Stops Local Tab"]
        Traveler --> ExploreFeed
        ExploreFeed --> Storefront["Public Storefront View (explore/business/[id])"]
        Storefront --> DirectActions["Call / WhatsApp / Maps Directions (Logged as Lead)"]
        Storefront --> RequestBooking["Request Booking (Service, Date, Guests, Notes)"]
    end

    subgraph 4_BookingLifecycle["4. Booking Request & Voucher Lifecycle"]
        RequestBooking --> BookingReq["BookingRequest (Status: REQUESTED)"]
        BookingReq --> HubBookings["Vendor Hub: BOOKINGS Tab"]
        HubBookings -->|Vendor Reviews| Decision{"Accept or Decline"}
        Decision -->|Decline| Declined["Status: DECLINED"]
        Decision -->|Accept| Accepted["Status: ACCEPTED"]
        Accepted --> ConfirmedReservation["Generate Confirmed Reservation & Voucher (Ref #)"]
        ConfirmedReservation --> TravelerVoucher["Traveler: Digital Check-in Voucher (reservations/[id])"]
        ConfirmedReservation --> HubReservations["Vendor Hub: RESERVATIONS Tab"]
        HubReservations --> CompleteStay["Mark Experience Completed (Status: COMPLETED)"]
    end

    subgraph 5_Reputation["5. Authenticated Reviews & Owner Response"]
        CompleteStay --> VerifiedReview["Traveler leaves Verified Review (PROVENANCE: VERIFIED_BOOKING)"]
        VerifiedReview --> HubReviews["Vendor Hub: REVIEWS Tab"]
        HubReviews --> OwnerReply["Vendor Posts Official Owner Response (replyToReview)"]
    end
```

---

## 3. Inventory of What is Already Done

The ecosystem is completely implemented with **zero mock data**, backed by PostgreSQL/Prisma, with TypeScript strict mode passing at 100%:

### 3.1. Mobile Application (`TripSplitNative/apps/mobile`)

| Category                        | Screen / Component                                                                                                          | Implementation Status | Key Capabilities                                                                                                                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Vendor Onboarding**           | [`vendor/index.tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/vendor/index.tsx>)                     | **Production-Ready**  | 1-Tap Business activation, Multi-shop list, Quick Stats (Total Shops, Verified, Pending), Quick Actions Bar.                                                                 |
| **Listing Creation**            | [`vendor/business/create.tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/vendor/business/create.tsx>) | **Production-Ready**  | 16 dynamic master categories, Google Maps URL coordinate parser, Leaflet Map GPS pin, Cover photo picker, category-adaptive draft service creator.                           |
| **Vendor Hub**                  | [`vendor/business/[id].tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/vendor/business/[id].tsx>)     | **Production-Ready**  | 8-tab operations center (`OVERVIEW`, `SERVICES`, `OFFERS`, `PHOTOS`, `REVIEWS`, `BOOKINGS`, `RESERVATIONS`, `LEADS`).                                                        |
| **Catalog / Facilities**        | [`ServiceFacilityForm.tsx`](file:///d:/Split/New/TripSplitNative/apps/mobile/src/components/vendor/ServiceFacilityForm.tsx) | **Production-Ready**  | Category-adaptive forms: Room types & facilities for Hotels; Cuisines & dietary flags for Dining; Fuel & transmission for Rentals; Group size & gear for Tours.              |
| **Promotions & Deals**          | `OFFERS` Tab in Vendor Hub                                                                                                  | **Production-Ready**  | Create, pause/activate, and delete percentage, fixed, or special deals with expiry dates.                                                                                    |
| **Customer Reviews**            | `REVIEWS` Tab in Vendor Hub                                                                                                 | **Production-Ready**  | View authenticated traveler ratings and post/edit official Owner Responses via [`useReplyToReview`](file:///d:/Split/New/TripSplitNative/apps/mobile/src/hooks/useLocal.ts). |
| **Traveler Explore**            | [`explore/index.tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/explore/index.tsx>)                   | **Production-Ready**  | Live device GPS geolocation, Near Me mode, destination city switcher, radius expansion (`5 km` – `50 km`), and category chips.                                               |
| **Storefront Detail**           | [`explore/business/[id].tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/explore/business/[id].tsx>)   | **Production-Ready**  | Media gallery, active deals carousel, services catalog with badges, quick call/WhatsApp/directions, Booking Request modal, and Review modal.                                 |
| **Trip Itinerary Discovery**    | [`TripLocalTab.tsx`](file:///d:/Split/New/TripSplitNative/apps/mobile/src/components/trips/TripLocalTab.tsx)                | **Production-Ready**  | Dynamic stop lat/lng focus, coordinate pills (`lat° N, lng° E`), multi-stop chips, radius expansion, and city fallback.                                                      |
| **Comparison Engine**           | [`explore/compare.tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/explore/compare.tsx>)               | **Production-Ready**  | Side-by-side card deck, cover thumbnails, prices, distance markers, add/remove options, and 1-tap Goa recommendations.                                                       |
| **Traveler Bookings Hub**       | [`bookings/index.tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/bookings/index.tsx>)                 | **Production-Ready**  | Filter by `REQUESTED`, `ACCEPTED`, `CANCELLED`; cancel booking request with confirmation alert.                                                                              |
| **Booking Detail**              | [`bookings/[id].tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/bookings/[id].tsx>)                   | **Production-Ready**  | Status banner, service snapshot, price snapshot, direct button to **View Check-in Voucher**, and storefront shortcuts.                                                       |
| **Digital Reservation Voucher** | [`reservations/[id].tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/reservations/[id].tsx>)           | **Production-Ready**  | Official check-in voucher with unique reference `Ref #`, host confirmation date, price lock, and link to leave verified review.                                              |

---

### 3.2. Backend Services (`wakeru`)

| Endpoint                                                   | Method                      | Role     | Description                                                                  |
| ---------------------------------------------------------- | --------------------------- | -------- | ---------------------------------------------------------------------------- |
| `/advertisements/businesses`                               | `POST`                      | Vendor   | Creates a new business listing with lat/lng, contact, and category.          |
| `/advertisements/vendor/my-businesses`                     | `GET`                       | Vendor   | Returns all businesses owned by the authenticated merchant.                  |
| `/advertisements/vendor/businesses/:id`                    | `GET`                       | Vendor   | Full overview, verification status, and profile details for a single shop.   |
| `/advertisements/vendor/businesses/:id/services`           | `POST` / `DELETE`           | Vendor   | Manages service catalog items, rooms, menus, vehicles, and packages.         |
| `/advertisements/vendor/businesses/:id/media`              | `POST` / `DELETE` / `PATCH` | Vendor   | Uploads storefront photos, sets primary cover image, deletes media.          |
| `/advertisements/vendor/businesses/:id/offers`             | `POST` / `PATCH` / `DELETE` | Vendor   | Creates and manages promotional discount campaigns.                          |
| `/advertisements/vendor/businesses/:id/booking-requests`   | `GET`                       | Vendor   | Retrieves all traveler booking requests for the business.                    |
| `/advertisements/vendor/booking-requests/:id`              | `PATCH`                     | Vendor   | Accepts or declines a booking request (`reviewBookingRequestSchema`).        |
| `/advertisements/vendor/businesses/:id/reservations`       | `GET`                       | Vendor   | Lists all confirmed reservations.                                            |
| `/advertisements/vendor/reservations/:id/complete`         | `PATCH`                     | Vendor   | Marks a confirmed reservation as fulfilled.                                  |
| `/advertisements/vendor/reviews/:id/reply`                 | `POST`                      | Vendor   | Posts an official owner response to a traveler review.                       |
| `/advertisements/nearby`                                   | `GET`                       | Traveler | Raw SQL Haversine query finding businesses within `radiusKm` of `lat`/`lng`. |
| `/advertisements/destination`                              | `GET`                       | Traveler | Queries verified businesses by destination city.                             |
| `/advertisements/discover/businesses/:id/booking-requests` | `POST`                      | Traveler | Creates a new booking request with an immutable price snapshot.              |
| `/advertisements/discover/booking-requests/:id/cancel`     | `POST`                      | Traveler | Cancels a pending booking request.                                           |
| `/advertisements/discover/traveler/bookings`               | `GET`                       | Traveler | Lists all booking requests for the authenticated user.                       |
| `/advertisements/discover/traveler/reservations/:id`       | `GET`                       | Traveler | Fetches digital voucher details for a confirmed reservation.                 |

---

## 4. Current Booking Lifecycle: Detailed Step-by-Step

| Step                            | Initiator | Screen / API                                                                                                                              | Data & State                                                                                                                                                                                             |
| ------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Explore & Select**         | Traveler  | [`explore/business/[id].tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/explore/business/[id].tsx>)                 | Traveler chooses business and specific service (e.g. Deluxe Room, Surf Lesson).                                                                                                                          |
| **2. Request Submission**       | Traveler  | [`BookingRequestModal.tsx`](file:///d:/Split/New/TripSplitNative/apps/mobile/src/components/local/BookingRequestModal.tsx)                | Form submits `bookingDate`, `guestCount`, `notes`, `serviceId`. Backend generates `BookingRequest` (`status: REQUESTED`), locks `priceSnapshotMinor`, and creates `bookingReference` (e.g. `BK-8F32A1`). |
| **3. Vendor Notification**      | Vendor    | `BOOKINGS` tab in [`vendor/business/[id].tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/vendor/business/[id].tsx>) | Request shows under pending requests with traveler details, booking date, guests, and price snapshot.                                                                                                    |
| **4. Vendor Action**            | Vendor    | `Accept Request` or `Decline`                                                                                                             | Calling `PATCH /vendor/booking-requests/:id` with `'ACCEPTED'` creates a confirmed `Reservation` record in the database linked to the booking request reference.                                         |
| **5. Traveler Check-In**        | Traveler  | [`reservations/[id].tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/reservations/[id].tsx>)                         | Traveler presents digital voucher with `Ref #` on arrival.                                                                                                                                               |
| **6. Fulfillment & Completion** | Vendor    | `RESERVATIONS` tab                                                                                                                        | Vendor clicks **"Mark Experience Completed"** (`PATCH /vendor/reservations/:id/complete`).                                                                                                               |
| **7. Verified Review**          | Traveler  | [`explore/business/[id].tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/explore/business/[id].tsx>)                 | Traveler writes review. Backend marks provenance as `VERIFIED_BOOKING` since a completed reservation exists.                                                                                             |
| **8. Vendor Reply**             | Vendor    | `REVIEWS` tab                                                                                                                             | Vendor writes official response, which displays publicly under the review.                                                                                                                               |

---

## 5. Next Booking Features & Enhancement Recommendations ("and all that")

While the core booking engine is fully functional end-to-end, our audit identifies **6 high-value features** to elevate the booking and check-in experience:

### 1. Interactive Calendar & Date-Range Picker (Priority 1)

- **Current State**: [`BookingRequestModal.tsx`](file:///d:/Split/New/TripSplitNative/apps/mobile/src/components/local/BookingRequestModal.tsx) currently uses a text input initialized with today's date (`YYYY-MM-DD`).
- **Improvement**: Replace with an interactive inline calendar picker allowing travelers to select check-in and check-out dates for accommodations, or date + time slots for activities and dining.

### 2. Direct Vendor-to-Traveler Contact Action (Priority 2)

- **Current State**: On the vendor side (`BOOKINGS` and `RESERVATIONS` tabs), the vendor sees the booking reference and notes, but has no direct 1-tap call/WhatsApp button to contact the guest.
- **Improvement**: When a booking request includes `travelerPhone`, render a **"Call Guest"** and **"WhatsApp Guest"** action button on the vendor's booking card once accepted.

### 3. Scannable QR Code on Digital Check-in Vouchers (Priority 3)

- **Current State**: [`reservations/[id].tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/reservations/[id].tsx>) displays `Ref #BK-XXXXXX` in text.
- **Improvement**: Render a dynamic QR code containing `{ reservationId, bookingReference, businessId }`. The host can scan or visually check the code upon arrival for instantaneous check-in.

### 4. Visual Booking Stepper / Progress Timeline (Priority 4)

- **Current State**: A simple status badge (`REQUESTED`, `ACCEPTED`, `COMPLETED`) is shown.
- **Improvement**: Display an animated horizontal timeline stepper on [`bookings/[id].tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/bookings/[id].tsx>):
  `[1. Requested] ───> [2. Confirmed by Host] ───> [3. Checked In] ───> [4. Completed]`

### 5. Seamless Trip Expense Bill Splitting (Priority 5)

- **Current State**: When a traveler books a stay or rental for a group trip, the booking remains in the Local module.
- **Improvement**: Add a 1-tap **"Add to Trip Expenses"** button on confirmed bookings! If the booking belongs to a trip, clicking this automatically opens `trips/[id]/add-expense` pre-populated with:
  - Amount: `booking.priceSnapshotMinor / 100`
  - Title: `${booking.businessName} - ${booking.serviceName}`
  - Category: `Accommodation` / `Food` / `Transport`

### 6. Booking Expiry & Cancellation Windows (Priority 6)

- **Improvement**: Add automated expiration for un-reviewed booking requests after 48 hours, and allow vendors to configure custom cancellation windows (e.g. free cancellation up to 24h before booking date).

---

## 6. Verification Status

```
Mobile TypeScript Check (TripSplitNative/apps/mobile): 0 errors (clean)
Backend TypeScript Check (wakeru):                     0 errors (clean)
Web TypeScript Check (wakeru-web):                     0 errors (clean)
All 3 Git Repositories:                                clean (no uncommitted changes)
```
