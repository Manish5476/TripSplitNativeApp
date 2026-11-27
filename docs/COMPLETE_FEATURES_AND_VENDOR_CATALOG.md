# 🌴 TripSplit × Wakeru Platform: Complete Feature Catalog & Vendor Module Specification

> **A Unified Specification of All Implemented Features across Traveler, Vendor/Host Commerce, and Platform Operations**  
> _Ready for direct copy-paste into landing pages, marketing brochures, feature documentation, and investor pitch decks._

---

## 📑 Table of Contents

1. [Platform Vision & Core Pillars](#1-platform-vision--core-pillars)
2. [🏨 Complete Vendor & Host Commerce Platform (Deep Dive)](#2--complete-vendor--host-commerce-platform-deep-dive)
   - [2.1 Business Registration & Category Taxonomies](#21-business-registration--category-taxonomies)
   - [2.2 Geolocation Engine & Device GPS Capture](#22-geolocation-engine--device-gps-capture)
   - [2.3 Multi-Tiered Services & Group Pricing Architecture](#23-multi-tiered-services--group-pricing-architecture)
   - [2.4 Photo Gallery & Media Moderation Queue](#24-photo-gallery--media-moderation-queue)
   - [2.5 Booking Requests Lifecycle & Decline Presets](#25-booking-requests-lifecycle--decline-presets)
   - [2.6 IoT Digital Smart Key & Automated Pass Distribution](#26-iot-digital-smart-key--automated-pass-distribution)
   - [2.7 Traveler CRM Leads & Direct WhatsApp Triggers](#27-traveler-crm-leads--direct-whatsapp-triggers)
   - [2.8 Flash Offers & Group Promo Campaigns](#28-flash-offers--group-promo-campaigns)
   - [2.9 Verified Guest Reviews & Owner Response Composer](#29-verified-guest-reviews--owner-response-composer)
   - [2.10 Performance Funnel Analytics & Conversion Metrics](#210-performance-funnel-analytics--conversion-metrics)
3. [🧳 Traveler & Group Trip Hub Features (TripSplit)](#3--traveler--group-trip-hub-features-tripsplit)
   - [3.1 Greedy Min-Cash-Flow Debt Simplification Engine](#31-greedy-min-cash-flow-debt-simplification-engine)
   - [3.2 1-Click WhatsApp Settlement Ledger](#32-1-click-whatsapp-settlement-ledger)
   - [3.3 AI Receipt OCR Bill Scanner & Line-Item Splitter](#33-ai-receipt-ocr-bill-scanner--line-item-splitter)
   - [3.4 Day-by-Day Expedition Schedule & Packing Checklist](#34-day-by-day-expedition-schedule--packing-checklist)
   - [3.5 Multi-Currency Converter & Live Budget Health](#35-multi-currency-converter--live-budget-health)
   - [3.6 Discover Directory & Side-by-Side Comparison Matrix](#36-discover-directory--side-by-side-comparison-matrix)
4. [🛡️ Platform Operations & Admin Console](#4-️-platform-operations--admin-console)
5. [🔐 Security, Signed Token Auth & REST API Directory (All 25 Endpoints)](#5--security-signed-token-auth--rest-api-directory-all-25-endpoints)
6. [🧪 Quality Assurance, Test Coverage & Responsiveness](#6--quality-assurance-test-coverage--responsiveness)

---

## 1. Platform Vision & Core Pillars

**TripSplit × Wakeru** bridges two interconnected ecosystems:

1. **TripSplit (Traveler Autonomous Portal)**: Empowers group travelers with algorithmic debt simplification, real-time receipt scanning, day-by-day expedition scheduling, and keyless digital pass access.
2. **Wakeru Local (Host & Merchant Portal)**: Equips boutique villas, beach resorts, dining lounges, and local adventure operators with tools to capture high-intent traveler leads, automate IoT smart locks, manage group bookings, and run localized ad campaigns.

---

## 2. 🏨 Complete Vendor & Host Commerce Platform (Deep Dive)

_Use the following sections directly on your Vendor Landing Page (`/for-hosts` or `/vendor-landing`) to showcase host capabilities._

### 2.1 Business Registration & Category Taxonomies

- **Multi-Property Dashboard**: Single vendor account can manage multiple properties (e.g. villas, seaside bistros, scuba dive schools) from one central command center.
- **Curated Category Taxonomies**:
  - 🏨 **Stays & Luxury Villas**: Multi-bedroom private sanctuaries, heritage havelis, and beach estates.
  - 🍽️ **Dining & Beach Clubs**: Seafood tavernas, clifftop sundowner lounges, and private dining chefs.
  - 🏄 **Adventures & Expeditions**: Scuba diving excursions, jungle treks, and catamaran charters.
  - 🍹 **Nightlife & Lounges**: Sunset beach clubs, cocktail lounges, and rooftop venues.
  - 🧘 **Wellness & Culture**: Ayurvedic spas, yoga retreats, and heritage artisan workshops.
- **Verification Workflow**: Partners submit business registration certificates, GSTIN, and health licenses, which are reviewed by platform moderators with clear verification badges (`VERIFIED`, `PENDING`, `REJECTED`).

### 2.2 Geolocation Engine & Device GPS Capture

- **1-Click Device GPS Capture**: Hosts standing at their property can click **"📍 Capture Current Device GPS"** to automatically pull real-time latitude and longitude coordinates via the browser's native `navigator.geolocation` API with high-accuracy GPS triangulation.
- **Google Maps Synchronization**: Generates dynamic Google Maps and Apple Maps directions links directly from coordinates.
- **Interactive Location Map Cards**: Renders coordinates on interactive map previews with custom landmark tags and pinpoints.

### 2.3 Multi-Tiered Services & Group Pricing Architecture

- **Flexible Pricing Models**:
  - Fixed Nightly Rates (e.g. ₹24,000 / night for full 4-bedroom villa).
  - Per-Person Group Packages (e.g. ₹3,500 / person for Goan seafood BBQ & tasting).
  - Hourly / Session Charters (e.g. ₹6,000 / hour for private sunset boat tour).
- **Service Attributes & Amenities**:
  - Capacity constraints (minimum and maximum party sizes).
  - Included amenities (Private Plunge Pool, 5G Wi-Fi, In-House Chef, Central AC, Direct Ocean Access, Valet Parking).
  - Instant availability toggle (mark services active or temporarily closed for seasonal maintenance).

### 2.4 Photo Gallery & Media Moderation Queue

- **High-Definition Visual Showcases**: Dedicated upload queue for property exterior, interior suites, pool decks, and dining menus.
- **Cover Image Selection**: One-tap designation of the hero photo featured across traveler search listings.
- **Moderation Tracking**: Transparent badge display of content approval states (`APPROVED`, `IN_REVIEW`, `REJECTED`).

### 2.5 Booking Requests Lifecycle & Decline Presets

- **Real-Time Booking State Machine**: Transitions cleanly across `REQUESTED` → `ACCEPTED` → `DECLINED` → `CANCELLED` → `COMPLETED`.
- **Status Filter Tabs**: Real-time counter pills showing pending count, accepted total, and declined archives.
- **1-Click Acceptance**: Approving a booking instantly converts it into a confirmed reservation, records an audit log trace, and generates an IoT smart lock voucher.
- **Smart Decline Modal with Industry Presets**:
  - Rather than generic cancellations, hosts can select one of 4 predefined reasons:
    1. _"Fully booked for this date/time"_
    2. _"Property undergoing seasonal maintenance/renovation"_
    3. _"Party size exceeds maximum allowed capacity"_
    4. _"Custom / Other reason (with written note)"_
  - Rejection reasons are stored and communicated to the traveler with recommendations for alternate dates.

### 2.6 IoT Digital Smart Key & Automated Pass Distribution

- **Keyless Check-In Generation**: Automatically creates a secure digital check-in voucher upon booking confirmation.
- **6-Digit Access PIN**: Deterministic PIN code for physical keypad entry locks (e.g. Yale, August, Tuya).
- **Wi-Fi Network Credentials**: Displays SSID and password with a **1-click copy** button so travelers have immediate internet connectivity upon arrival.
- **NFC Tap-to-Unlock Simulation**: Interactive digital key card with animated unlock states and haptic door strike simulations.
- **Validity Windows**: Strict `validFrom` and `validTo` check-in/check-out timestamps that expire access automatically.

### 2.7 Traveler CRM Leads & Direct WhatsApp Triggers

- **Inbound Lead Capture**: Aggregates high-intent traveler inquiries submitted via Discover listings, price calculations, and social campaigns.
- **Traveler Metadata**: Displays lead name, phone number, email, desired dates, group party size, and custom special requests.
- **Lead Temperature Tagging**: Categorizes prospects into `HOT`, `WARM`, and `CONTACTED`.
- **Instant WhatsApp Link Generator**: One-click **"💬 Chat on WhatsApp"** button dynamically opens `https://wa.me/<phone>?text=...` with a polite, pre-formatted greeting referencing the property name and requested travel dates.

### 2.8 Flash Offers & Group Promo Campaigns

- **Special Deal Constructor**: Create targeted promotions with percentage discounts or flat price reductions.
- **Visual Deal Badges**: Prominently highlights _"20% Early Bird Discount"_ or _"Free Airport Transfer"_ on the public discover card.
- **Validity Controls**: Automated start and end expiry dates to create booking urgency.

### 2.9 Verified Guest Reviews & Owner Response Composer

- **Verified Booking Provenance**: Only guests with confirmed reservation passes (`VERIFIED_BOOKING`) can submit authentic reviews.
- **Category Highlight Tags**: Travelers tag specific features (_"Spotless & Clean"_, _"Stunning Sunset Deck"_, _"Private Plunge Pool"_, _"Fast 5G Wi-Fi"_).
- **Owner Response Composer**: Hosts can draft and publish official management replies directly beneath traveler feedback.

### 2.10 Performance Funnel Analytics & Conversion Metrics

- **Dynamic Timeframe Switcher**: Toggle metrics across **Last 30 Days** and **Last 3 Months**.
- **Top-Line KPI Cards**:
  - Total Catalog Views
  - Unique Visitors
  - Direct Lead Inquiries
  - Confirmed Reservations
  - Total Gross Booking Value (GMV in INR)
- **5-Stage Conversion Funnel**:
  1. `Catalog Views` (100% baseline)
  2. `Property Detail Opened` (Drop-off % tracking)
  3. `Price Calculator Checked` (High-intent engagement)
  4. `Booking Request Submitted` (Checkout conversion)
  5. `Confirmed & Key Issued` (Final realized revenue)

---

## 3. 🧳 Traveler & Group Trip Hub Features (TripSplit)

_Use the following sections on your Traveler Landing Page to highlight group travel capabilities._

### 3.1 Greedy Min-Cash-Flow Debt Simplification Engine

- **Algorithmic Graph Reduction**: Eliminates complex webs of circular debts within travel groups.
  - _Example_: In a group of 5 friends where each member paid for different meals, transport, and villa rentals, standard splitting requires 10+ confusing transactions. TripSplit’s greedy recursive algorithm reduces this to **just 2 or 3 minimal direct payments**.
- **Net Balance Accounting**: Tracks each companion's exact net standing (`Owed Money` vs `Owes Money`).

### 3.2 1-Click WhatsApp Settlement Ledger

- **Formatted WhatsApp Share**: Generates clean, formatted settlement summaries:
  ```text
  🌴 Goa Coastal Retreat — Settlement Ledger
  ━━━━━━━━━━━━━━━━━━━━━━
  💰 Total Spent: ₹85,000 | 4 Companions

  📋 Simplified Payments:
  • Rohan Sharma ➔ Alex Traveler: ₹14,250
  • Elena Rostova ➔ Vikram Joshi: ₹8,500

  ✅ All group debts settled via TripSplit!
  ```
- **One-Tap Clipboard Copy**: Automatically copies the ledger to the user's clipboard and provides a direct WhatsApp share trigger.

### 3.3 AI Receipt OCR Bill Scanner & Line-Item Splitter

- **4-Stage Visual Recognition Simulation**:
  1. Contrast Enhancement & Edge Detection
  2. OCR Text Extraction Engine
  3. Dish Name & Price Parsing
  4. Grand Total & Tax Verification
- **Dish-by-Dish Assignment**: Individual line items can be assigned to one, several, or all companions by tapping avatar chips.
- **Proportional Tax & Tip Allocation**: Automatically divides service charges, GST, and tips proportionally based on each person's consumed subtotal.

### 3.4 Day-by-Day Expedition Schedule & Packing Checklist

- **Daily Timeline Planner**: Organizes each day into 4 clean segments:
  - 🌅 **Morning**: Breakfast, sunrise walks, dive pickups.
  - ☀️ **Afternoon**: Beach clubs, cultural tours, lunch.
  - 🌇 **Sunset**: Clifftop sundowners, happy hours, cruises.
  - 🌙 **Stay**: Recommended villa or resort for the evening.
- **Group Packing Checklist**:
  - Categorized checklist (Clothing, Documents, Electronics, Toiletries, Medical, Other).
  - Companion assignment (e.g. assigning "First Aid Kit" to Alex, "DSLR Camera" to Rohan).
  - Real-time packing progress bar (0% to 100% completed).

### 3.5 Multi-Currency Converter & Live Budget Health

- **Live Multi-Currency Conversion**: Instant conversion between **INR, USD, EUR, GBP, JPY, AED, and THB**.
- **Budget Health Gauge**: Real-time progress bar displaying total group budget, actual spend, percentage consumed, and budget surplus/deficit alerts.

### 3.6 Discover Directory & Side-by-Side Comparison Matrix

- **Fuzzy Search & Filters**: Search venues by name, city, category, or amenities.
- **Side-by-Side Comparison Matrix**: Compares up to 4 selected venues across price, capacity, ratings, and amenity checklists in a unified comparison table.
- **Saved Wishlist**: 1-click heart bookmarks saved offline in `localStorage` for instant retrieval.

---

## 4. 🛡️ Platform Operations & Admin Console

_For platform operators, investors, and trust & safety teams._

- **Platform KPI Overview**: Real-time counters of registered partners, verified vendors, pending media items, and total booking volume.
- **Partner Verification Queue**: Inspect business licenses, tax certificates, and property addresses with 1-click **Approve** or **Reject** decisions.
- **Regional Demand Velocity Intelligence**:
  - Tracking top search hubs (Goa, Manali & Kasol, Jaipur & Udaipur, Pondicherry, Munnar & Wayanad).
  - Search volume growth rates (`+28.4%`), average group party size (`5.4 travelers`), and typical booking advance windows (`14-21 days`).
- **Immutable System Audit Logs**: Chronological security event logs capturing actions (`BOOKING_ACCEPT`, `EXPENSE_CREATE`, `KYC_SUBMIT`, `VERIFICATION_APPROVED`) with actor IDs and timestamps.

---

## 5. 🔐 Security, Signed Token Auth & REST API Directory (All 25 Endpoints)

All 25 REST APIs are live, type-safe, and secured with **signed Bearer tokens** and **Role-Based Access Control (RBAC)**:

|   #    | Endpoint                                   |     Method     |    Role Guard     | Domain                                                 |
| :----: | :----------------------------------------- | :------------: | :---------------: | :----------------------------------------------------- |
| **1**  | `/api/v1/auth/login`                       |     `POST`     |      Public       | Issues signed JWT token with role claims & permissions |
| **2**  | `/api/v1/auth/me`                          |     `GET`      |   Authenticated   | Validates Bearer token & decodes user claims           |
| **3**  | `/api/v1/trips`                            |     `GET`      | Traveler / Admin  | Lists user trips with budget stats                     |
| **4**  | `/api/v1/trips`                            |     `POST`     | Traveler / Admin  | Creates trip & generates automated invite code         |
| **5**  | `/api/v1/trips/[id]`                       |     `GET`      |      Members      | Loads trip hub, companions, and itinerary              |
| **6**  | `/api/v1/trips/[id]`                       |    `PATCH`     |      Members      | Updates itinerary timeline & packing checklist         |
| **7**  | `/api/v1/trips/[id]`                       |    `DELETE`    |   Owner / Admin   | Removes a trip                                         |
| **8**  | `/api/v1/trips/[id]/expenses`              |     `GET`      |      Members      | Returns expenses with category breakdown               |
| **9**  | `/api/v1/trips/[id]/expenses`              |     `POST`     |      Members      | Logs itemized receipt & updates trip spent base        |
| **10** | `/api/v1/expenses/[id]`                    |    `DELETE`    |   Payer / Admin   | Deletes expense & adjusts budget health                |
| **11** | `/api/v1/trips/[id]/settlements`           |     `GET`      |      Members      | **Server runs Greedy Min-Cash-Flow algorithm**         |
| **12** | `/api/v1/discover`                         |     `GET`      |      Public       | Catalog of verified stays & dining with filters        |
| **13** | `/api/v1/discover/[id]`                    |     `GET`      |      Public       | Property details, media, services & reviews            |
| **14** | `/api/v1/discover/businesses/[id]/reviews` |     `POST`     |  Verified Guest   | Submits star rating & updates venue average            |
| **15** | `/api/v1/bookings`                         | `GET`, `POST`  | Traveler / Admin  | Submits and lists reservation inquiries                |
| **16** | `/api/v1/reservations/[id]`                |     `GET`      | Traveler / Vendor | **Generates Digital Smart Key pass, PIN & Wi-Fi**      |
| **17** | `/api/v1/vendor/me`                        | `GET`, `PATCH` |  Vendor / Admin   | Host profile, payout UPI & contact info                |
| **18** | `/api/v1/vendor/businesses`                | `GET`, `POST`  |  Vendor / Admin   | Host property portfolio management                     |
| **19** | `/api/v1/vendor/businesses/[id]`           | `GET`, `PATCH` |  Vendor / Admin   | Property details & **device GPS coordinate update**    |
| **20** | `/api/v1/vendor/businesses/[id]/bookings`  |     `GET`      |  Vendor / Admin   | Booking inquiries queue                                |
| **21** | `/api/v1/vendor/bookings/[id]/accept`      |     `POST`     |  Vendor / Admin   | Accepts booking & issues IoT smart key pass            |
| **22** | `/api/v1/vendor/bookings/[id]/decline`     |     `POST`     |  Vendor / Admin   | Declines booking with reason preset                    |
| **23** | `/api/v1/vendor/businesses/[id]/leads`     |     `GET`      |  Vendor / Admin   | Traveler CRM leads with WhatsApp link trigger          |
| **24** | `/api/v1/vendor/businesses/[id]/analytics` |     `GET`      |  Vendor / Admin   | 30-day conversion funnel & traffic analytics           |
| **25** | `/api/v1/admin/overview`                   |     `GET`      |  **ADMIN only**   | Platform operational KPIs & GMV counters               |
| **26** | `/api/v1/admin/businesses`                 |     `GET`      |  **ADMIN only**   | Partner verification queue                             |
| **27** | `/api/v1/admin/businesses/[id]/verify`     |     `POST`     |  **ADMIN only**   | Approves or rejects partner listing                    |
| **28** | `/api/v1/admin/demand`                     |     `GET`      |  **ADMIN only**   | Regional search momentum & travel velocity             |
| **29** | `/api/v1/admin/audit-logs`                 |     `GET`      |  **ADMIN only**   | Immutable compliance audit trail                       |
| **30** | `/api/v1/admin/vendors`                    |     `GET`      |  **ADMIN only**   | Registered partner directory                           |
| **31** | `/api/v1/master/categories`                |     `GET`      |      Public       | Master taxonomy categories                             |
| **32** | `/api/v1/master/amenities`                 |     `GET`      |      Public       | Verified amenities catalog                             |
| **33** | `/api/v1/master/destinations`              |     `GET`      |      Public       | Regional destination hubs                              |

---

## 6. 🧪 Quality Assurance, Test Coverage & Responsiveness

- **Playwright Test Suite**: **34/34 tests passing (100% green)** in 17.7s.
- **Production Build**: **34/34 routes** compiled with **0 TypeScript errors** via Next.js Turbopack.
- **Device Viewport Responsiveness**: Verified with 0 horizontal overflow (`scrollWidth === clientWidth`) across:
  - Mobile (iPhone SE — 375px)
  - Mobile (iPhone 14/15 — 390px)
  - Tablet (iPad — 768px)
  - Desktop (1280px+)
- **SSR Hydration Integrity**: Fully compatible with React 19 `useId()` deterministic SSR hydration.
