# Wakeru / TripSplit Local Marketplace & Trust Platform

## Comprehensive Technical & Architecture Report

> **Project:** WAKERU / TripSplit Backend  
> **Module:** Local Vendor Marketplace, Trust Engine & Advertising Platform (`src/advertisement`)  
> **Database:** Neon PostgreSQL via Prisma (`@prisma/local-client`)  
> **Authoritative Trip/Core Database:** MongoDB  
> **Active Git Branch:** `refactor/expenses-architecture`  
> **Report Date:** October 2026  
> **Document Version:** 3.0.0 (Trustworthy Local Travel Discovery Platform)

---

## Table of Contents

1. [Executive Summary & Core Philosophy](#1-executive-summary--core-philosophy)
2. [Architectural Isolation & Database Strategy](#2-architectural-isolation--database-strategy)
3. [Master Data / Single Source of Truth System](#3-master-data--single-source-of-truth-system)
4. [Database Models & Complete Prisma Schema](#4-database-models--complete-prisma-schema)
5. [Trust & Multi-Signal Verification Subsystem](#5-trust--multi-signal-verification-subsystem)
6. [Structured Reviews & Provenance-Based Authenticity](#6-structured-reviews--provenance-based-authenticity)
7. [Objective Comparison & Local Alternatives Engine](#7-objective-comparison--local-alternatives-engine)
8. [Leads & Structured Interaction Layer](#8-leads--structured-interaction-layer)
9. [Profile Quality & Data Freshness Tracking](#9-profile-quality--data-freshness-tracking)
10. [Lightweight Booking Requests & Immutable Price Snapshots](#10-lightweight-booking-requests--immutable-price-snapshots)
11. [Advertising as an Isolated Visibility Mechanism](#11-advertising-as-an-isolated-visibility-mechanism)
12. [Campaign State Machine & Lifecycle Rules](#12-campaign-state-machine--lifecycle-rules)
13. [Ad Eligibility & Deterministic Serving Engine](#13-ad-eligibility--deterministic-serving-engine)
14. [Atomic Budget Accounting & Spend Ledger](#14-atomic-budget-accounting--spend-ledger)
15. [Privacy Safeguards & Anti-Surveillance Guarantees](#15-privacy-safeguards--anti-surveillance-guarantees)
16. [Comprehensive API Reference](#16-comprehensive-api-reference)
17. [Automated Test Suite Verification (81 Tests Passed)](#17-automated-test-suite-verification-81-tests-passed)
18. [Future Milestones & Evolution Plan](#18-future-milestones--evolution-plan)

---

## 1. Executive Summary & Core Philosophy

Wakeru Local is a **trustworthy local travel discovery platform**. When a traveler visits an unfamiliar destination, Wakeru helps them discover genuine local businesses, stays, food, transport, rentals, guides, and experiences—especially smaller and family-run local businesses—while giving travelers factual information and authentic experiences to make their own decisions.

### Non-Negotiable Core Principle: Reality Over Promotion

```text
Advertising → Visibility
Master Data → Consistency
Verification → Evidence
Reviews     → Authentic Experience
Discovery   → Contextual Relevance
Trust       → Platform Integrity
```

**Advertising buys visibility; advertising can NEVER buy trust.**

- A vendor can pay to increase sponsored card impressions or feed placement.
- A vendor can **never** pay to fabricate reviews, inflate ratings, alter factual amenities, suppress legitimate negative feedback, or purchase verification badges.
- Every sponsored discovery card is explicitly tagged (`isSponsored: true`, `source: "sponsored"`).
- Sponsored listings preserve their real traveler ratings, unedited complaints, real verification signals, and factual attributes.

---

## 2. Architectural Isolation & Database Strategy

The platform maintains strict physical and logical database isolation:

```text
                           WAKERU BACKEND
                                 │
                 ┌───────────────┴───────────────┐
                 │                               │
           CORE PLATFORM                   WAKERU LOCAL
        (MongoDB Authoritative)       (Neon PostgreSQL Authoritative)
                 │                               │
          Users & Auth                    Vendors & Accounts
          Trips & Itineraries             Businesses & Locations
          Expenses & Splits               Universal Catalog (Services)
          Personal Finance                Canonical Master Data
          Offline Sync                    Trust & Verification
                                          Provenance-Based Reviews
                                          Leads & Interactions
                                          Lightweight Booking Requests
                                          Advertising Campaigns & Serving
                                          Atomic Budget Ledgers
```

### Key Isolation Invariants:

1. **Zero Cross-DB Foreign Keys**: MongoDB and Neon PostgreSQL never share database-level foreign keys. Integration occurs exclusively at the application boundary.
2. **Graceful Degradation**: If Neon PostgreSQL is offline or unreachable, Core TripSplit (expenses, trips, balances) continues functioning 100%. Discovery endpoints return degraded status without crashing the process.
3. **No Direct Client Connections**: Mobile Expo clients and Next.js frontend clients interact only with the backend Express REST APIs, never with Neon PostgreSQL directly.
4. **Zero Traveler PII in Advertising / Analytics**: Traveler IDs and phone numbers are SHA-256 hashed (`travelerHash`) before storage in reviews, leads, or booking requests.

---

## 3. Master Data / Single Source of Truth System

All vendor categories and services reference a centralized canonical Master Data registry.

> **Rule:** ONE REAL-WORLD CONCEPT = ONE CANONICAL MASTER RECORD.

```text
MasterCategory: amenity, cuisine, vehicle_type, language, property_type, service_type
MasterItem:     wifi, air_conditioning, kitchen, parking, automatic_transmission, veg, vegan
CategoryMasterItem: Strict mapping of which MasterItems are valid/default for a business category
BusinessMasterItem: Many-to-many relationship linking a business to MasterItem records
```

This prevents vocabulary fragmentation (e.g. `wifi`, `Free WiFi`, `wi-fi`, `AC`, `A/C`) and powers canonical search filtering, target selection, and side-by-side comparisons.

---

## 4. Database Models & Complete Prisma Schema

The Prisma schema (`prisma/local.schema.prisma`) defines 17 models:

1. **VendorAccount**: Vendor authentication, credentials, plan type, verified status.
2. **Business**: Core listing profile, geographic pin, completeness score, freshness timestamps (`lastVerifiedAt`, `lastPriceUpdatedAt`, `lastAvailabilityUpdatedAt`).
3. **BusinessService**: Universal multi-vertical catalog (rooms, tables, rentals, tours, activities) with `basePriceMinor` in paise.
4. **BusinessMedia**: Photos, covers, logos with alt text and sort order.
5. **BusinessOffer**: Consumer discounts and vouchers with validity windows and redemption instructions.
6. **BusinessVerification**: Multi-signal verification record (`phoneVerified`, `locationVerified`, `documentsVerified`, `trustSignals`).
7. **VerificationHistory**: Immutable audit trail of every verification status transition.
8. **VerificationDocument**: Uploaded verification credentials (`gst`, `trade_license`, `id_proof`, `utility_bill`).
9. **BusinessReview**: Multi-dimensional reviews preserving authentic provenance (`verified_booking`, `verified_service`, `verified_interaction`, `general`), vendor replies, and likes.
10. **ReviewReport**: Flagged review complaints and moderation status.
11. **BusinessLead**: Structured traveler interactions (`call`, `whatsapp`, `directions`, `enquiry`, `availability_request`) with CRM-light pipeline (`new` → `contacted` → `interested` → `converted` → `closed`).
12. **BookingRequest**: Direct availability and reservation requests capturing immutable historical `priceSnapshotMinor` and cancellation terms.
13. **AdCampaign**: Sponsored visibility campaigns with budgets, bids, billing models, and lifecycle states.
14. **CampaignTargetCity**: Coarse geographic campaign targeting.
15. **CampaignTargetCategory**: Business category targeting.
16. **CampaignTargetMasterItem**: Canonical amenity/feature targeting.
17. **AdEvent & AdSpendLedger**: Deduplicated impressions/clicks with atomic minor-unit spend transactions.

---

## 5. Trust & Multi-Signal Verification Subsystem

### Verification State Machine

```text
           ┌───────────┐
           │  PENDING  │
           └─────┬─────┘
                 │ (Vendor submits documents)
                 ▼
          ┌──────────────┐
          │ UNDER_REVIEW │◄────────┐
          └──────┬───────┘         │
                 │                 │ (Resubmission / Appeal)
        ┌────────┴────────┐        │
        ▼                 ▼        │
  ┌───────────┐     ┌───────────┐  │
  │ VERIFIED  │     │ REJECTED  ├──┘
  └─────┬─────┘     └───────────┘
        │ (Audit failure / Fraud)
        ▼
  ┌───────────┐
  │ SUSPENDED │
  └───────────┘
```

- **IDOR Enforced**: Only the authenticated vendor who owns the business can submit verification documents.
- **Mandatory Audit Reasons**: Rejections and suspensions strictly require a detailed audit reason (`VerificationAuditReasonRequiredError`).
- **Transparent Multi-Signal Badging**: Rather than displaying an arbitrary, opaque "trust score", Wakeru surfaces transparent verified signals:
  - Phone Verified
  - Location Coordinates Verified
  - Trade License / Legal Documents Verified
  - Physical On-Site Audit Completed

---

## 6. Structured Reviews & Provenance-Based Authenticity

### Category-Specific Review Dimensions

Reviews evaluate specific, actionable dimensions rather than just a 1-5 star rating:

- **Stay / Hotel / Homestay**: `cleanliness`, `location`, `value`, `accuracy`, `amenities`, `hostResponsiveness`.
- **Restaurant / Cafe**: `foodQuality`, `service`, `value`, `cleanliness`, `ambience`.
- **Rental / Transport**: `vehicleCondition`, `priceAccuracy`, `pickupExperience`, `support`.
- **Activity / Guide**: `guideKnowledge`, `safety`, `value`, `punctuality`, `experienceQuality`.

### Review Provenance Hierarchy

1. `verified_booking`: Linked to a confirmed, accepted `BookingRequest` completed through Wakeru.
2. `verified_service`: In-person verified service engagement.
3. `verified_interaction`: Direct traveler engagement (directions, WhatsApp, phone lead).
4. `general`: Community traveler review.

### Review Integrity & Anti-Fraud Rules

- **Anti-Self-Review**: Vendors cannot review their own businesses.
- **Duplicate Protection**: A traveler cannot post multiple reviews for the same business/service.
- **Sentiment Highlights**: Algorithmic extraction surfaces genuine positives ("Cleanliness", "Scenic views") and legitimate complaints ("Street noise", "Tight parking") without allowing vendors to suppress negative criticism.
- **Vendor Right of Reply**: Vendors can respond transparently to reviews; they cannot delete or alter ratings.

---

## 7. Objective Comparison & Local Alternatives Engine

The Local Comparison Engine (`/api/v1/advertisement/discover/businesses/compare?ids=id1,id2`) enables travelers to compare options side-by-side (e.g. Hotel vs Homestay vs 2BHK Villa, or Bike Rental A vs Bike Rental B):

```text
Attribute                      Grand Bay Hotel             Maria Quiet Homestay & 2BHK
────────────────────────────────────────────────────────────────────────────────────────
Starting Price                 ₹4500 /night                ₹2200 /night
Wakeru Verified Status         ✓                           ✓
Traveler Rating                4.6 ★ (120 experiences)     4.8 ★ (35 experiences)
Distance                       2.1 km                      3.4 km
Last Price Updated             2026-09-28                  2026-09-30
WiFi                           ✓                           ✓
Air Conditioning               ✓                           ✓
Kitchen Access                 ✗                           ✓
Swimming Pool                  ✓                           ✗
Free Parking                   ✓                           ✓
```

### Unbiased Policy

The system **never** creates an algorithmic "Winner" or "Best Option" badge. It presents factual records and verified evidence, letting travelers make informed choices.

---

## 8. Leads & Structured Interaction Layer

Travelers interact directly with local businesses through structured interaction channels:

- `call`: Direct phone inquiries.
- `whatsapp`: Direct chat inquiries.
- `directions`: Navigation and map routing.
- `enquiry`: General booking or date inquiries.
- `availability_request`: Specific inventory inquiries.

### Privacy-Preserving Traveler Context

Zero raw traveler PII is stored. Traveler IDs are SHA-256 hashed, and only coarse inquiry context (`destinationCity`, `dates`, `groupSize`, `enquiryNote`) is shared with the vendor.

### Vendor CRM-Light Pipeline

Vendors can manage inquiries through a lightweight status workflow:
`new` → `contacted` → `interested` → `converted` → `closed`

---

## 9. Profile Quality & Data Freshness Tracking

### Completeness Score (0-100%)

Computed transparently across 6 core criteria:

1. Business identity & verified coordinates (20%)
2. High-quality venue/service media (15%)
3. Services catalog configured (20%)
4. Transparent pricing published (15%)
5. Canonical amenities mapped from Master Data (15%)
6. Direct contact channels available (15%)

Missing items generate clear vendor action items (e.g. `+ Add opening hours`, `+ Publish starting price`).

### Freshness Timestamps

- `lastVerifiedAt`: Date of most recent platform verification review.
- `lastPriceUpdatedAt`: Date vendor confirmed or updated service prices.
- `lastAvailabilityUpdatedAt`: Date calendar/seasonal availability was refreshed.

---

## 10. Lightweight Booking Requests & Immutable Price Snapshots

Before introducing complex payment gateways or OTA systems, Wakeru implements a lightweight booking request loop:

```text
Traveler
   ↓ Selects Service & Dates (checkIn, checkOut, quantity)
Creates BookingRequest
   ↓ Captures Immutable priceSnapshotMinor in paise (e.g. 3 nights × ₹2500 = 750000 paise)
Vendor Receives Request
   ↓ Accepts or Declines with personal note
Traveler Receives Confirmation
   ↓ Eligible for Verified Experience Review
```

### Immutable Price Protection

When a request is submitted, the exact rate is permanently stored as `priceSnapshotMinor`. Even if the vendor later doubles their room price, the historical booking price record remains unchanged.

---

## 11. Advertising as an Isolated Visibility Mechanism

Advertising runs strictly as a promotional visibility overlay on top of organic discovery:

- Discovery pipeline retrieves organic candidates, retrieves eligible sponsored candidates, evaluates targeting and frequency caps, and interleaves sponsored cards into defined slots.
- Every sponsored card includes:
  - `isSponsored: true`
  - `source: "sponsored"`
  - `servingToken`: HMAC-SHA256 signed token preventing ad fraud.
- Advertising **cannot** alter rating scores, review text, or verification badges.

---

## 12. Campaign State Machine & Lifecycle Rules

Campaign lifecycle:
`draft` → `pending_review` → `active` ⇄ `paused` → `completed` | `rejected` | `expired` | `budget_exhausted`

- Daily and total budgets enforced in minor units (paise).
- Targeting supports city, business category, radius, and canonical Master Items.

---

## 13. Ad Eligibility & Deterministic Serving Engine

Eligibility evaluates:

1. Feature flag enabled (`ADS_SERVING_ENABLED`).
2. Campaign status is `active`.
3. Business status is `active` and `verified`.
4. Current time is within `startAt` and `endAt`.
5. Remaining total and daily budget > 0.
6. Placement and targeting criteria match.
7. Frequency caps not exceeded for the session.

---

## 14. Atomic Budget Accounting & Spend Ledger

- **Integer minor units (paise)**: Prevents floating point rounding errors (`₹5.00` = `500` paise).
- **Concurrency-Safe Atomic Transactions**: Spend deductions run inside atomic transactions preventing double-spending.
- **Immutable Ledger**: Every charge creates an `AdSpendLedger` record with unique idempotency key.

---

## 15. Privacy Safeguards & Anti-Surveillance Guarantees

1. Zero traveler PII (names, core user IDs, phone numbers) exposed to vendors.
2. Traveler identifiers hashed via SHA-256 (`travelerHash`).
3. Only coarse destination and category context passed into ad requests.
4. Vendor audit logs track all sensitive business mutations with hashed IPs.

---

## 16. Comprehensive API Reference

### Public Traveler Discovery & Interaction

- `GET /api/v1/advertisement/discover/businesses/nearby`: Geospatial discovery with interleaved sponsored cards.
- `GET /api/v1/advertisement/discover/businesses/destination`: Destination-based search.
- `GET /api/v1/advertisement/discover/businesses/:id`: Business profile, services, offers, and trust signals.
- `GET /api/v1/advertisement/discover/businesses/compare?ids=...`: Objective factual comparison matrix.
- `GET /api/v1/advertisement/discover/businesses/:id/reviews`: Paginated reviews with provenance.
- `GET /api/v1/advertisement/discover/businesses/:id/reviews/summary`: Dimensional averages and sentiment highlights.
- `POST /api/v1/advertisement/discover/businesses/:id/reviews`: Submit review (anti-self-review enforced).
- `POST /api/v1/advertisement/discover/reviews/:id/report`: Report suspicious or abusive review.
- `POST /api/v1/advertisement/discover/businesses/:id/interactions`: Record lead interaction (`call`, `whatsapp`, etc.).
- `POST /api/v1/advertisement/discover/businesses/:id/booking-requests`: Create booking request with price snapshot.
- `POST /api/v1/advertisement/discover/booking-requests/:id/cancel`: Cancel pending booking request.
- `POST /api/v1/advertisement/discover/events`: Track ad impression/click with HMAC verification.

### Vendor Portal

- `POST /api/v1/advertisement/vendor/register` & `POST /login`: Vendor authentication.
- `POST /api/v1/advertisement/vendor/businesses`: Register business profile.
- `GET /api/v1/advertisement/vendor/businesses/:id/completeness`: Profile quality score and checklist.
- `POST /api/v1/advertisement/vendor/businesses/:id/verification`: Submit verification audit request & documents.
- `GET /api/v1/advertisement/vendor/businesses/:id/verification`: Check verification audit status.
- `GET /api/v1/advertisement/vendor/businesses/:id/leads`: View inbound traveler leads.
- `PATCH /api/v1/advertisement/vendor/leads/:id/status`: Update lead pipeline status and notes.
- `GET /api/v1/advertisement/vendor/businesses/:id/booking-requests`: List booking requests.
- `PATCH /api/v1/advertisement/vendor/booking-requests/:id`: Accept or decline booking request.
- `POST /api/v1/advertisement/vendor/reviews/:id/reply`: Public vendor reply to traveler review.
- `POST /api/v1/advertisement/vendor/businesses/:id/campaigns`: Create advertising campaign.
- `GET /api/v1/advertisement/vendor/businesses/:id/analytics`: Performance analytics.

### Admin Operations

- `GET /api/v1/advertisement/admin/businesses`: List businesses for moderation.
- `PATCH /api/v1/advertisement/admin/businesses/:id/verify`: Quick verify/reject.
- `POST /api/v1/advertisement/admin/verifications/:id/review`: Comprehensive multi-signal verification audit.
- `PATCH /api/v1/advertisement/admin/campaigns/:id/review`: Approve/reject campaigns.
- `PATCH /api/v1/advertisement/admin/vendors/:id/suspend`: Suspend abusive vendors.

---

## 17. Automated Test Suite Verification (81 Tests Passed)

All 11 test suites run offline with clean mocks, zero external database locks, and zero test leakage:

| Test Suite                                  | Tests  | Result   | Focus                                                     |
| ------------------------------------------- | ------ | -------- | --------------------------------------------------------- |
| `ad-eligibility-and-serving.test.ts`        | 6      | PASS     | Ad eligibility, placement interleaving, frequency capping |
| `campaign.state-machine.test.ts`            | 8      | PASS     | Campaign transitions, budget checks, actor permissions    |
| `vendor-analytics-and-insights.test.ts`     | 6      | PASS     | Multi-dimensional analytics, privacy thresholds           |
| `master.isolation.test.ts`                  | 6      | PASS     | Master category & item rules, canonical mappings          |
| `ad-budget-accounting.test.ts`              | 6      | PASS     | Atomic paise deductions, idempotent billing               |
| `ad-tracking-and-tokens.test.ts`            | 6      | PASS     | HMAC token signing, 30s event deduplication               |
| `advertisement.isolation.test.ts`           | 12     | PASS     | Degraded DB handling, vendor IDOR ownership               |
| `local-comparison-and-alternatives.test.ts` | 5      | PASS     | Unbiased side-by-side matrices, amenity mapping           |
| `trust-and-verification.test.ts`            | 8      | PASS     | Multi-signal verification, state machine, audit logs      |
| `leads-and-booking-requests.test.ts`        | 8      | PASS     | Leads CRM, immutable price snapshots, booking flow        |
| `review-integrity-and-provenance.test.ts`   | 10     | PASS     | Anti-self-review, dimensions, sentiment extraction        |
| **TOTAL**                                   | **81** | **PASS** | **11 Test Suites, 81 Tests Passed (0 Failed)**            |

### Strict Compilation & Production Build

- `npx tsc --noEmit`: Exited with code `0` (Zero TypeScript errors).
- `npm run build`: Exited with code `0` (`dist/` compiled successfully).

---

## 18. Future Milestones & Evolution Plan

1. **Next.js Wakeru Local Web Portal**: A dedicated public web discovery portal communicating through the backend REST API for travelers and local business discovery.
2. **Direct Traveler Settlement & Payments**: Direct payments gateway integration for booking deposits and cancellation refunds, completely partitioned from advertising ledger accounts.
3. **Automated Data Quality & Refresh Nudges**: Proactive vendor reminders when prices or seasonal availability have not been updated for over 60 days.
4. **Offline Mobile Discovery Cache**: Destination caching within the Expo mobile app for travelers exploring remote locations with spotty cellular connectivity.
