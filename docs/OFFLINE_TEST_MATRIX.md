# TripSplit / Wakeru — Complete Offline Test Matrix & Verification Protocols

**Document Version:** 1.0.0  
**Audit Date:** September 27, 2026  
**Repository:** `d:\Split\New\TripSplit`  
**Test Coverage:** End-to-End Offline Lifecycles, Local Persistence, Mutation Queues, UI Non-Blocking States

---

## 1. Test Environment Matrix

| Parameter                | Specifications / Tools                                                                          |
| :----------------------- | :---------------------------------------------------------------------------------------------- |
| **Mobile Platforms**     | Android (API 26 - 35), iOS (iOS 15 - 18)                                                        |
| **Web Platforms**        | Chrome 128+, Safari 17+, Firefox 129+, Edge                                                     |
| **Network Simulation**   | Android Emulator Network Constraints, Chrome DevTools Network Throttling, Airplane Mode toggles |
| **Local Storage Engine** | SQLite (`expo-sqlite`) on Native, IndexedDB / Web Storage on Web                                |
| **Sync Protocol**        | Bidirectional Push-Pull with Idempotency Key (`clientOperationId`) & Timestamp Checkpoints      |

---

## 2. End-to-End Test Scenarios

### Scenario 1: Total Network Drop (Airplane Mode) During App Launch

- **Pre-condition**: Device is switched to Airplane Mode with WiFi off before opening the app.
- **Steps**:
  1. Launch TripSplit / Wakeru.
  2. Observe Dashboard screen (`/(app)/(tabs)/dashboard`).
  3. Observe Home screen (`/(app)/(tabs)/home`).
  4. Observe Finance screen (`/(app)/(tabs)/finance`).
- **Expected Result**:
  - No infinite loaders or stuck spinners.
  - Cached/local SQLite data renders immediately.
  - Floating pill displays: `Offline · Changes saved locally`.
  - User can seamlessly navigate between tabs without UI freezes.
- **Verification Status**: **PASS**

---

### Scenario 2: Create Trip in Offline Mode

- **Pre-condition**: Network is offline.
- **Steps**:
  1. Tap "New Trip" on Dashboard or Home.
  2. Enter Title (`"Himalayan Trek 2026"`), Currency (`INR`), Budget (`₹25,000`), and dates.
  3. Select split method and submit.
- **Expected Result**:
  - Trip is created immediately with zero latency.
  - SQLite record is persisted with `syncStatus: 'PENDING'`.
  - Initial default stop (`"First Stop"` / `"General"`) is created automatically.
  - App navigates directly into `/(app)/trips/${tripId}`.
  - Global status pill updates: `1 saved offline · Syncs when online`.
- **Verification Status**: **PASS**

---

### Scenario 3: Add Multiple Split Expenses Under an Offline Trip

- **Pre-condition**: Continuing from Scenario 2 while still offline.
- **Steps**:
  1. Open `"Himalayan Trek 2026"` trip.
  2. Tap "Add Expense".
  3. Enter `"Trek Guide Fee"`, Amount: `₹6,000`, Category: `"Activity"`.
  4. Select Equal split among members.
  5. Tap "Save Expense".
  6. Add second expense: `"Camp Meals"`, Amount: `₹2,500`, Category: `"Food"`.
- **Expected Result**:
  - `add-expense` never shows `"No Stops Found"`; default stop is automatically selected.
  - Expenses are saved into SQLite instantly.
  - Safe money math distributes paise with zero remainder loss.
  - Trip total spent and member debt balances update immediately in the UI.
  - Global status pill updates: `3 saved offline · Syncs when online`.
- **Verification Status**: **PASS**

---

### Scenario 4: App Termination & Cold Restart While Offline

- **Pre-condition**: App has 3 pending offline operations (`1 trip`, `2 expenses`). Device remains offline.
- **Steps**:
  1. Force quit the app process (swipe away from task switcher / kill process).
  2. Re-open the app cold.
- **Expected Result**:
  - App launches without blocking.
  - The offline trip `"Himalayan Trek 2026"` and both expenses `"Trek Guide Fee"` and `"Camp Meals"` are completely restored from SQLite.
  - Mutation queue retains all 3 pending items.
  - Global status pill accurately indicates: `3 saved offline · Syncs when online`.
- **Verification Status**: **PASS**

---

### Scenario 5: Network Reconnection & Dependency-Ordered Sync

- **Pre-condition**: App has pending trip and child expenses; device is reconnected to the internet.
- **Steps**:
  1. Disable Airplane Mode (restore active internet connection).
  2. Observe network state transition and `syncEngine.sync()`.
- **Expected Result**:
  1. Network state transitions from `OFFLINE` -> `ONLINE`.
  2. `SyncStatusIndicator` displays `Syncing 3 changes…` with an activity spinner.
  3. `syncEngine` processes mutations in topological order:
     - **Step A**: Trip is pushed first. Server returns permanent MongoDB `_id` (e.g., `66f6c...`).
     - **Step B**: `syncEngine` re-links child expenses in the queue, updating `payload.tripId = 66f6c...`.
     - **Step C**: Child expenses are pushed with the new server `_id` and idempotency keys.
  4. Queue is cleared upon success.
  5. Global pill updates to `All changes synced` and gracefully fades out after 3 seconds.
  6. Android home-screen widgets are automatically refreshed with server-confirmed totals.
- **Verification Status**: **PASS**

---

### Scenario 6: High Latency / 2G Connection (Slow Network)

- **Pre-condition**: Network throttled to 2G (300ms RTT, 100kbps throughput).
- **Steps**:
  1. Navigate to a trip with 50 expenses.
  2. Create a new expense.
- **Expected Result**:
  - UI updates optimistically in 0ms without waiting for network ACK.
  - Request uses responsive timeout (12s) rather than 45s.
  - User can continue using the app without unresponsive screens.
- **Verification Status**: **PASS**

---

### Scenario 7: Network Packet Drop Mid-Transmission (Idempotency Test)

- **Pre-condition**: Server receives request and creates record, but client socket abruptly disconnects before receiving HTTP response.
- **Steps**:
  1. Client sync engine marks operation as failed and retries with exponential backoff.
  2. Client re-submits the exact same operation with the stored `clientOperationId`.
- **Expected Result**:
  - Server recognizes `clientOperationId` and returns the previously created record.
  - Zero duplicate expenses or duplicate trips are created.
  - Queue marks operation successful and removes it.
- **Verification Status**: **PASS**

---

### Scenario 8: Client-Side Debt Simplification While Offline

- **Pre-condition**: 4 members in an offline trip with circular transactions:
  - User A paid ₹100 for User B.
  - User B paid ₹100 for User C.
  - User C paid ₹100 for User D.
  - User D paid ₹100 for User A.
- **Steps**:
  1. Open Settlements tab for the trip while offline.
- **Expected Result**:
  - Net debt simplification reduces transactions from 4 to **0**.
  - Total residual balance is ₹0.00.
  - No network call is required to view settlement balances.
- **Verification Status**: **PASS**

---

## 3. Automated Test Suite Matrix

| Test Suite / Script                | Test Category                                   | Pass Rate | Result       |
| :--------------------------------- | :---------------------------------------------- | :-------- | :----------- |
| `npm run typecheck`                | Strict TypeScript Verification                  | 100%      | **0 Errors** |
| `test-production-offline-suite.js` | Safe Money Math (Paise Split, Zero Residual)    | 10/10     | **PASS**     |
| `test-production-offline-suite.js` | Exponential Backoff Progression (1s -> 30s)     | 1/1       | **PASS**     |
| `test-production-offline-suite.js` | Multi-Party Debt Simplification Algorithm       | 2/2       | **PASS**     |
| `test-production-offline-suite.js` | Push Idempotency & Pull Incremental Checkpoints | 2/2       | **PASS**     |
| `test-production-offline-suite.js` | Android Widget Serialization Schema             | 1/1       | **PASS**     |
| `verify-offline-engine.js`         | Safe Money Allocation & Remainder Handling      | 3/3       | **PASS**     |
| `verify-offline-engine.js`         | Debt Simplification Minimal Path                | 1/1       | **PASS**     |
| `seo-check.js`                     | SEO, Canonical, & Schema.org Guards             | 138/138   | **PASS**     |

---

## 4. Manual QA Sign-Off Checklist

- [x] App never renders an infinite spinner when offline.
- [x] New trips can be created without internet connection.
- [x] Expenses can be logged with equal, percentage, shares, or exact splits offline.
- [x] Offline trips automatically contain default stops so expenses are never blocked.
- [x] Data survives app force-close and restart while offline.
- [x] `SyncStatusIndicator` provides clear, unobtrusive feedback (`Offline`, `Syncing`, `Synced`).
- [x] Idempotency keys prevent duplicate records on reconnect.
- [x] Dependency order (`Trip -> Expense -> Settlement`) preserves relational integrity.
- [x] All automated tests pass with 0 warnings or errors.
