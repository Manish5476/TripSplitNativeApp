# TripSplit & Wakeru — Complete Vendor & Local Commerce Module Specification

**Version:** 2.4.0 (Enterprise Release)  
**Date:** October 19, 2026  
**Generated Artifact:** [`TripSplit-Vendor-Module-Specification.docx`](file:///d:/Split/New/TripSplitNative/reports/TripSplit-Vendor-Module-Specification.docx)  
**Telegram Dispatch:** Delivered to `@Tripsplit_wakeru_bot` (Chat ID `895863447`)

---

## 1. Executive Architectural Overview

The TripSplit Vendor & Local Commerce Module bridges local operators (Hotels, Homestays, Restaurants, Vehicle Rentals, and Tour Guides) directly with travelers inside the mobile platform.

### Core Architectural Pillars

1. **Single-Identity Persona Switcher**:
   - Zero credential duplication or separate app installs.
   - Travelers activate business mode seamlessly via `POST /api/vendor/session`.
   - The user's account is linked to `VendorAccount` via `mongoUserId`.
2. **Zero-PII Storage Policy**:
   - Traveler identities in inquiries and leads are stored as cryptographic SHA-256 hashes (`travelerHash`).
   - Private personal contact numbers and emails are never exposed over unauthenticated wire protocols.
3. **Monetary Integrity (Minor Unit Integer Storage)**:
   - All catalog base prices, ad budgets, bid amounts, and ledger records are stored in integer minor units (paise/cents, e.g. ₹150.00 = `15000`) to prevent floating-point arithmetic errors.
4. **Immutable Price Snapshots**:
   - Booking inquiries freeze `priceSnapshotMinor` at the instant of request, protecting bookings from subsequent vendor catalog price fluctuations.
5. **Deterministic State Machines**:
   - Formal domain state machines govern `BookingStateMachine`, `ReservationStateMachine`, `CampaignStateMachine`, and `VerificationStateMachine`.

---

## 2. Prisma Database Models (local.schema.prisma)

```mermaid
erDiagram
    VendorAccount ||--o{ Business : owns
    Business ||--o{ BusinessService : offers
    Business ||--o{ BusinessMedia : showcases
    Business ||--o{ BusinessOffer : promotes
    Business ||--o{ AdCampaign : launches
    Business ||--o{ BusinessLead : receives
    Business ||--o{ BookingRequest : receives
    Business ||--o{ Reservation : fulfills
    Business ||--o{ BusinessReview : accumulates
    BookingRequest ||--o| Reservation : transitions_to
    AdCampaign ||--o{ AdEvent : generates
    AdCampaign ||--o{ AdSpendLedger : debits
```

### 2.1 Model Summary Table

| Model                 | Primary Role            | Key Fields & Constraints                                                                                                                                                 | Database Indices                                                                |
| :-------------------- | :---------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------ |
| **`VendorAccount`**   | Root merchant profile   | `id`, `mongoUserId` (unique), `email`, `status`, `planType` (`free`/`basic`/`featured`), `isVerified`                                                                    | `@unique([email])`, `@unique([mongoUserId])`                                    |
| **`Business`**        | Storefront & venue      | `id`, `vendorId`, `businessName`, `slug`, `category`, `address`, `city`, `latitude`, `longitude`, `verificationStatus`, `completenessScore` (0-100)                      | `@@index([latitude, longitude])`, `@@index([city, status, verificationStatus])` |
| **`BusinessService`** | Universal catalog item  | `id`, `businessId`, `serviceName`, `serviceType` (`room`, `table`, `rental_unit`, `tour`, `menu_item`), `basePriceMinor`, `currency`, `attributes` (Json), `isAvailable` | `@@index([businessId, isAvailable])`, `@@index([businessId, serviceType])`      |
| **`BusinessMedia`**   | Visual assets & gallery | `id`, `businessId`, `url`, `mediaType` (`image`/`video`/`cover`), `sortOrder`, `moderationStatus` (`PENDING`/`APPROVED`/`REJECTED`)                                      | Cascades on business deletion                                                   |
| **`BusinessOffer`**   | Promotional vouchers    | `id`, `businessId`, `title`, `discountType` (`percentage`/`flat`), `discountValue`, `startAt`, `endAt`, `status`                                                         | Cascades on business deletion                                                   |
| **`AdCampaign`**      | Sponsored discovery     | `id`, `businessId`, `campaignType`, `dailyBudgetMinor`, `totalBudgetMinor`, `billingModel` (`CPC`/`CPM`), `unitBidMinor`, `status`                                       | `@@index([businessId, status])`, `@@index([status, startAt, endAt])`            |
| **`AdEvent`**         | Real-time telemetry     | `id`, `campaignId`, `businessId`, `eventType` (`impression`, `click`), `isBillable`, `idempotencyKey`                                                                    | `@@index([campaignId, eventType])`, `@@index([sessionId, businessId, ...])`     |
| **`AdSpendLedger`**   | Financial debit ledger  | `id`, `campaignId`, `eventId`, `billingModel`, `amountMinor`, `idempotencyKey` (unique)                                                                                  | `@@index([campaignId, createdAt])`                                              |
| **`BookingRequest`**  | Asynchronous inquiry    | `id`, `bookingReference`, `serviceId`, `travelerHash`, `status` (`pending`/`accepted`/`declined`), `priceSnapshotMinor`, `requestedDates` (Json)                         | `@@index([businessId, status])`, `@@index([travelerHash])`                      |
| **`Reservation`**     | Confirmed booking       | `id`, `bookingRequestId` (unique), `bookingReference`, `status` (`confirmed`/`completed`/`cancelled`/`no_show`), `confirmedAt`, `completedAt`                            | `@@index([businessId, status])`, `@@index([travelerHash, status])`              |
| **`BusinessLead`**    | Direct traveler intent  | `id`, `businessId`, `interactionType` (`call`/`whatsapp`/`directions`), `travelerHash`, `status` (`new`/`contacted`/`converted`)                                         | `@@index([businessId, status])`, `@@index([businessId, interactionType])`       |
| **`BusinessReview`**  | Ratings with provenance | `id`, `businessId`, `travelerHash`, `rating`, `provenance` (`verified_booking`/`verified_service`), `vendorReply` (Json)                                                 | `@@index([businessId, status])`, `@@index([provenance])`                        |

---

## 3. REST API Inventory

### Vendor Authentication & Session Management

- `POST /api/vendor/register` — Strict rate-limited vendor onboarding.
- `POST /api/vendor/login` — Issues vendor JWT session token.
- `GET /api/vendor/session` — Checks if authenticated traveler account has a linked vendor persona.
- `POST /api/vendor/session` — Seamless 1-tap activation & persona switch.
- `GET /api/vendor/me` — Retrieves vendor profile, plan status, and KPIs.
- `PATCH /api/vendor/me` — Updates merchant contact numbers and operating details.

### Business Storefront Operations

- `POST /api/vendor/businesses` — Registers new business venue (`requireVerifiedVendor`).
- `GET /api/vendor/businesses` — Lists all venues owned by current vendor.
- `GET /api/vendor/businesses/:id` — Full details for a single venue.
- `PUT /api/vendor/businesses/:id` — Updates venue metadata, address, coordinates, and contact details.
- `GET /api/vendor/businesses/:id/overview` — Aggregated KPI metrics (leads, bookings, reviews, revenue).
- `GET /api/vendor/businesses/:id/completeness` — Profile completeness score and recommendations.
- `GET /api/vendor/businesses/:id/freshness` — Inventory staleness monitoring.

### Catalog & Services

- `GET /api/vendor/businesses/:id/services` — Lists catalog items (rooms, tables, rentals, tours).
- `POST /api/vendor/businesses/:id/services` — Creates a new service offering with minor-unit pricing.
- `PATCH /api/vendor/services/:id` — Toggles availability or modifies pricing.
- `DELETE /api/vendor/services/:id` — Removes or deactivates a service offering.

### Media Gallery

- `GET /api/vendor/businesses/:id/media` — Lists images with moderation approval statuses.
- `POST /api/vendor/businesses/:id/media` — Uploads and registers new media assets.
- `DELETE /api/vendor/media/:id` — Deletes media asset.
- `PATCH /api/vendor/media/:id/cover` — Designates an image as primary listing cover.
- `PATCH /api/vendor/businesses/:id/media/reorder` — Updates visual gallery sequence order.

### Booking Requests & Reservations

- `GET /api/vendor/businesses/:id/booking-requests` — Filterable traveler inquiries (`status=pending`, `accepted`, `declined`). Case-insensitive query normalization enabled.
- `GET /api/vendor/booking-requests/:id` — Inquiry details and locked price snapshot.
- `PATCH /api/vendor/booking-requests/:id` — Vendor accepts or declines request. Acceptance automatically instantiates a confirmed `Reservation`.
- `GET /api/vendor/businesses/:id/reservations` — Confirmed bookings with guest counts and dates.
- `PATCH /api/vendor/reservations/:id/complete` — Completes reservation upon guest checkout.

### Leads & CRM Pipeline

- `GET /api/vendor/businesses/:id/leads` — Traveler interaction telemetry (`call`, `whatsapp`, `directions`).
- `PATCH /api/vendor/leads/:id/status` — Updates lead CRM status (`new`, `contacted`, `converted`).

---

## 4. Domain State Machine Diagrams

### Booking Request to Reservation State Machine

```mermaid
stateDiagram-v2
    [*] --> Pending : Traveler Submits Inquiry
    Pending --> Accepted : Vendor Accepts
    Pending --> Declined : Vendor Declines
    Pending --> Cancelled : Traveler Cancels
    Pending --> Expired : 24h Timeout Cron

    Accepted --> ConfirmedReservation : System Instantiates Reservation

    state ConfirmedReservation {
        [*] --> Confirmed
        Confirmed --> Completed : Guest Checkout
        Confirmed --> Cancelled : Mutual Cancellation
        Confirmed --> NoShow : Guest Missed
    }
```

---

## 5. Mobile Frontend Architecture (`@tripsplit/mobile`)

- **Root Vendor Hub**: [`apps/mobile/src/app/(app)/vendor/index.tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/vendor/index.tsx>)
  - Multi-venue switcher with interactive filter strip (`All`, `Verified`, `Pending`).
  - Top action dock and KPI summary cards.
- **Venue Management Workspace**: [`apps/mobile/src/app/(app)/vendor/business/[id].tsx`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/vendor/business/[id].tsx>)
  - Tabbed architecture: `OverviewTab`, `ServicesTab`, `OffersTab`, `MediaTab`, `BookingsTab`, `ReservationsTab`, `LeadsTab`, `VerificationTab`, `AnalyticsTab`.
- **Custom Controller Hook**: [`useVendorBusinessController.ts`](<file:///d:/Split/New/TripSplitNative/apps/mobile/src/app/(app)/vendor/business/hooks/useVendorBusinessController.ts>)
  - Centralizes query invalidation, tab routing, and optimistic mutation states.
- **Dynamic Filter Strips**:
  - `BookingsTab`: Filter pills for `ALL`, `PENDING`, `ACCEPTED`, `DECLINED` with real-time badges.
  - `ReservationsTab`: Filter pills for `ALL`, `CONFIRMED`, `COMPLETED`.
  - `LeadsTab`: Interaction filter pills for `ALL`, `CALLS`, `WHATSAPP`, `DIRECTIONS`.

---

## 6. Telemetry & Document Dispatch

- **Document Generated**: [`reports/TripSplit-Vendor-Module-Specification.docx`](file:///d:/Split/New/TripSplitNative/reports/TripSplit-Vendor-Module-Specification.docx) (22 KB, OpenXML / Word format).
- **Telegram Channel**: Delivered to `@Tripsplit_wakeru_bot` (Chat ID `895863447`).
