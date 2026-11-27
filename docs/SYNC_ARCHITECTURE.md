# TripSplit Synchronization Architecture & Protocol

## 1. Protocol Architecture

TripSplit utilizes a bidirectional, timestamp-checkpointed synchronization engine backed by idempotency keys to ensure zero data loss, zero duplicate financial records, and reliable eventual consistency across native and web clients.

```
┌────────────────────────────────────────────────────────────┐
│                       Client Device                        │
│                                                            │
│   Local SQLite DB                  Sync Queue (FIFO)       │
│   ┌─────────────┐                  ┌──────────────────┐    │
│   │   Expense   │──[on create/edit]│ clientOperationId│    │
│   │ syncStatus: │                  │ retryCount: 0    │    │
│   │  "PENDING"  │                  │ status: PENDING  │    │
│   └─────────────┘                  └────────┬─────────┘    │
└─────────────────────────────────────────────┼──────────────┘
                                              │
                     POST /api/v1/sync/push   │
                     (Batch Operations)       │
                                              ▼
┌────────────────────────────────────────────────────────────┐
│                   Wakeru Node.js Backend                   │
│                                                            │
│   SyncLog Collection (Idempotency)     Expense / Trip DB   │
│   ┌──────────────────────────────┐     ┌─────────────────┐ │
│   │ clientOperationId (Unique)   │     │ MongoDB Expense │ │
│   │ status: "APPLIED"            │◄───►│ (Canonical ID & │ │
│   │ resultPayload: { ... }       │     │   updatedAt)    │ │
│   └──────────────────────────────┘     └─────────────────┘ │
└────────────────────────────────────────────────────────────┘
```

---

## 2. Push Pipeline (`POST /api/v1/sync/push`)

The client collects all `PENDING` items from `sync_queue` and dispatches a batch request:

### Request Payload

```json
{
  "operations": [
    {
      "clientOperationId": "d3b07384-d113-46fb-a70d-03de93ad8548",
      "entityType": "expense",
      "entityId": "e1f7a284-c6f9-4d2b-bbd4-8d4e1bf24991",
      "operationType": "CREATE",
      "payload": {
        "title": "Dinner at Taj",
        "category": "food",
        "amountLocal": 1200,
        "currency": "INR",
        "paidBy": "user-uid-abc",
        "date": "2026-09-17T12:00:00.000Z",
        "split": {
          "method": "equal",
          "memberIds": ["user-uid-abc", "user-uid-xyz"]
        }
      },
      "clientTimestamp": "2026-09-17T12:01:00.000Z"
    }
  ]
}
```

### Idempotency Guarantee

Before processing any operation, the backend queries `SyncLog.findOne({ clientOperationId })`:

- **If already processed**: The backend immediately returns the cached result from `SyncLog`. No duplicate expense is created, even if a network retry occurred.
- **If new**: The backend executes the operation, records the canonical server `_id` and `updatedAt` into `SyncLog`, and returns the response.

### Response Payload

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "clientOperationId": "d3b07384-d113-46fb-a70d-03de93ad8548",
        "status": "APPLIED",
        "serverId": "6648a1b3f9d45e00123abc45",
        "serverRecord": {
          "_id": "6648a1b3f9d45e00123abc45",
          "title": "Dinner at Taj",
          "updatedAt": "2026-09-17T12:01:05.123Z"
        }
      }
    ],
    "processedAt": "2026-09-17T12:01:05.123Z"
  }
}
```

### Client ID Reconciliation

Upon receiving `APPLIED`:

1. The local SQLite expense is updated with `sync_status = 'SYNCED'` and the canonical server `updatedAt`.
2. The queue item is deleted from `sync_queue`.

### Exponential Backoff & Retry Logic

If a push fails due to network disconnection or temporary server downtime:

- Delay formula: `Math.min(1000 * Math.pow(2, retryCount), 30000)` ms (capped at 30 seconds).
- `retryCount` increments on each failed attempt.
- The item is retried on subsequent sync passes without blocking newer operations.

---

## 3. Pull Pipeline (`POST /api/v1/sync/pull`)

The client synchronizes server changes using high-watermark timestamp checkpointing:

### Request

```json
{
  "sinceTimestamp": "2026-09-17T11:00:00.000Z",
  "tripId": "optional-trip-id"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "serverTimestamp": "2026-09-17T12:05:00.000Z",
    "trips": [ ... ],
    "expenses": [ ... ],
    "settlements": [ ... ]
  }
}
```

### Client Reconciliation

1. Trips, expenses, and settlements returned by the server are upserted into local SQLite with `sync_status = 'SYNCED'`.
2. `last_sync_timestamp` in `sync_metadata` is updated to `serverTimestamp`.
3. Native widgets are reloaded with fresh aggregated figures.

---

## 4. Conflict Resolution Strategy

TripSplit implements conservative financial conflict resolution to prevent silent data loss:

- **CREATE Operations**: Client UUIDs and server IDs are matched. Never produces conflict.
- **UPDATE Operations**:
  - If a local expense was modified while offline, AND the server version has an `updatedAt` newer than the client's original base timestamp:
    - The server marks the operation as `CONFLICT`.
    - The local copy is marked with `sync_status = 'CONFLICT'`.
    - The UI displays an amber conflict badge allowing the user to review differences without data destruction.
- **DELETE Operations**: Soft deletions take precedence. If an expense is deleted locally, it is archived on the server.
