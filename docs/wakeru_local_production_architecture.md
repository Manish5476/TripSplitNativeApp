# Wakeru Local: Production Architecture & Implementation Report

This document serves as the single source of truth for the scaling, trust hardening, and feature implementations applied to the **Wakeru / TripSplit Local Discovery Platform**. It details every mechanism built and enforces strict rules for future production deployments.

---

## 1. Architectural Foundations

- **Database Isolation**: The Wakeru Core runs on MongoDB. The Local/Advertisement module runs in complete isolation on a Neon PostgreSQL database. Core services must _never_ hard-depend on Local infrastructure.
- **Trust vs. Visibility**: Advertising on Wakeru buys _visibility_, never _trust_. Sponsored listings are strictly separated from factual verifications and reviews.

---

## 2. Features Implemented

### A. Abuse Protection & Rate Limiting (Phase 1)

To protect vendors from spam and competitors depleting their budgets or generating fake leads:

- **Redis-Backed Rate Limiters**: Enforced at the middleware layer.
  - _Booking Requests_: Strictly limited per IP and per User (e.g., max 5 requests per hour).
  - _Lead Interactions_: Strictly limited per IP and per User to prevent automated scraping or click-fraud.
- **Idempotency Guarantee**: All mutations (Booking Requests, Ad Events, Lead Generation) require an `Idempotency-Key` header. The payload is hashed and locked in Redis to guarantee zero duplicate processing during network retries.

### B. Media Moderation & Safety (Phase 2 & A)

To ensure the platform remains trustworthy and visually safe:

- **Database Migration**: Non-destructively added `moderationStatus` (default: `APPROVED` for legacy compatibility), `moderatedAt`, `moderationProvider`, `moderationDecision`, `rejectionReason`, and `reviewedBy` to `BusinessMedia`.
- **Public Visibility Strictness**: All public-facing Discovery and Business API queries have been rewritten to strictly append `where: { moderationStatus: 'APPROVED' }`. `PENDING`, `REJECTED`, and `HIDDEN` media will never leak to travelers.
- **Provider Abstraction (`ImageSafetyModerator`)**:
  - `GoogleCloudImageSafetyModerator`: Analyzes categories (adult, violence, racy) and yields a decision. Wraps calls in try/catch to ensure timeouts default to `PENDING` (fail-safe).
  - `NoopImageSafetyModerator`: Auto-approves for development/test environments.
- **`MediaModerationService`**: Enforces strict 10MB limits, checks whitelisted MIME types, and validates Vendor Ownership (IDOR protection) before uploads.
- **Admin API**: Implemented `POST /api/admin/media/:id/review` for manual audits, ensuring decisions and admin identities are permanently recorded.

### C. Discovery Geo-Spatial Scaling (Phase C & D)

To optimize the `getNearbyBusinesses` query without the immediate overhead of migrating to PostGIS:

- **Bounding Box Pre-Filtering**: Implemented mathematical bounding box calculations (`calculateBoundingBox`) inside the repository.
- **B-Tree Optimization**: Before calculating the expensive trigonometric Haversine distance (`6371 * acos(...)`), the query pre-filters rows using standard Postgres indexes: `latitude BETWEEN minLat AND maxLat AND longitude BETWEEN minLng AND maxLng`.
- **Result**: Substantially reduces the candidate set of businesses prior to trigonometric execution, resolving p99 latency spikes for 100,000+ businesses natively in PostgreSQL.

### D. Master Data Process-Local Cache (Phase E)

To eliminate redundant database round-trips for highly static taxonomy data:

- **`MasterDataMemoryCache`**: A process-local, TTL-based memory cache instantiated for Master Data.
- **Coverage**: Automatically caches `listCategories` and `listItems` results.
- **Auto-Invalidation**: Mutations (`createCategory`, `updateCategory`, `createItem`, `updateItem`) explicitly trigger `masterDataCache.invalidate()` to keep the application seamlessly updated.

### E. Ad Event Pipeline Separation (Phase F)

To support massive scale while preserving financial integrity:

- **`AdEventSink` Abstraction**: Clean interface for publishing validated ad events.
- **Financial Events (`SynchronousPostgresAdEventSink`)**: Billable events (clicks) remain strictly synchronous. They immediately hit PostgreSQL to evaluate idempotency, calculate unit costs, and atomically deduct from the campaign's `AdSpendLedger`.
- **Observation Events (`BufferedAdEventSink`)**: High-volume, non-billable events (views/impressions) are routed to an in-memory buffer.
  - Configured via `ASYNC_AD_OBSERVATION_EVENTS_ENABLED`.
  - Flushes asynchronously in batches (e.g., max 100 items or every 5 seconds).
  - Utilizes `createMany({ skipDuplicates: true })` to safely bulk-insert.
  - Implements explicit backpressure: if the queue overflows (e.g., 5000 events), it warns and safely falls back to synchronous insertion to prevent data loss.

---

## 3. Strict Rules for Production Deployments

These rules are non-negotiable and must be adhered to by all developers and AI agents touching the codebase:

### RULE 1: Absolute Data Safety

- **NEVER** use `prisma db push` or `prisma migrate reset` in production or shared environments.
- All schema changes must be written as **versioned manual SQL migrations** using `CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, etc.
- Migrations must never drop tables, truncate data, or recreate existing Master Data IDs.
- Always baseline the Neon DB using `npx prisma migrate resolve --applied <name>` if shadows fail, and deploy via `npx prisma migrate deploy`.

### RULE 2: Cache Consistency

- The `MasterDataMemoryCache` is explicitly **Process-Local**.
- If deployed across multiple backend instances (e.g., Render, AWS ECS), each instance maintains its own independent cache. This is acceptable for Master Data. Do not assume cross-node invalidation exists unless Redis is explicitly implemented.

### RULE 3: Financial Integrity

- Never move Billable Ad Events to the asynchronous buffer. Financial transactions must remain synchronous to guarantee strict budget caps and prevent duplicate charging.
- The `AdSpendLedger` in PostgreSQL remains the absolute authoritative source of truth.

### RULE 4: Fail-Safe Security

- Moderation providers (like Google Cloud Vision) must **never fail open**. If an API times out, lacks credentials, or returns malformed data, the media must fall back to the `PENDING` state for manual review.
- Provider credentials must reside exclusively in server-only environment variables. Never leak them to Next.js clients, Expo, or Vendor frontends.

### RULE 5: Architectural Independence

- Do not introduce PostGIS or Redis until proven necessary by explicit benchmark data and production metrics. Keep the architecture as simple as the scale permits.
- Ensure feature flags (`MEDIA_MODERATION_ENABLED`, `ASYNC_AD_OBSERVATION_EVENTS_ENABLED`) control all new scaling abstractions so they can be instantly disabled during production incidents.
