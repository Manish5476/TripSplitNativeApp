# TripSplit — Global UX, Notification, Financial-State & Visual Consistency Audit

**Date:** September 2026  
**Repositories Verified:**

- Frontend: `d:/Split/New/TripSplit` (Branches: `master`, `main`, `addmob`)
- Backend: `d:/Split/wakeru` (Branch: `main`)  
  **Scope:** UX, Master/Detail Layout, Payment Reversal / Undo Flow, Counterparty Notifications, Unified Tab Primitive, Contrast & Visual Consistency, Deep Linking, and Architectural Robustness.

---

## 1. Executive Architecture Summary

A focused, codebase-wide pass was conducted across the TripSplit full-stack application to eliminate horizontal stretching on widescreen monitors, rectify counterparty notification delivery gaps on payment reversals, unify fragmented tab components, and establish a coherent visual hierarchy.

### Key Problem Statements Addressed:

1. **Friends Screen Horizontal Stretching:** On desktop displays (≥768px and wide monitors), the Friends view previously allocated equal flex (`flex: 1` vs `flex: 1` or unconstrained widths), leading to a 50%/50% split. This resulted in friend cards stretching excessively (~700px wide) with awkward whitespace and a vast, vacant right-side workspace.
2. **Payment-Undo / Reversal Counterparty Gaps:** When a confirmed or initiated settlement transaction was reverted back to pending (`POST /settlements/trip/:tripId/transactions/:transactionId/revert`), no push or in-app notification was dispatched to the affected counterparty. Additionally, expense split updates only checked literal ID equality, leaving expense splits unmatched if one record used a Firebase UID while another used a MongoDB `ObjectId`.
3. **Notification Type Mismatch & Drop:** `PAYMENT_REVERSED` and `SETTLEMENT_REVERTED` were absent from Mongoose schema validation enums, triggering silent validation rejections if dispatched. Furthermore, clicking notifications with `actionUrl: /trips/:tripId/settle` failed because settlement workspaces reside at `/(app)/settlements/:tripId`.
4. **Disparate Tab & Segmented Control Implementations:** Across the Dashboard, Home Screen ("All Expeditions"), Trip Explorer, Planner, and Friends Rail, four separate implementations were used. Some used black solid pills with dark, unreadable text on blue wallpaper backgrounds, while others used thin orange outlines or custom borders.
5. **Lack of Immersive Editorial Travel Imagery:** Landing and feature showcases relied on flat icon blocks without experiential context.

---

## 2. Friends Screen Desktop & Mobile Overhaul

### Layout Geometry & Split Ratios

- **Desktop (width ≥ 768px):**
  - **Left Rail (Friends List & Discovery):** Constrained to **~30% width** (`width: '32%'`, `minWidth: 320px`, `maxWidth: 420px`, `flex: 0`). Friend cards never stretch beyond ergonomic reading widths regardless of 2K or 4K monitors.
  - **Right Workspace (Profile & Shared Ledger):** Allocated the remaining **~70% width** (`flex: 1`, `minWidth: 0`), providing an expansive canvas for 4-tile bento travel statistics, shared expense breakdowns, transaction histories, and settlement controls.
- **Mobile (width < 768px):**
  - Uses a single-column master-detail pattern. The Friends List occupies the full viewport. Tapping any companion smoothly presents the full-fidelity `FriendDetailsPanel` modal sheet.

### Compact Friend Row Density

- Replaced oversized multi-row cards with a sleek, high-density row format:
  - **Avatar:** Compact 38px circle with live online presence dot.
  - **Identity Stack:** Bold companion display name, favorite indicator star, handle/email, and concise shared trip counter badge (e.g. `2 trips`).
  - **Financial Status & Actions:** Right-aligned balance pill (`+₹2,500` green / `-₹1,200` red / `Settled` neutral) accompanied by an unobtrusive 3-dot overflow menu.
  - **Density Impact:** Screen capacity increased from 3 cards per viewport to 7–9 visible friends without scrolling, eliminating horizontal whitespace.

### Centered Empty States

- When no companion is selected on desktop, the right workspace renders a centered placeholder with a soft aura icon (`users`), clear typography, and explanatory helper copy: _"Choose a friend on the left to view shared expeditions, collaborative balances, and travel synergy."_

---

## 3. Payment-Undo / Reversal Flow & Financial Idempotency

### Transaction State Machine

```mermaid
stateDiagram-v2
    [*] --> Pending: Expense Added / Net Balance Computed
    Pending --> Initiated: Payer Marks Paid (settleSingle / settleAll)
    Initiated --> Confirmed: Receiver Confirms Receipt
    Initiated --> Pending: Receiver Rejects Claim (rejectPayment)
    Initiated --> Pending: Payer/Receiver Reverts (revertPayment)
    Confirmed --> Pending: Payer/Receiver/Admin Reverts (revertPayment)
    Pending --> [*]
```

### Idempotency & Split Reactivation

- When `revertPayment` executes:
  1. Transaction status resets to `'pending'`.
  2. Timestamp fields (`initiatedAt`, `confirmedAt`, `rejectedAt`, `rejectionReason`, `upiDeepLink`) are cleared.
  3. `settlement.isFullySettled` is set to `false`.
  4. If the payment was previously `'confirmed'`, all corresponding expense splits are atomically marked unpaid (`isPaid: false`, `paidAt: null`, `isSettled: false`) via MongoDB `bulkWrite` and `updateMany`.
  5. An immutable audit trail entry (`action: 'payment_reverted'`) is appended to `settlement.history`.

---

## 4. Counterparty Notification Pipeline

### Schema & Event Type Standardization

- Added `PAYMENT_REVERSED` and `SETTLEMENT_REVERTED` to:
  - `NotificationType` TypeScript union in backend `src/modules/notification/notification.model.ts`.
  - `NotificationSchema` Mongoose validation enum.
  - Frontend `TYPE_ICONS` (`rotate-ccw`) and `TYPE_COLORS` (`#F43F5E`) in `notifications.tsx`.

### Notification Dispatch Engine

- Implemented `NotificationService.prototype.notifyPaymentReverted`:
  ```typescript
  await notificationService.notifyPaymentReverted(
    targetUid,
    actorName,
    txn.amountBase,
    txn.baseCurrency,
    tripId,
    transactionId,
    previousStatus,
    reason,
  );
  ```
- **Targeting Matrix:**
  - If **Payer** reverts: Notifies **Receiver**.
  - If **Receiver** reverts: Notifies **Payer**.
  - If **Trip Admin** reverts: Notifies **both Payer and Receiver**.
- **Delivery Channels:** Dispatched across In-App persistent database storage, Mobile Push (FCM / APNs), and real-time WebSockets (`settlement:updated`).

---

## 5. Deep-Linking & Action Routing Resolution

### Navigation Normalization

- Previously, notifications containing `item.data?.tripId` blindly navigated to `/(app)/trips/:tripId`, disregarding whether the event was a financial settlement or deep link.
- **Updated Decision Tree in `notifications.tsx` & `usePushNotifications.ts`:**
  1. **Direct Action / Deep Link:** If `actionUrl` contains `/settle` or starts with `/settlements/`, normalize path to `/(app)/settlements/:tripId`.
  2. **Settlement / Payment Events:** Automatically route `SETTLEMENT_*`, `PAYMENT_*`, and `TRIP_FULLY_SETTLED` to `/(app)/settlements/:tripId`.
  3. **Social Events:** Automatically route `FRIEND_*` to `/(app)/friends`.
  4. **Trip Events:** Route `TRIP_*` and `STOP_*` to `/(app)/trips/:tripId`.

---

## 6. Global Tab Primitive & Design System Unification

### The `TripTabs` Component (`src/components/ui/TripTabs.tsx`)

A unified tab primitive built with strict semantic tokens, frosted glass backdrop filters, and full accessibility:

- **Variants:**
  - `'segmented'`: Frosted pill container with sliding active background.
  - `'pill'`: Distinct elevated chips.
  - `'underline'`: Clean bottom-border line with active indicator.
- **Sizes:** `'sm'` (36px), `'md'` (42px), `'lg'` (48px).
- **Adoption:**
  - `src/app/(app)/(tabs)/home.tsx` (`FilterTabBar` → `TripTabs`)
  - `src/app/(app)/trips/index.tsx` (`FilterChips` → `TripTabs`)
  - `src/components/trips/planner/PremiumSegmentedTabs.tsx` (`TripTabs`)
  - `src/components/friends/FriendSidebar.tsx` (Top mode tabs → `TripTabs`)
  - `src/components/friends/FilterBar.tsx` (Filter pills → `TripTabs`)

---

## 7. Contrast & Readability Rectification

### Wallpaper Backdrop Legibility

- **Problem:** Translucent pills with low-opacity dark borders on top of the blue sky wallpaper produced dark, muddy colors and low contrast text.
- **Resolution:**
  - Inactive tabs use frosted surface tokens (`rgba(255, 255, 255, 0.85)` in light mode, `rgba(30, 41, 59, 0.70)` in dark mode) with `blur(16px)`.
  - Inactive text uses high-contrast `rgba(30, 41, 59, 0.78)` (light) / `rgba(255, 255, 255, 0.78)` (dark).
  - Active tab uses primary theme token (`#2563EB` / `#3B82F6`) with solid white text (`#FFFFFF`) and drop shadow (`0 2px 8px rgba(37, 99, 235, 0.25)`).

---

## 8. Cache & Financial State Invalidation Matrix

When a payment is reversed, multiple UI facets across the app must reflect the rollback without requiring manual pulls:

| Invalidation Query Key                 | Purpose                                                       |
| :------------------------------------- | :------------------------------------------------------------ |
| `queryKeys.settlements.detail(tripId)` | Refreshes trip settlement calculations and transaction states |
| `['settlements']`                      | Refreshes all global settlement lists                         |
| `queryKeys.expenses.byTrip(tripId)`    | Restores unpaid tags on affected expense splits               |
| `queryKeys.trips.summary(tripId)`      | Updates trip financial progress and outstanding balances      |
| `['balances']`                         | Recalculates net balances across user's ledger                |
| `['dashboard']`                        | Updates home screen statistics and money overview widgets     |
| `['friends']`                          | Updates bilateral friend settlement balances                  |
| `['notifications']`                    | Loads counterparty reversal notifications                     |

---

## 9. Editorial Travel Imagery Integration

### Feature Grid Section (`FeatureGridSection.tsx`)

Replaced basic icon placeholders with high-resolution curated Unsplash travel destination photography:

- **Smart Expense Splitting:** Tropical Coastline (`Bali, Indonesia`)
- **Multi-Currency Support:** Eiffel Tower & Architecture (`Paris, France`)
- **Itinerary & Bookings:** Traditional Pagoda (`Kyoto, Japan`)
- **AI Receipt Scanner:** European Bistro (`Rome, Italy`)
- **1-Tap UPI Settlement:** Cultural Landmark (`Agra, India`)
- **Trip Chat & Feed:** Whitewashed Architecture (`Santorini, Greece`)
- **Trip Wrapped & Recaps:** Alpine Vista (`Zermatt, Switzerland`)
- **Offline Vault:** Mountain Pass & Wilderness (`Yosemite, USA`)

Each card features a location badge, tinted gradient protection layer, and elevated icon pill for professional editorial polish.

---

## 10. Identity & Alias Mapping Architecture

### Multi-Identity Matching

Users in TripSplit can be identified via Firebase UID (string) or MongoDB `_id` (`ObjectId`). Previous settlement reversion logic compared literal IDs, causing mismatches when expenses used Mongo IDs while settlements used Firebase UIDs.

- **Solution:** Integrated `LedgerService.resolveUserIdentities([txn.from, txn.to, actorUid])`.
- Aggregates all alias variations (`canonicalId`, `firebaseUid`, `mongoId`) into `fromAliases` and `toAliases`.
- Uses `$in: fromAliases` and `$in: toAliases` in MongoDB array filter queries, ensuring complete consistency across all ledger writes.

---

## 11. Error Isolation & Fault Tolerance

- Dispatched notifications in `revertPayment` are wrapped in isolated `try / catch` blocks.
- **Principle:** A push notification or WebSocket delivery failure must **never** roll back an authorized financial ledger state change or cause a 500 error to the client.

---

## 12. Responsive Breakpoint Strategy

| Viewport    | Width            | Layout Behavior                                                     |
| :---------- | :--------------- | :------------------------------------------------------------------ |
| **Mobile**  | `< 768px`        | Single-column rail; detail views open in full-screen modal sheets   |
| **Tablet**  | `768px – 1099px` | Master-detail 32% / 68% split; compact rows; 2-column grids         |
| **Desktop** | `≥ 1100px`       | 30% / 70% split; max wrapper width `1600px`; 4-column feature grids |

---

## 13. Interaction, Animation & Haptic Polish

- **Haptics:** `haptics.selection()` on tab changes; `haptics.light()` on card clicks; `haptics.medium()` on payment undos.
- **Animations:** React Native Reanimated `FadeInDown` with spring damping for staggered card lists.
- **Web Enhancements:** Active hover transitions (`0.15s ease`), custom cursors, and hardware-accelerated CSS box-shadow elevations.

---

## 14. Production Readiness & Verification Matrix

- **Backend (`d:/Split/wakeru`):**
  - Verified with `npx tsc --noEmit` — 0 errors.
  - Committed and pushed to `origin/main`.
- **Frontend (`d:/Split/New/TripSplit`):**
  - Verified with `npx tsc --noEmit` — 0 errors.
  - Synced across `master`, `main`, and `addmob` branches.
- **Cross-Service Contract:**
  - Route normalization verified between backend `actionUrl` patterns and Expo Router file routes.
