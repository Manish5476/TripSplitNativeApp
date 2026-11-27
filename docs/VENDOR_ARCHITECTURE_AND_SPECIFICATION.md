# Wakeru Vendor Architecture & Specification

> **Version**: 2.4.0  
> **Status**: Production Grade  
> **Target Platforms**: Wakeru Cloud API (Node.js/TypeScript/Postgres Neon/MongoDB) & Wakeru Mobile (React Native/Expo/Leaflet)  
> **Author/Maintainer**: Lead Systems Architect

---

## 1. Executive Summary & Core Philosophy

The **Wakeru Vendor Ecosystem** empowers local merchants (hotels, home stays, cafes, bike rentals, cab services, and activity guides) to connect natively with travelers using the Wakeru travel-planning platform.

### Key Architectural Pillars:

1. **Multi-Shop Ownership (1:N Vendor Model)**:
   - A single vendor account (`VendorAccount`) can register, own, and independently operate **unlimited shops/businesses** (`Business[]`).
   - Each business has its own distinct geo-location, category, operating hours, media gallery, inventory, offers, and booking lifecycle.
2. **Flexible & Resilient Location Pinpointing**:
   - Built-in OpenStreetMap (OSM) + Leaflet interactive map picker requiring **zero external paid API keys**.
   - Automatic coordinate extraction from pasted **Google Maps URLs** (`/@lat,lng`, `?q=lat,lng`, `?ll=lat,lng`, `!3dlat!4dlng`).
   - Accurate GPS coordinate storage (`latitude`, `longitude`) in high-precision floating point format.
   - Deep-linking for travelers to open real-time turn-by-turn navigation directly via Google Maps or in-app maps.
3. **Single Identity Switch (Airbnb / Meta Style)**:
   - A traveler user in MongoDB can activate and switch into **Business Mode** with zero friction.
   - Dual-mode JWT authentication allows the same user session to authenticate both as a consumer traveler and a verified merchant without re-logging in.
4. **Hierarchical RBAC & Marketplace Integrity**:
   - Strict 4-tier Role-Based Access Control: `superadmin` > `admin` > `vendor` > `user`.
   - Admin audit trail, mandatory verification rejection reasoning (`rejectionReason`), and real-time business status tracking (`draft`, `pending`, `verified`, `rejected`, `suspended`).

---

## 2. Multi-Shop Entity Architecture

```mermaid
erDiagram
    User ||--o| VendorAccount : "activates/maps to"
    VendorAccount ||--o{ Business : "owns (1:N multi-shop)"
    Business ||--o{ BusinessMedia : "contains"
    Business ||--o{ BusinessOffer : "promotes"
    Business ||--o{ BusinessService : "provides"
    Business ||--o{ BookingRequest : "receives"
    Business ||--o{ LocalReservation : "fulfills"
    Business ||--o{ BusinessReview : "attracts"
    Business ||--o{ AdCampaign : "launches"
    AdCampaign ||--o{ AdEvent : "generates"
```

### 1-to-N Relationship Rule:

- In PostgreSQL Neon DB, `VendorAccount.id` is the primary foreign key on `Business.vendorId`.
- Querying `GET /api/v1/vendor/businesses` automatically queries `localPrisma.business.findMany({ where: { vendorId: req.vendorId } })`.
- Each business functions independently:
  - Deleting or editing Shop A has zero operational or analytics impact on Shop B.
  - Analytics and ad spend are isolated per business (`businessId`).

---

## 3. Complete Database Schemas

### 3.1. PostgreSQL Neon Database (`prisma/local.schema.prisma`)

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
  output   = "../node_modules/@prisma/local-client"
}

// -------------------------------------------------------------
// 1. Vendor Account (The Identity Hub)
// -------------------------------------------------------------
model VendorAccount {
  id           String        @id @default(uuid())
  email        String        @unique
  phone        String?
  passwordHash String
  status       String        @default("active") // "active", "suspended", "pending"
  planType     String        @default("free")   // "free", "pro", "enterprise"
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

// -------------------------------------------------------------
// 2. Business / Shop (Multi-Shop Node)
// -------------------------------------------------------------
model Business {
  id                 String               @id @default(uuid())
  vendorId           String
  vendor             VendorAccount        @relation(fields: [vendorId], references: [id], onDelete: Cascade)

  businessName       String
  slug               String               @unique
  description        String?
  category           String               // "stay", "restaurant", "rental", "activity", "transport"
  subcategory        String?

  phone              String?
  whatsappNumber     String?
  email              String?
  websiteUrl         String?
  googleMapsUrl      String?              // Direct Google Maps web/app URL

  address            String
  city               String
  state              String?
  country            String               @default("India")
  postalCode         String?

  latitude           Float                @default(0) // WGS 84 (-90.0 to +90.0)
  longitude          Float                @default(0) // WGS 84 (-180.0 to +180.0)

  status             String               @default("draft") // "draft", "active", "suspended", "closed"
  verificationStatus String               @default("pending") // "pending", "verified", "rejected", "revoked"
  rejectionReason    String?              // Explicit reason if admin rejected
  verifiedAt         DateTime?
  lastVerifiedAt     DateTime?

  rating             Float                @default(0)
  reviewCount        Int                  @default(0)

  createdAt          DateTime             @default(now())
  updatedAt          DateTime             @updatedAt

  media              BusinessMedia[]
  offers             BusinessOffer[]
  services           BusinessService[]
  bookingRequests    BookingRequest[]
  reservations       LocalReservation[]
  reviews            BusinessReview[]
  campaigns          AdCampaign[]
  events             AdEvent[]
  verifications      BusinessVerification[]
  masterItems        BusinessMasterItem[]

  @@index([vendorId])
  @@index([category])
  @@index([city])
  @@index([verificationStatus])
  @@index([latitude, longitude])
}

// -------------------------------------------------------------
// 3. Media Gallery (Photos, Menus, Documents)
// -------------------------------------------------------------
model BusinessMedia {
  id               String    @id @default(uuid())
  businessId       String
  business         Business  @relation(fields: [businessId], references: [id], onDelete: Cascade)
  url              String
  mediaType        String    @default("image") // "image", "logo", "cover", "document"
  altText          String?
  sortOrder        Int       @default(0)
  moderationStatus String    @default("PENDING") // "PENDING", "APPROVED", "REJECTED"
  rejectionReason  String?
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt

  @@index([businessId])
  @@index([moderationStatus])
}

// -------------------------------------------------------------
// 4. Verification History & Trust Signals
// -------------------------------------------------------------
model BusinessVerification {
  id             String    @id @default(uuid())
  businessId     String
  business       Business  @relation(fields: [businessId], references: [id], onDelete: Cascade)
  reviewerId     String?
  status         String    @default("PENDING") // "PENDING", "VERIFIED", "REJECTED"
  rejectionReason String?
  notes          String?
  documentsJson  String?   // JSON array of verified document URLs
  verifiedAt     DateTime?
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  @@index([businessId])
}

// -------------------------------------------------------------
// 5. Booking Requests & Price Lock Snapshots
// -------------------------------------------------------------
model BookingRequest {
  id                  String             @id @default(uuid())
  bookingReference    String             @unique
  businessId          String
  business            Business           @relation(fields: [businessId], references: [id], onDelete: Cascade)
  serviceId           String?
  service             BusinessService?   @relation(fields: [serviceId], references: [id])
  travelerHash        String
  travelerName        String?
  travelerPhone       String?
  travelerEmail       String?
  bookingDate         DateTime
  guestCount          Int                @default(1)
  priceSnapshotMinor  Int
  currency            String             @default("INR")
  status              String             @default("REQUESTED") // "REQUESTED", "ACCEPTED", "DECLINED", "CANCELLED"
  vendorNote          String?
  notes               String?
  createdAt           DateTime           @default(now())
  updatedAt           DateTime           @updatedAt

  reservations        LocalReservation[]

  @@index([businessId])
  @@index([status])
}
```

### 3.2. MongoDB Identity Schema (`src/modules/auth/user.schema.ts`)

```typescript
export type UserRole = 'traveler' | 'vendor' | 'admin' | 'superadmin';

export interface IUserDocument extends Document {
  email: string;
  passwordHash: string;
  name: string;
  phoneNumber?: string;
  role: UserRole;
  isEmailVerified: boolean;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 4. API Endpoints Reference

### 4.1. Vendor Authentication & Seamless Switch

| Method | Endpoint                  | Auth         | Purpose                                          |
| :----- | :------------------------ | :----------- | :----------------------------------------------- |
| `GET`  | `/api/v1/vendor/session`  | User Token   | Checks if traveler has an active vendor account  |
| `POST` | `/api/v1/vendor/onboard`  | User Token   | Activates Business Mode and links email          |
| `POST` | `/api/v1/vendor/register` | Public       | Registers standalone vendor credentials          |
| `POST` | `/api/v1/vendor/login`    | Public       | Vendor email/password login returning vendor JWT |
| `GET`  | `/api/v1/vendor/me`       | Vendor Token | Retrieves current vendor profile & plan          |

### 4.2. Multi-Shop Management (1:N)

| Method | Endpoint                                     | Auth            | Purpose                                               |
| :----- | :------------------------------------------- | :-------------- | :---------------------------------------------------- |
| `POST` | `/api/v1/vendor/businesses`                  | Verified Vendor | Creates a new shop/listing under the vendor           |
| `GET`  | `/api/v1/vendor/businesses`                  | Vendor Token    | Returns all shops owned by the vendor                 |
| `GET`  | `/api/v1/vendor/businesses/:id`              | Vendor Token    | Retrieves individual shop details                     |
| `PUT`  | `/api/v1/vendor/businesses/:id`              | Vendor Token    | Updates shop details, coordinates, or Google Maps URL |
| `GET`  | `/api/v1/vendor/businesses/:id/completeness` | Vendor Token    | Returns profile completeness scorecard (%)            |
| `POST` | `/api/v1/vendor/businesses/:id/verification` | Vendor Token    | Requests review & verification by admin               |

### 4.3. Admin & Superadmin Approvals

| Method  | Endpoint                               | Auth             | Purpose                                            |
| :------ | :------------------------------------- | :--------------- | :------------------------------------------------- |
| `GET`   | `/api/v1/admin/businesses`             | Admin/Superadmin | Lists all businesses with filter by status         |
| `PATCH` | `/api/v1/admin/businesses/:id/approve` | Admin/Superadmin | Flexible approve/reject with rejection reason      |
| `PATCH` | `/api/v1/admin/businesses/:id/verify`  | Admin/Superadmin | Formal verification status update                  |
| `POST`  | `/api/v1/admin/businesses/:id/approve` | Admin/Superadmin | Alternative POST endpoint for legacy compatibility |

---

## 5. Location & Map Architecture

### 5.1. Coordinate System

- **Datum**: WGS 84 (World Geodetic System 1984).
- **Latitude Range**: `-90.0` to `+90.0` (Equator = 0, North = positive, South = negative).
- **Longitude Range**: `-180.0` to `+180.0` (Prime Meridian = 0, East = positive, West = negative).
- **Storage**: High-precision `Float` in PostgreSQL.

### 5.2. Google Maps URL Parser Logic

Vendors often copy URLs directly from the Google Maps app or browser. The backend and mobile client automatically parse coordinates using the following regex suite:

```typescript
export function extractCoordsFromGoogleMapsUrl(url?: string): { lat?: number; lng?: number } {
  if (!url || typeof url !== 'string') return {};
  const trimmed = url.trim();

  // Pattern 1: Standard Browser URL (/@15.2993,74.1240)
  const atMatch = trimmed.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) };

  // Pattern 2: Query parameter (?q=15.2993,74.1240)
  const qMatch = trimmed.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (qMatch) return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) };

  // Pattern 3: Lat-Long parameter (?ll=15.2993,74.1240)
  const llMatch = trimmed.match(/[?&]ll=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (llMatch) return { lat: parseFloat(llMatch[1]), lng: parseFloat(llMatch[2]) };

  // Pattern 4: Embedded Places iframe/link (!3d15.2993!4d74.1240)
  const embedMatch = trimmed.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (embedMatch) return { lat: parseFloat(embedMatch[1]), lng: parseFloat(embedMatch[2]) };

  return {};
}
```

### 5.3. In-Built Leaflet & OpenStreetMap Integration

- **Component**: `<LeafletMap interactive={true} onMapPress={...} />`
- **Zero Cost**: Built on top of `react-native-webview` rendering Leaflet.js with Carto/OSM tiles.
- **Touch Event Delivery**:
  ```javascript
  map.on('click', function (e) {
    postToHost({ type: 'mapPress', latitude: e.latlng.lat, longitude: e.latlng.lng });
  });
  ```
- **Modal Drag Immunity**: Modal runs with `presentationStyle="fullScreen"` and non-nested scroll handlers to prevent vertical drag conflicts during map exploration.

---

## 6. RBAC & Security Specification

```
   ┌─────────────────────────────────────────────────────────┐
   │                       SUPERADMIN                        │
   │  - Grants/revokes admin privileges                      │
   │  - Full marketplace moderation & DB access              │
   └────────────────────────────┬────────────────────────────┘
                                │
   ┌────────────────────────────▼────────────────────────────┐
   │                          ADMIN                          │
   │  - Approves / Rejects shop verification requests        │
   │  - Sets rejection reasons & audits trust documentation  │
   │  - Moderates flagged reviews & ad campaigns             │
   └────────────────────────────┬────────────────────────────┘
                                │
   ┌────────────────────────────▼────────────────────────────┐
   │                         VENDOR                          │
   │  - Registers & manages N business listings              │
   │  - Manages booking requests, reservations, and offers   │
   │  - Purchases ad campaigns & views conversion analytics  │
   └────────────────────────────┬────────────────────────────┘
                                │
   ┌────────────────────────────▼────────────────────────────┐
   │                     TRAVELER / USER                     │
   │  - Discovers nearby & destination businesses            │
   │  - Gets turn-by-turn directions                         │
   │  - Requests bookings and leaves verified reviews        │
   └─────────────────────────────────────────────────────────┘
```

### Protection Rules:

1. **Parameterized Prisma Queries**: All DB queries run via Prisma prepared statements to guarantee complete immunity against SQL injection.
2. **Rejection Justification**: Rejection requests without `rejectionReason` fail validation with `400 Bad Request`.
3. **Audit Trail**: Every verification status change is recorded with reviewer ID and timestamp.
4. **Idempotency & Rate Limiting**: All vendor mutations are protected by `strictRateLimiter` and optional Redis deduplication.

---

## 7. Quality Checklist & Verification Protocol

- [x] Prisma schema synced to Neon PostgreSQL (`localPrisma.business` includes `rejectionReason`, `googleMapsUrl`).
- [x] Multi-shop support enabled (1 Vendor -> N Businesses) in repository and dashboard.
- [x] Admin approval endpoints accept `status`, `action`, or `verificationStatus` with fallback.
- [x] Real-time Google Maps coordinate extractor running in backend validator and mobile frontend.
- [x] In-built Leaflet interactive map picker integrated into `CreateBusinessScreen`.
- [x] Mobile detail screen surfaces rejection reasons to vendors for immediate resolution.
- [x] 110 of 110 advertisement & vendor unit tests passing in Jest.
