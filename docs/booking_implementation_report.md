# Booking & Reservation Module Implementation

The Local Booking and Reservation Module has been successfully implemented on top of the existing `BookingRequest` architecture without introducing any payment, wallet, or external commission scopes.

## Architecture

1. **Schema Enhancements:**
   - Modified `BookingRequest` to store `bookingReference` and `bookingType`.
   - Created the `Reservation` model linked to `BookingRequest`.
   - Immutable price snapshots and cancellation terms are transferred from the initial request down to the persistent reservation.

2. **Category Configuration via Strategy Pattern:**
   - A new factory and strategy system `BookingStrategy` natively validates requirements across `STAY`, `DINING`, `TRANSPORT`, `RENTAL`, and `ACTIVITY` without hardcoded if/else trees in the controller.

3. **State Machine & Transactions:**
   - Introduced `BookingStateMachine` to enforce legal transitions between `pending`, `accepted`, `declined`, `cancelled` for the request, and `confirmed`, `completed`, `cancelled`, `no_show` for reservations.
   - Database transactions strictly prevent IDOR and race conditions during Vendor Accept operations.

## APIs Implemented

**Traveler Endpoints:**

- `POST /discover/businesses/:id/booking-requests`
- `POST /discover/booking-requests/:id/cancel`
- `GET /discover/traveler/bookings` (Provides full dashboard of pending requests and confirmed reservations).

**Vendor Endpoints:**

- `GET /vendor/businesses/:businessId/booking-requests`
- `PATCH /vendor/booking-requests/:requestId` (Accept/Decline)
- `GET /vendor/businesses/:businessId/reservations`
- `PATCH /vendor/reservations/:reservationId/complete`

## Verified Reviews

Once a vendor marks a reservation as `completed` using the `PATCH /vendor/reservations/:id/complete` endpoint, the `ReviewAppService` correctly recognizes the booking context to assign the `verified_booking` provenance automatically if the traveler leaves a review.

> [!NOTE]
> Due to the system's strict rule against production Prisma schema pushes without migration, a raw SQL migration (`20261002_add_reservation_model/migration.sql`) has been prepared. You may run it directly, or merge it according to Wakeru's standard deployment pipeline.
