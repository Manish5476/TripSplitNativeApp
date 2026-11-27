# TripSplit Offline-First Architecture

## 1. Overview

TripSplit is engineered with a true **Offline-First, Write-Locally-First Architecture**. All trip management, member viewing, expense recording, split calculations, debt simplification, and balance viewing work completely without internet access.

```
┌─────────────────────────────────────────────────────────────┐
│                  TripSplit UI Components                    │
│      (Immediate UI response, zero blocking network spinners)│
└──────────────┬───────────────────────────────▲──────────────┘
               │                               │
               ▼                               │
┌──────────────────────────────┐ ┌─────────────┴──────────────┐
│  React Query / Custom Hooks  │ │   Subtle Sync UI Badges    │
│  (useTripExpenses, useTrip)  │ │ (Synced, Syncing, Pending) │
└──────────────┬───────────────┘ └────────────────────────────┘
               │                               │
               ▼                               │
┌─────────────────────────────────────────────────────────────┐
│                 Offline Repository Layer                    │
│     (TripRepository, ExpenseRepository, SettlementRepo)     │
└──────────────┬───────────────────────────────▲──────────────┘
               │                               │
        Write-Locally                   Reconcile
               │                               │
               ▼                               │
┌──────────────────────────────┐ ┌─────────────┴──────────────┐
│       Local Database         │ │         Sync Engine        │
│ • Native: Expo SQLite (~57)  │ │ • Sync Queue (FIFO/Backoff)│
│ • Web: Persistent Storage    │ │ • Idempotency Keys (UUID)  │
│ • Safe Money (Minor Units)   │ │ • Conflict Detection       │
└──────────────┬───────────────┘ └─────────────▲──────────────┘
               │                               │
        Bridge / Notify                 REST Push/Pull
               ▼                               ▼
┌──────────────────────────────┐ ┌─────────────────────────────┐
│    Android Native Widgets    │ │    Wakeru Node.js Backend   │
│ • Quick Add Expense (Action) │ │ • POST /api/v1/sync/push    │
│ • Trip Summary (Compact/Med) │ │ • POST /api/v1/sync/pull    │
│ • Balances ("Who owes me?")  │ │ • GET  /api/v1/sync/status  │
│ • SharedPreferences State    │ │ • Idempotency & Conflict Res│
└──────────────────────────────┘ └─────────────────────────────┘
```

---

## 2. Safe Money Engine (Zero Floating-Point Drift)

Authoritative monetary calculations in JavaScript numbers are vulnerable to floating-point imprecision (e.g. `0.1 + 0.2 === 0.30000000000000004`). In a travel splitting app, rounding errors cause splits that do not sum to the original total, resulting in lost paise or pennies.

### The Integer Minor Units Standard

Every monetary amount is calculated and stored in **integer minor units** (paise for INR, cents for USD/EUR, whole units for JPY):

- ₹150.00 is represented as `15000` paise.
- ₹33.33 is represented as `3333` paise.

### Exact Remainder Allocation Algorithm (`splitEqual`)

When ₹100.00 (`10000` paise) is divided equally among 3 people:

1. Integer quotient: `Math.floor(10000 / 3) = 3333` paise.
2. Remainder: `10000 % 3 = 1` paise.
3. The remainder paise is allocated to the first member:
   - Member 1: `3334` paise (₹33.34)
   - Member 2: `3333` paise (₹33.33)
   - Member 3: `3333` paise (₹33.33)
   - **Total**: `3334 + 3333 + 3333 = 10000` paise (exactly ₹100.00, ₹0.00 loss).

Supported Split Methods:

- `splitEqual`: Exact zero-loss remainder distribution.
- `splitByPercentage`: Integer-floor percentage calculation with remainder distribution based on largest fractional parts.
- `splitByShares`: Ratio-weighted integer distribution.
- `validateExactSplit`: Exact validation that sum of manual entries matches the total.

---

## 3. Local Persistent Database (`src/db/`)

The local storage layer is abstracted behind `ILocalDatabase`, providing seamless cross-platform support:

- **Native iOS & Android**: `expo-sqlite@~57.0.3` using modern WAL (Write-Ahead Logging) mode and parameterized SQL queries.
- **Expo Web**: `WebDatabaseAdapter` backed by persistent web storage with identical method signatures.

### Local Tables & Schemas

- `trips`: `id`, `title`, `description`, `cover_image`, `start_date`, `end_date`, `status`, `base_currency`, `total_budget_minor`, `total_spent_minor`, `raw_json`, `sync_status`, `updated_at`.
- `trip_members`: `trip_id`, `user_id`, `display_name`, `photo_url`, `role`, `is_active`, `total_paid_minor`, `total_owes_minor`.
- `expenses`: `id`, `client_operation_id`, `trip_id`, `stop_id`, `title`, `category`, `amount_minor`, `currency`, `amount_base_minor`, `base_currency`, `exchange_rate`, `paid_by`, `paid_by_name`, `split_method`, `date`, `notes`, `receipt_images_json`, `is_settled`, `is_archived`, `sync_status`, `created_at`, `updated_at`, `raw_json`.
- `expense_splits`: `id`, `expense_id`, `user_id`, `display_name`, `amount_minor`, `amount_base_minor`, `percentage`, `shares`, `is_paid`.
- `settlements`: `trip_id`, `net_balances_json`, `transactions_json`, `is_fully_settled`, `updated_at`.
- `sync_queue`: `id`, `client_operation_id`, `entity_type`, `entity_id`, `operation_type`, `payload`, `retry_count`, `last_attempt_at`, `last_error`, `status`, `created_at`.
- `sync_metadata`: `key`, `value`, `updated_at`.

---

## 4. Write-Locally-First Execution Pipeline

When a user creates, edits, or deletes an expense:

1. **Client ID Generation**: An RFC4122 v4 UUID is generated for both `expenseId` and `clientOperationId`.
2. **Safe Calculations**: Amounts are converted to integer minor units, and splits are computed locally.
3. **Database Insertion**: The expense and its splits are inserted into SQLite with `sync_status = 'PENDING'`.
4. **Local Aggregates**: Local trip spent totals and member balances are updated immediately.
5. **Sync Queue Enqueue**: Operation is written to `sync_queue` with idempotency key.
6. **Widget Update**: Android home-screen widgets are refreshed with latest figures.
7. **Immediate UI Return**: The mapped `IExpense` is returned instantly to React Query, updating the UI with 0 latency.
8. **Background Sync**: `syncEngine.sync()` is triggered asynchronously. If offline, the queue preserves the operation until connectivity returns.

---

## 5. Client-Side Debt Simplification (`SettlementRepository`)

Even when offline without server access, TripSplit computes optimal debt settlement transactions directly on device:

1. Member net balance is computed: `netMinor = totalPaidMinor - totalOwesMinor`.
2. Members are split into `creditors` (owed money) and `debtors` (owe money).
3. Greedy matching reconciles the largest debtor against the largest creditor until all debts are zeroed.
4. Guaranteed zero rounding discrepancy because calculations operate on integer minor units.
