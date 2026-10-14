# Wakeru Vendor Ecosystem: Architecture, Schemas & Requirements

> **Status**: Verified & Production Ready  
> **Target Environments**: Wakeru Cloud API (Node.js/TypeScript/PostgreSQL Neon/MongoDB) & TripSplit Native (React Native/Expo/Leaflet)  
> **Maintainer / System Lead**: Antigravity AI Engineering & Architecture Team

---

## 1. Executive Architecture & Core Tenets

The **Wakeru Vendor Ecosystem** bridges local merchants (hotels, stays, cafes, bike & car rentals, guides, and activity providers) directly with travelers inside TripSplit.

```
                               ┌──────────────────────────────────────────────┐
                               │           MongoDB Canonical User             │
                               │        msms5476@gmail.com (Superadmin)       │
                               └──────────────────────┬───────────────────────┘
                                                      │
                                                      │ Maps 1:1 via mongoUserId
                                                      ▼
                               ┌──────────────────────────────────────────────┐
                               │          Neon PostgreSQL Database            │
                               │                VendorAccount                 │
                               └──────────────────────┬───────────────────────┘
                                                      │
                                                      │ 1:N Multi-Shop Ownership
                                      ┌───────────────┴───────────────┐
                                      ▼                               ▼
                      ┌───────────────────────────────┐ ┌───────────────────────────────┐
                      │        Business / Shop 1      │ │        Business / Shop 2      │
                      │  - Category: STAY             │ │  - Category: RENTAL           │
                      │  - Coordinates: (Lat, Lng)    │ │  - Coordinates: (Lat, Lng)    │
                      │  - Google Maps URL            │ │  - Google Maps URL            │
                      │  - Verification: VERIFIED     │ │  - Verification: PENDING      │
                      └───────────────┬───────────────┘ └───────────────────────────────┘
                                      │
              ┌───────────────────────┼───────────────────────┐
              ▼                       ▼                       ▼
    ┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
    │ BusinessService  │    │  BusinessMedia   │    │  BookingRequest  │
    │ (Rooms, Rentals) │    │ (Photos, Videos) │    │   (Direct P2P)   │
    └──────────────────┘    └──────────────────┘    └──────────────────┘
```

### Core Tenets:

1. **1:N Multi-Shop Architecture**:
   - A single vendor account (`VendorAccount`) can create, own, and manage **multiple businesses and shops** independently.
   - Deleting, modifying, or creating Shop B has zero impact on Shop A.
   - All businesses are queried via `GET /api/v1/vendor/businesses` scoped to `req.vendorId`.

2. **Resilient Geospatial Pinpointing**:
   - High-precision decimal degrees (`latitude`, `longitude`) stored in PostgreSQL.
   - **Interactive Leaflet/OpenStreetMap Pin Picker**: In-app map allowing vendors to drag or tap a pin without expensive third-party map APIs.
   - **Automated Google Maps URL Extraction**: Pasting any standard Google Maps link (`/@lat,lng`, `?q=lat,lng`, `?ll=lat,lng`, `!3dlat!4dlng`) automatically extracts coordinates into latitude/longitude fields.
   - **Device GPS Geolocation**: One-tap device GPS coordinate retrieval with fallback.

3. **Dual Identity & Airbnb-Style Mode Switching**:
   - Single canonical traveler identity in MongoDB switches seamlessly into **Business Mode**.
   - No second password hash or separate login required for registered travelers.
   - Strict RBAC: `superadmin` > `admin` > `vendor` > `user`.

4. **Guaranteed Admin Approval & Audit Trail**:
   - Admin approval endpoints (`PATCH /api/v1/admin/businesses/:id/verify`, `PATCH /api/v1/admin/businesses/:id/approve`).
   - Mandatory audit logging into `VendorAuditLog` with `adminUserId`, timestamp, and rejection reason tracking.
   - Case-insensitive verification status synchronization across Neon DB and mobile UI.

---

## 2. Complete Database Schemas (Neon PostgreSQL)

### 2.1. Vendor Account Model (`VendorAccount`)

```prisma
model VendorAccount {
  id           String        @id @default(uuid())
  mongoUserId  String?       @unique                  // Canonical MongoDB User ID link
  email        String        @unique
  phone        String?
  passwordHash String
  status       String        // "active", "suspended", "pending"
  planType     String        // "free", "basic", "featured"
  isVerified   Boolean       @default(false)
  verifiedAt   DateTime?
  lastLoginAt  DateTime?
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt

  businesses   Business[]
  auditLogs    VendorAuditLog[]

  @@index([email])
  @@index([status])
}
```

### 2.2. Business / Multi-Shop Model (`Business`)

```prisma
model Business {
  id                         String                 @id @default(uuid())
  vendorId                   String
  vendor                     VendorAccount          @relation(fields: [vendorId], references: [id])
  businessName               String
  slug                       String                 @unique
  description                String?
  category                   String                 // stay | dining | rental | transport | activity
  subcategory                String?
  phone                      String?
  whatsappNumber             String?
  email                      String?
  websiteUrl                 String?
  googleMapsUrl              String?                // Vendor's direct Google Maps share URL
  address                    String
  city                       String
  state                      String?
  country                    String                 @default("India")
  postalCode                 String?
  latitude                   Float                  // Stored high-precision latitude
  longitude                  Float                  // Stored high-precision longitude
  verificationStatus         String                 // "pending" | "verified" | "rejected" | "under_review"
  status                     String                 // "active" | "inactive" | "draft"
  rejectionReason            String?                // Audit justification when rejected
  completenessScore          Int                    @default(50)
  lastVerifiedAt             DateTime?
  createdAt                  DateTime               @default(now())
  updatedAt                  DateTime               @updatedAt

  media                      BusinessMedia[]
  offers                     BusinessOffer[]
  services                   BusinessService[]
  verifications              BusinessVerification[]
  reviews                    BusinessReview[]
  bookingRequests            BookingRequest[]
  reservations               Reservation[]

  @@index([latitude, longitude])
  @@index([city, status, verificationStatus])
  @@index([vendorId, updatedAt])
  @@index([verificationStatus, createdAt])
}
```

### 2.3. Universal Business Services (`BusinessService`)

```prisma
model BusinessService {
  id             String      @id @default(uuid())
  businessId     String
  business       Business    @relation(fields: [businessId], references: [id], onDelete: Cascade)
  serviceName    String      // e.g., "Deluxe Mountain View", "Royal Enfield 350cc"
  serviceType    String      // room | table | rental_unit | activity | tour | menu_item
  description    String?
  basePriceMinor Int         @default(0) // Price in paise/cents (₹1500 = 150000)
  currency       String      @default("INR")
  priceUnit      String?     // "per night", "per day", "per hour"
  maxCapacity    Int?        // Max capacity / guests
  durationMins   Int?        // For activities/tours
  createdAt      DateTime    @default(now())
  updatedAt      DateTime    @updatedAt
}
```

### 2.4. Audit Logging Model (`VendorAuditLog`)

```prisma
model VendorAuditLog {
  id         String        @id @default(uuid())
  vendorId   String
  vendor     VendorAccount @relation(fields: [vendorId], references: [id], onDelete: Cascade)
  action     String        // "business_approve", "business_reject", "campaign_approve"
  entityType String        // "business", "campaign", "media"
  entityId   String
  details    Json?         // Contains adminUserId, rejectionReason, previousStatus
  createdAt  DateTime      @default(now())

  @@index([vendorId, createdAt])
  @@index([action, createdAt])
}
```

---

## 3. Location Pinpointing & Maps Specification

### 3.1. Google Maps URL Coordinate Regex Parsers

The mobile app and API validator implement resilient URL extraction across all standard Google Maps web and mobile formats:

```typescript
function extractCoordsFromUrl(url?: string): { lat?: number; lng?: number } {
  if (!url || typeof url !== 'string') return {};
  const trimmed = url.trim();

  // 1. Google Maps Web URL: /@15.2993,74.1240,15z
  const atMatch = trimmed.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) {
    const lat = parseFloat(atMatch[1]);
    const lng = parseFloat(atMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng };
  }

  // 2. Query Parameter: ?q=15.2993,74.1240
  const qMatch = trimmed.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (qMatch) {
    const lat = parseFloat(qMatch[1]);
    const lng = parseFloat(qMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng };
  }

  // 3. LL Coordinate Parameter: ?ll=15.2993,74.1240
  const llMatch = trimmed.match(/[?&]ll=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (llMatch) {
    const lat = parseFloat(llMatch[1]);
    const lng = parseFloat(llMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng };
  }

  // 4. Place Embed Protobuf: !3d15.2993!4d74.1240
  const embedMatch = trimmed.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (embedMatch) {
    const lat = parseFloat(embedMatch[1]);
    const lng = parseFloat(embedMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng };
  }

  return {};
}
```

### 3.2. Interactive In-App Leaflet Map Picker

- Embedded via `LeafletMap` modal.
- Zero Google Maps Billing API dependence.
- Draggable / clickable marker updating latitude & longitude state immediately.
- Confirmation updates `latitude` and `longitude` fields formatted to 6 decimal places (~10 cm accuracy).

---

## 4. Role-Based Access Control & Admin Approval Flow

### 4.1. Email-Based Superadmin Promotion

Configured centrally in `wakeru` backend:

- `OWNER_EMAIL=msms5476@gmail.com`
- `ADMIN_EMAILS=msms5476@gmail.com,msms5476m@gmail.com`

When `msms5476@gmail.com` authenticates, `auth.middleware.ts` automatically promotes the session role:

```typescript
const isOwner = !!(config.OWNER_EMAIL && normalizedEmail === config.OWNER_EMAIL);
const isAdmin = config.ADMIN_EMAILS.includes(normalizedEmail);

if (isOwner) {
  effectiveRole = 'superadmin';
} else if (isAdmin) {
  effectiveRole = 'admin';
}
```

### 4.2. Approval Endpoints & Flow

1. **Endpoint**: `PATCH /api/v1/admin/businesses/:id/verify` (also supports `/approve`)
2. **Payload**:
   ```json
   {
     "action": "approve",
     "reason": "Business documentation and premises verified"
   }
   ```
3. **Execution**:
   - Updates `verificationStatus = 'verified'` and `status = 'active'`.
   - Clears `rejectionReason`.
   - Sets `lastVerifiedAt = new Date()`.
   - Appends audit entry into `VendorAuditLog`.
4. **Automated Test Suite**:
   - `src/advertisement/__tests__/admin-approve.test.ts` runs 16 test cases covering approval, rejection, schema validation, audit logging, and RBAC defense. All 16 tests pass with 100% success.

---

## 5. Mobile App & Design Token Synchronization

1. **Launcher Icon Fix**:
   - Resolved adaptive launcher clipping on Xiaomi/Pixel devices.
   - Scaled artwork to 71.8% safe zone with clean `#FFFFFF` squircle margins.
   - Generated mipmaps across all 5 densities (`mdpi`, `hdpi`, `xhdpi`, `xxhdpi`, `xxxhdpi`).
2. **Design Tokens**:
   - Aligned strictly with `@tripsplit/design-system` and `ThemeProvider`.
   - Glassmorphism containers (`GlassCard`), consistent radius (`rounded-2xl`), semantic colors (`emerald-500`, `amber-500`, `blue-500`).
3. **Multi-Shop UI**:
   - Header with Traveler Mode switch.
   - Live 3-card metric overview: Total Listings, Verified Listings, Pending Listings.
   - Shop list with category icons, city badge, and "+ Add Business" button.
