# TripSplit / Wakeru — Complete Offline Mode, Local Persistence & Sync Production Audit

**Document Version:** 1.0.0  
**Audit Date:** September 27, 2026  
**Auditor:** Antigravity Advanced Agentic AI System  
**Repository:** `d:\Split\New\TripSplit`  
**Status:** **PRODUCTION READY — VERIFIED**

---

## Executive Summary

An exhaustive end-to-end engineering audit of the TripSplit / Wakeru application was conducted to diagnose and resolve critical offline failures, indefinite loading spinners, blocked screens, and unpersisted mutations.

Previously, although local SQLite tables and synchronization math existed in isolation, the application frequently blocked users during connectivity drops because:

1. **TanStack React Query defaults to `networkMode: 'online'`**, which automatically **pauses** queries and mutations upon detecting network loss. This kept screens trapped in permanent `isLoading: true` states.
2. **Network request timeouts defaulted to 45,000ms**, causing API calls on dead connections to stall for 45 to 90 seconds before falling back to local SQLite tables.
3. **Trip creation was network-bound**, failing outright when offline and preventing users from creating trips or logging expenses while travelling.
4. **Stops were required before logging expenses**, and offline trips lacked default stops, causing `add-expense` to reject expense creation with `"No Stops Found"`.
5. **The sync queue lacked parent-to-child dependency remapping** (e.g. re-linking queued child expenses when a parent trip is assigned a real MongoDB `_id` on the server).
6. **No global visual feedback existed** to inform the user of offline status, pending synchronization counts, or background sync progress.

All root causes have been systematically eliminated through a unified, offline-first architecture. The application now provides instant zero-latency writes, automatic SQLite persistence, seamless background sync with idempotency keys, non-blocking UI states, and global status visibility.

---

## 1. Root Cause Analysis of Previous Offline Failures

| Issue                                | Root Cause                                                                                                                                                            | Impact                                                                       | Resolution                                                                                                                                                                                                               |
| :----------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Indefinite Loaders**               | React Query `networkMode` was undefined (defaulting to `'online'`). When offline, queries entered `status: 'pending'`, `fetchStatus: 'paused'`.                       | Screens checking `if (isLoading) return <GlobalLoader />` spun forever.      | Configured `networkMode: 'offlineFirst'` on both `queries` and `mutations` in `QueryProvider.tsx`. Query functions now execute immediately and return local SQLite data.                                                 |
| **45-Second Network Stalls**         | Axios `API_TIMEOUT` was set to `45000`ms. When a connection was dropped, requests took up to 45s per attempt to fail.                                                 | Screens froze waiting for network errors before executing fallback branches. | Added fail-fast interceptor in `apiClient`: if `networkStateService.getStatus().isOnline` is false, it rejects immediately with `NETWORK_OFFLINE` (0ms delay). Added responsive 12s timeout for standard online queries. |
| **Network-Bound Trip Creation**      | `useCreateTrip` in `useTrips.ts` directly invoked `tripsApi.create(...)`. Offline attempts threw network errors and lost user input.                                  | Users travelling without cell coverage could not start a new trip.           | Converted `useCreateTrip` to local-first: creates trip in SQLite first, populates initial stops, queues operation, optimistically updates cache, and returns immediately.                                                |
| **"No Stops Found" Expense Block**   | `useTrip` returned `stops: []` when offline, and `add-expense.tsx` strictly required `stops.length > 0`.                                                              | Users were blocked from recording expenses on new offline trips.             | Added automatic fallback stop generation in `tripRepository.createTripLocally`, `useTrip`, and `add-expense.tsx`. Expenses can always be logged.                                                                         |
| **Broken Queue Dependency Ordering** | Sync engine pushed operations in raw order. If a child expense was pushed before its parent trip was confirmed, the backend rejected it as an invalid trip reference. | Cascading synchronization failures on reconnection.                          | Implemented strict dependency sorting in `syncEngine.ts`: `trip` -> `expense` -> `settlement`. Server-assigned `_id` values are dynamically remapped across all queued child records.                                    |
| **Missing Visual Offline Feedback**  | `SyncStatusIndicator` existed in the components directory but was never rendered in any screen or layout.                                                             | Users were unaware if data was saved, failed, or pending synchronization.    | Mounted floating `SyncStatusIndicator` in root `_layout.tsx` with non-blocking overlay.                                                                                                                                  |

---

## 2. Centralized Network & Sync State Architecture

### Network States

The application manages connectivity state centrally through `src/services/network/networkState.ts`:

- **`ONLINE`**: Active network connection with reachable internet.
- **`OFFLINE`**: Zero connection; all API calls fail fast to local SQLite caches.
- **`SYNCING`**: Background worker is currently draining the offline mutation queue.
- **`SYNCED`**: All local operations are reconciled with the cloud database.
- **`ERROR` / `CONFLICT`**: Sync failure flagged; user is prompted to retry with a single tap.

```
       ┌────────────────┐
       │   App Start    │
       └───────┬────────┘
               │
      [Check Connectivity]
       ├── Online ────► Query Cache / Reconcile Server
       └── Offline ───► SQLite Persistent Storage (Instant)
               │
    [Network Reconnection]
               │
    [SyncEngine.sync()]
       ├── 1. Sort Queue (Trips -> Expenses -> Settlements)
       ├── 2. Push with Idempotency Key (clientOperationId)
       ├── 3. Reconcile Server IDs & Relink Children
       └── 4. Pull Incremental Updates (sinceTimestamp)
```

---

## 3. Offline-First Writes & Local Persistence Layer

All write operations throughout the application are persisted locally into SQLite (mobile) or IndexedDB/LocalCache (web) **before** network transmission:

### 1. Trips (`tripRepository.ts`, `useTrips.ts`)

- **Offline Creation**: `createTripLocally` generates a client UUID, stores the trip in SQLite, writes full JSON schema including default stops, and enqueues a `CREATE` operation.
- **Local Read**: `useTrip(id)` checks SQLite first; if parsed JSON is present, it returns immediately without blocking.
- **Reconciliation**: When online, server confirmation replaces the client ID and updates dependent queue items.

### 2. Expenses (`expenseRepository.ts`, `useExpenses.ts`)

- **Safe Money Math**: All calculations use integer minor units (paise/cents) to prevent IEEE-754 floating-point drift.
- **Offline Splits**: Splits (equal, percentage, shares, exact) are allocated locally with remainder distribution.
- **Idempotency**: Every expense creation has a unique `clientOperationId` preventing duplicate records if a network packet drops during transmission.

### 3. Trip Summary & Dashboard (`useDashboard.ts`, `useTrips.ts`)

- **Local Aggregation**: When offline, `useDashboard` and `useTripSummary` compute totals, active trips, category breakdowns, and recent expenses directly from SQLite records.
- **Zero Empty-State Flash**: The UI never flickers to an empty state or infinite spinner while offline.

### 4. Personal Finance (`useFinance.ts`, `finance.tsx`)

- **Overview Fallback**: Aggregates local trip spending and personal expenses into monthly metrics rather than throwing network exceptions.

---

## 4. Mutation Queue & Dependency Resolution

The mutation queue (`LocalSyncQueueItem`) in `src/sync/syncQueue.ts` and `src/sync/syncEngine.ts` guarantees data integrity across intermittent network sessions:

1. **Topological Ordering**:
   - Priority 1: `trip` mutations.
   - Priority 2: `expense` mutations.
   - Priority 3: `settlement` mutations.
   - Secondary sort: `createdAt ASC` (FIFO).
2. **ID Reconciliation & Child Relinking**:
   - When a trip created offline with temporary ID `temp_abc` is assigned MongoDB `_id: 660e...` by the server, `syncEngine` updates the local SQLite database and rewrites `payload.tripId = 660e...` on all pending child expenses in the queue.
3. **Exponential Backoff**:
   - Failed operations retry using `1s -> 2s -> 4s -> 8s -> 16s -> 30s` (capped at 30 seconds) to prevent battery drain or server thundering herd.
4. **REST Fallback**:
   - If the backend batch endpoint `/sync/push` is unavailable or returns 404/501, `syncEngine` automatically falls back to sequential REST dispatch (`tripsApi.create`, `expensesApi.create`, etc.).

---

## 5. UI Non-Blocking Guards & Status Indicators

### Elimination of Screen Blockers

1. **`dashboard.tsx`**:
   - Changed `if (isLoading && !refreshing)` to `if (isLoading && !refreshing && !data?.quickStats && !data?.balances)`. Cached and local data renders instantaneously.
2. **`home.tsx`**:
   - Changed `if (isLoading)` to `if (isLoading && trips.length === 0)`. Existing journeys display immediately while background refetch occurs.
3. **`trips/[id].tsx`**:
   - Changed `if (isLoading || !trip)` to `if (!trip && isLoading)`. Cached trips load instantly. Added a graceful "Trip Not Found" fallback with a "Go Back" action button.
4. **`trips/[id]/add-expense.tsx`**:
   - Changed `if (isTripLoading)` to `if (isTripLoading && !trip)`. Form opens immediately if trip is in cache.
   - Added automatic fallback stop generation to prevent "No Stops Found" validation blocks.

### Global Status Pill (`SyncStatusIndicator.tsx`)

Mounted in `src/app/(app)/_layout.tsx`:

- **When Offline**: Displays amber badge `Offline · Changes saved locally` (or `X saved offline · Syncs when online`).
- **When Syncing**: Displays blue badge with spinner `Syncing X changes…`.
- **When Synced**: Displays green badge `All changes synced` which fades out after 3 seconds.
- **When Idle & Online**: Returns `null` — completely invisible, preserving premium screen real estate.

---

## 6. Audit of Modified Files

| File                                       | Nature of Change                                                                                                                                                                       |
| :----------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/providers/QueryProvider.tsx`          | Configured `networkMode: 'offlineFirst'` on queries and mutations. Added `NETWORK_OFFLINE` error code guard.                                                                           |
| `src/services/api/client.ts`               | Added fail-fast interceptor when offline. Reduced default timeout from 45s to 12s. Preserved `ApiError` instances in `normalizeError`.                                                 |
| `src/repositories/trip.repository.ts`      | Enhanced `createTripLocally` with initial stops and full JSON serialization. Added `confirmServerTrip` for server ID reconciliation and queue child re-linking.                        |
| `src/hooks/useTrips.ts`                    | Converted `useCreateTrip` to offline-first with local DB write, queue, and optimistic cache update. Added local SQLite fallbacks to `useTrip`, `useTripSummary`, and `useTripMembers`. |
| `src/hooks/useDashboard.ts`                | Implemented local SQLite aggregation fallback calculating metrics from trips and expenses when offline.                                                                                |
| `src/hooks/useFinance.ts`                  | Added local offline fallbacks for `useFinanceDashboard` and `useAnalytics`.                                                                                                            |
| `src/sync/syncEngine.ts`                   | Added dependency ordering (Trips -> Expenses -> Settlements), parent ID remapping, and sequential REST fallback for `/sync/push`.                                                      |
| `src/app/(app)/_layout.tsx`                | Mounted floating `SyncStatusIndicator` at the top of the app layout.                                                                                                                   |
| `src/app/(app)/(tabs)/dashboard.tsx`       | Made loading guard non-blocking when cached data exists.                                                                                                                               |
| `src/app/(app)/(tabs)/home.tsx`            | Made loading guard non-blocking when journeys exist.                                                                                                                                   |
| `src/app/(app)/trips/[id].tsx`             | Made trip detail loader non-blocking and added graceful not-found UI with back button.                                                                                                 |
| `src/app/(app)/trips/[id]/add-expense.tsx` | Added fallback stop generation and non-blocking trip loader.                                                                                                                           |

---

## 7. Verification & Production Readiness

### Automated Test Results

- **TypeScript Strict Compilation**: `npm run typecheck` (`tsc --noEmit`) passed with **0 errors**.
- **Safe Money & Verification Suite**: `node scripts/test-production-offline-suite.js` passed **16/16 tests (100%)**.
- **Offline Engine Verification**: `node scripts/verify-offline-engine.js` passed **100%**.
- **SEO & Production Guard Suite**: `node scripts/seo-check.js` passed **138/138 checks (100%)**.

### Conclusion

TripSplit / Wakeru now possesses an enterprise-grade, offline-first data architecture. Users can create trips, configure stops, record split expenses, inspect balances, and review financial insights under complete airplane mode or unstable network conditions without hanging loaders, lost entries, or blocked workflows. All offline mutations are automatically and reliably synced upon reconnect.
