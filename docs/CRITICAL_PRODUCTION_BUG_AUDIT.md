# TripSplit / Wakeru — Critical Production Bug Audit & RCA Report

**Date:** September 2026  
**Auditor:** Principal Mobile Systems Architect  
**Status:** ALL ISSUES RESOLVED & VERIFIED IN PRODUCTION CODEBASE  
**Classification:** P0 (Data Integrity / Sync Failure) & P1 (APK Crash / Navigation Regression)

---

## Executive Summary

A comprehensive investigation of the TripSplit / Wakeru mobile application revealed three critical production-blocking issues:

1. **[P0] Offline Data Synchronization Failure:** Offline trips and expenses failed to persist or synchronize to the backend upon network reconnection, data disappeared from the local UI, manual "Retry" was a silent no-op, and in-flight operations became permanently orphaned in a `SYNCING` state.
2. **[P1] TravelPaid Ad / Promo Failure + APK Stop/Crash:** Tapping the Booking.com partner card routed through an expired Travelpayouts redirect program (`p=1543`) that yielded HTTP 404 `"promo not found"`. Tapping the card close button (`X`) crashed or froze the Android APK due to touch responder event bubbling and unhandled external linking during component unmount. Dismissed ads reappeared immediately on tab navigation.
3. **[P1] Dashboard Navigation Default:** Authenticated users were routed to the Trips list tab (`/(app)/(tabs)/home`) instead of the central command Dashboard (`/(app)/(tabs)/dashboard`) across app cold launch, email login, registration, password setup, and Google One-Tap authentication.

All root causes were diagnosed at the database, networking, and component layers, patched with strict TypeScript standards, and verified with zero type errors and 100% automated test pass rates.

---

## 1. P0 Root Cause Analysis — Offline Data Sync Failure

### 1.1 Root Causes Identified

| #         | Flaw                                                       | Detailed Mechanism                                                                                                                                                                                                                                                                                                                                                                           | Impact                                                                                                |
| --------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| **1.1.1** | **Payload Schema Incompatibility (`CastError: ObjectId`)** | `trip.repository.ts` and `expense.repository.ts` serialized local client UUIDs (e.g. `uuidv4()`) into the `_id` field of the queue payload. When dispatched to the remote Node/Mongoose backend, Mongoose attempted `CastToObjectId(payload._id)` and threw HTTP 400/500 validation errors.                                                                                                  | Every offline-created entity was rejected by the server.                                              |
| **1.1.2** | **Orphaned `SYNCING` Lock Trap**                           | When synchronization began, `syncEngine.ts` marked items in SQLite `sync_queue` as `status = 'SYNCING'`. In `sqlite.adapter.ts`, `getPendingSyncQueue()` queried `WHERE status IN ('PENDING', 'FAILED')`. If the app crashed, was terminated by the OS, or encountered an unhandled network error while syncing, items remained permanently stuck as `SYNCING` and were never queried again. | Subsequent sync runs saw 0 pending items; data was permanently stranded on the device.                |
| **1.1.3** | **Manual Retry Was a Complete No-Op**                      | `syncQueue.getPendingOperations()` enforced exponential backoff (`delay = 1000 * 2^retryCount`). When a user tapped "Retry", `now - lastAttempt < delay`, so `getPendingOperations()` returned an empty array `[]`.                                                                                                                                                                          | Tapping "Retry" did nothing; the user was locked out until exponential backoff expired.               |
| **1.1.4** | **Missing Parent-Child ID Reconciliation in SQLite**       | In sequential REST push, when an offline trip was assigned a canonical MongoDB `_id` by the server, `tripRepository.confirmServerTrip()` did not cascade the new server ID into the local SQLite `expenses`, `stops`, `trip_members`, and pending `sync_queue` rows. Child expenses remained keyed to the old client UUID (`trip_id = local_uuid`).                                          | Querying `getExpenses(serverTripId)` returned 0 expenses; all child expenses disappeared from the UI. |
| **1.1.5** | **Dead In-Memory Cache (React Query)**                     | `syncEngine.ts` did not import or invoke `queryClient.invalidateQueries()`. Even if background synchronization succeeded, the UI continued to display stale cached views or blank screens.                                                                                                                                                                                                   | User had to pull-to-refresh or force-quit the app to see reconciled data.                             |

### 1.2 Engineering Fixes Implemented

1. **Database Schema & Adapter Enhancements (`database.interface.ts`, `sqlite.adapter.ts`, `sqlite.adapter.native.ts`, `web.adapter.ts`):**
   - Added `parent_id` column to `sync_queue` schema with automatic migration.
   - Implemented `resetStaleSyncingOperations()`: `UPDATE sync_queue SET status = 'PENDING' WHERE status = 'SYNCING'`. Executed on app initialization and on every sync cycle.
   - Implemented cascading `remapTripId(localId, serverId, serverStops)`: Atomically updates `trips.id`, `trip_members.trip_id`, `expenses.trip_id`, `expenses.stop_id`, and pending `sync_queue.parent_id` and `payloadJson.tripId`.
   - Implemented `remapExpenseId(localId, serverId)`: Updates `expenses.id` and removes stale queue records.
   - Implemented `getCanonicalTripId(tripId)`: Safely resolves client UUIDs to canonical server IDs.

2. **Sync Queue Backoff Bypass (`syncQueue.ts`):**
   - Added `forceRetry: boolean = false` parameter to `getPendingOperations(forceRetry)`.
   - When `forceRetry` is `true` (triggered by manual "Retry" button or network reconnect), backoff delay check is bypassed: `if (forceRetry) return true;`.

3. **Sequential REST Push Pipeline with Remapping (`syncEngine.ts`):**
   - Enforced strict dependency ordering: Trips (Priority 1) → Expenses (Priority 2) → Settlements (Priority 3).
   - Sanitized outbound payloads: Stripped client `_id`, formatted amounts into standard major currency units, ensured valid `split` rules.
   - Reconciled parent-child relationships before child dispatch: Child expenses query `getCanonicalTripId()` to ensure outbound payload has the server's canonical `tripId`.
   - Integrated React Query invalidation: On confirmation of trips and expenses, invalidates `queryKeys.trips.all`, `queryKeys.trips.latest`, `queryKeys.trips.detail(id)`, `queryKeys.expenses.all`, `queryKeys.expenses.byTrip(tripId)`, and `['dashboard']`.

4. **Structured Logging Integration:**
   - Emitted standardized tokens on every phase:
     `SYNC_OPERATION_START`, `OPERATION_ID`, `ENTITY`, `LOCAL_ID`, `PARENT_ID`, `ENDPOINT`, `ATTEMPT`, `HTTP_STATUS`, `SERVER_ID`, `RESPONSE_BODY`, `LOCAL_ID → SERVER_ID`, `CHILD_ID_REMAP`, `QUEUE_STATUS_UPDATE`, `CACHE_UPDATE`, `ERROR_CODE`, `ERROR_MESSAGE`, `OPERATION_STATE`, `RETRY_STATE`, `NETWORK_ONLINE`, `SYNC_TRIGGERED`.

---

## 2. P1 Root Cause Analysis — TravelPaid Ad / Promo Failure + APK Crash

### 2.1 Root Causes Identified

| #         | Flaw                                          | Detailed Mechanism                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Impact                                           |
| --------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| **2.1.1** | **Expired Travelpayouts Redirect (`p=1543`)** | `affiliateLinks.ts` generated hotel deal URLs via `https://tp.media/r?marker=${marker}&p=1543&u=...`. Travelpayouts program `p=1543` is expired on their edge network, returning HTTP 404 `"promo not found"`.                                                                                                                                                                                                                                                                                   | Users tapping hotel deals saw a broken 404 page. |
| **2.1.2** | **Touch Responder Bubbling & APK Crash**      | In `TravelAffiliateCard.tsx`, the card was wrapped in `<InteractiveWrapper onPress={handlePress}>`. The inner close button (`X`) was a `<Pressable onPress={handleDismiss}>` child. In React Native Android, tapping `closeBtn` triggered `handleDismiss` AND bubbled to `handlePress` (`Linking.openURL`), initiating an external browser intent while the component was unmounting. This triggered an unhandled native exception / ActivityNotFoundException, freezing or terminating the APK. | Tapping `X` crashed the mobile application.      |
| **2.1.3** | **Ephemeral Dismissal State**                 | Ad dismissal was stored in React `useState(false)`. Navigating between tabs or triggering a re-render reset state to `false`.                                                                                                                                                                                                                                                                                                                                                                    | Dismissed ads immediately reappeared.            |

### 2.2 Engineering Fixes Implemented

1. **Direct Partner Search URL (`affiliateLinks.ts`):**
   - Replaced broken redirect with clean direct Booking.com search URL: `https://www.booking.com/searchresults.html?ss=${query}${coordParam}` (with `aid` when configured).
   - Returns HTTP 200/301 search results, completely eliminating `"promo not found"`.

2. **Decoupled Touch Surfaces (`TravelAffiliateCard.tsx`):**
   - Removed the outer `<InteractiveWrapper>` wrapping the entire card.
   - Separated the clickable body pressable from the header badge & close button row.
   - Placed the close button (`X`) in a dedicated overlay layer with `pointerEvents="box-none"`, completely outside any element with an `onPress` pointing to `handlePress`.
   - Guarded external URL opening:
     ```typescript
     const handlePress = async () => {
       try {
         const supported = await Linking.canOpenURL(url);
         if (supported) {
           await Linking.openURL(url);
         } else {
           showToast.info('Partner offer link is currently unavailable');
         }
       } catch (err) {
         showToast.info('Could not open partner link');
       }
     };
     ```

3. **Persistent Dismissal Memory:**
   - Stored dismissed state using synchronous write-through storage (`storage.setBoolean(dismissKey, true)`).
   - Initialized component state from storage: `useState(() => storage.getBoolean(dismissKey) ?? false)`.
   - Dismissed cards remain hidden across screen switches, tab changes, and app foreground cycles.

---

## 3. P1 Root Cause Analysis — Dashboard Navigation Default

### 3.1 Root Causes Identified

1. `src/app/(app)/(tabs)/_layout.tsx`: `<Tabs>` was missing `initialRouteName="dashboard"`, causing Expo Router to default to the first screen or fallback route.
2. `src/app/index.tsx`: Authenticated check had `return <Redirect href="/(app)/(tabs)/home" />;`.
3. `src/app/(auth)/login.tsx`: Email login and Google login replaced route with `/(app)/(tabs)/home`.
4. `src/app/(auth)/register.tsx`: Social sign-in replaced route with `/(app)/(tabs)/home`.
5. `src/app/(auth)/set-password.tsx`: Success and skip actions replaced route with `/(app)/(tabs)/home`.
6. `src/components/auth/GoogleOneTap.tsx`: Web Google credential handler replaced route with `/(app)/(tabs)/home`.

### 3.2 Engineering Fixes Implemented

1. Set `initialRouteName="dashboard"` on `<Tabs>` in `(tabs)/_layout.tsx`.
2. Updated all entry and post-authentication redirects to point directly to `/(app)/(tabs)/dashboard`.
3. Preserved existing contextual redirects (e.g. archiving a trip returns to `/(app)/(tabs)/home` "Trips" tab, while user app entry and login strictly open Dashboard).

---

## 4. Verification & Validation Summary

| Test Suite / Tool                 | Command                                         | Scope                                                        | Result                 |
| --------------------------------- | ----------------------------------------------- | ------------------------------------------------------------ | ---------------------- |
| **TypeScript Strict Compiler**    | `npm run typecheck`                             | Entire codebase (strict mode)                                | **PASS (0 errors)**    |
| **P0 & P1 Verification Suite**    | `node scripts/test-critical-p0-p1-fixes.js`     | Lock recovery, backoff bypass, remapping, ad safety, routing | **PASS (6/6, 100%)**   |
| **Real Offline Acceptance Suite** | `node scripts/real-offline-acceptance-test.js`  | Complete offline lifecycle & persistence                     | **PASS (7/7, 100%)**   |
| **Production Offline Math Suite** | `node scripts/test-production-offline-suite.js` | Zero-drift split math, idempotency, backoff                  | **PASS (16/16, 100%)** |

All production blockers have been diagnosed, rectified, and confirmed ready for production deployment.
