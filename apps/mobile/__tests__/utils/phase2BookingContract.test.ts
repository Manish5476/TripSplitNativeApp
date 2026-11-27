import {
  buildVendorStatusUpdatePayload,
  classifyVendorInboxBookings,
  getBookingTimelineSteps,
  normalizeBookingStatusKey,
} from '../../src/utils/bookingHelpers';
import { normalizeApiError } from '../../src/utils/error';
import type { BookingRequest } from '../../src/types/local.types';

describe('Phase 2 mobile booking contract & UI helpers', () => {
  it('maps Phase 2 booking domain error codes cleanly', () => {
    const unavailable = normalizeApiError({
      response: { status: 409, data: { code: 'DATES_UNAVAILABLE' } },
    });
    expect(unavailable.code).toBe('DATES_UNAVAILABLE');
    expect(unavailable.status).toBe(409);
    expect(unavailable.message).toContain('no longer available');

    const expired = normalizeApiError({
      response: { status: 409, data: { code: 'BOOKING_EXPIRED' } },
    });
    expect(expired.code).toBe('BOOKING_EXPIRED');
    expect(expired.message).toContain('expired');

    const cancelBlocked = normalizeApiError({
      response: { status: 400, data: { code: 'CANCELLATION_NOT_ALLOWED' } },
    });
    expect(cancelBlocked.code).toBe('CANCELLATION_NOT_ALLOWED');
    expect(cancelBlocked.message).toContain('cancellation rules');
  });

  it('normalizes vendor update payloads (REJECTED/DECLINED -> action: decline + vendorNote)', () => {
    expect(buildVendorStatusUpdatePayload('ACCEPTED')).toEqual({
      action: 'accept',
      status: 'ACCEPTED',
      vendorNote: undefined,
      reason: undefined,
    });
    expect(buildVendorStatusUpdatePayload('CONFIRMED')).toEqual({
      action: 'confirm',
      status: 'CONFIRMED',
      vendorNote: undefined,
      reason: undefined,
    });
    expect(buildVendorStatusUpdatePayload('REJECTED', 'Fully booked')).toEqual({
      action: 'decline',
      status: 'DECLINED',
      vendorNote: 'Fully booked',
      reason: 'Fully booked',
    });
    expect(
      buildVendorStatusUpdatePayload('CANCELLED', 'Emergency repair'),
    ).toEqual({
      action: 'cancel',
      status: 'CANCELLED',
      vendorNote: 'Emergency repair',
      reason: 'Emergency repair',
    });
  });

  it('builds canonical booking status timeline & terminal interruption states', () => {
    expect(normalizeBookingStatusKey('REQUESTED')).toBe('pending');
    expect(normalizeBookingStatusKey('REJECTED')).toBe('declined');

    const activeSteps = getBookingTimelineSteps(
      'accepted',
      [
        {
          status: 'pending',
          actor: 'customer',
          timestamp: '2026-11-20T10:00:00Z',
        },
        {
          status: 'accepted',
          actor: 'vendor',
          timestamp: '2026-11-20T12:00:00Z',
        },
      ],
      '2026-11-20T10:00:00Z',
    );
    expect(activeSteps.map(s => s.state)).toEqual([
      'completed',
      'current',
      'upcoming',
      'upcoming',
    ]);

    const declinedSteps = getBookingTimelineSteps(
      'declined',
      [
        {
          status: 'pending',
          actor: 'customer',
          timestamp: '2026-11-20T10:00:00Z',
        },
        {
          status: 'declined',
          actor: 'vendor',
          reason: 'Unavailable on those dates',
          timestamp: '2026-11-20T13:00:00Z',
        },
      ],
      '2026-11-20T10:00:00Z',
    );
    expect(declinedSteps).toHaveLength(2);
    expect(declinedSteps[1]).toMatchObject({
      key: 'declined',
      state: 'terminated',
      subtitle: 'Unavailable on those dates',
    });
  });

  it('classifies vendor inbox bookings into New / Accepted / Upcoming / Past', () => {
    const now = new Date('2026-11-26T12:00:00Z');
    const makeBooking = (
      id: string,
      status: BookingRequest['status'],
      startAt: string,
      endAt: string,
    ): BookingRequest => ({
      id,
      bookingReference: `WK-${id}`,
      businessId: 'biz-1',
      travelerHash: 'hash',
      status,
      priceSnapshotMinor: 100000,
      currency: 'INR',
      bookingDate: startAt,
      startAt,
      endAt,
      createdAt: '2026-11-20T00:00:00Z',
    });

    const sample: BookingRequest[] = [
      makeBooking(
        '1',
        'PENDING',
        '2026-12-01T00:00:00Z',
        '2026-12-03T00:00:00Z',
      ),
      makeBooking(
        '2',
        'ACCEPTED',
        '2026-12-05T00:00:00Z',
        '2026-12-07T00:00:00Z',
      ),
      makeBooking(
        '3',
        'CONFIRMED',
        '2026-11-10T00:00:00Z',
        '2026-11-12T00:00:00Z',
      ),
      makeBooking(
        '4',
        'EXPIRED',
        '2026-11-22T00:00:00Z',
        '2026-11-24T00:00:00Z',
      ),
      makeBooking(
        '5',
        'COMPLETED',
        '2026-11-15T00:00:00Z',
        '2026-11-18T00:00:00Z',
      ),
    ];

    expect(
      classifyVendorInboxBookings(sample, 'new', now).map(b => b.id),
    ).toEqual(['1']);
    expect(
      classifyVendorInboxBookings(sample, 'accepted', now).map(b => b.id),
    ).toEqual(['2', '3']);
    expect(
      classifyVendorInboxBookings(sample, 'upcoming', now).map(b => b.id),
    ).toEqual(['2']);
    expect(
      classifyVendorInboxBookings(sample, 'past', now).map(b => b.id),
    ).toEqual(['3', '4', '5']);
  });
});
