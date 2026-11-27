import {
  applyOptimisticBookingStatusUpdate,
  classifyVendorInboxBookings,
} from '../../src/utils/bookingHelpers';
import { vendorPayoutSettingsSchema } from '../../src/utils/businessValidation';
import { mapPathToRoute } from '../../src/navigation/route-mapper';
import type { BookingRequest } from '../../src/types/local.types';

describe('Phase 4 Bookings Optimistic Rollback, Inbox Routing & Payout Validation', () => {
  it('applies optimistic booking updates immutably so errors roll back cleanly', () => {
    const initial: BookingRequest[] = [
      {
        id: 'req-1',
        bookingReference: 'WK-101',
        businessId: 'biz-1',
        travelerHash: 'hash',
        status: 'pending',
        priceSnapshotMinor: 250000,
        currency: 'INR',
        bookingDate: '2026-12-01',
        createdAt: '2026-11-20T00:00:00Z',
      },
      {
        id: 'req-2',
        bookingReference: 'WK-102',
        businessId: 'biz-1',
        travelerHash: 'hash-2',
        status: 'confirmed',
        priceSnapshotMinor: 450000,
        currency: 'INR',
        bookingDate: '2026-12-05',
        createdAt: '2026-11-21T00:00:00Z',
      },
    ];

    const optimistic = applyOptimisticBookingStatusUpdate(
      initial,
      'req-1',
      'DECLINED',
      'Dates unavailable',
    ) as BookingRequest[];

    expect(optimistic[0].status).toBe('declined');
    expect(optimistic[0].vendorNote).toBe('Dates unavailable');
    expect(optimistic[1].status).toBe('confirmed');
    // Snapshot remains unmutated for React Query onError rollback
    expect(initial[0].status).toBe('pending');
    expect(initial[0].vendorNote).toBeUndefined();
  });

  it('classifies unified Phase 4 booking tabs (New / Upcoming / Completed / Cancelled)', () => {
    const now = new Date('2026-11-27T06:00:00Z');
    const items: BookingRequest[] = [
      {
        id: 'b-new',
        bookingReference: 'WK-1',
        businessId: 'biz-1',
        travelerHash: 'h1',
        status: 'pending',
        priceSnapshotMinor: 100000,
        currency: 'INR',
        bookingDate: '2026-12-01',
        startAt: '2026-12-01T10:00:00Z',
        endAt: '2026-12-03T10:00:00Z',
        createdAt: '2026-11-26T00:00:00Z',
      },
      {
        id: 'b-upcoming',
        bookingReference: 'WK-2',
        businessId: 'biz-1',
        travelerHash: 'h2',
        status: 'confirmed',
        priceSnapshotMinor: 200000,
        currency: 'INR',
        bookingDate: '2026-11-29',
        startAt: '2026-11-29T10:00:00Z',
        endAt: '2026-12-01T10:00:00Z',
        createdAt: '2026-11-25T00:00:00Z',
      },
      {
        id: 'b-completed',
        bookingReference: 'WK-3',
        businessId: 'biz-1',
        travelerHash: 'h3',
        status: 'completed',
        priceSnapshotMinor: 300000,
        currency: 'INR',
        bookingDate: '2026-11-10',
        startAt: '2026-11-10T10:00:00Z',
        endAt: '2026-11-12T10:00:00Z',
        createdAt: '2026-11-08T00:00:00Z',
      },
      {
        id: 'b-cancelled',
        bookingReference: 'WK-4',
        businessId: 'biz-1',
        travelerHash: 'h4',
        status: 'cancelled',
        priceSnapshotMinor: 150000,
        currency: 'INR',
        bookingDate: '2026-11-18',
        startAt: '2026-11-18T10:00:00Z',
        endAt: '2026-11-20T10:00:00Z',
        createdAt: '2026-11-16T00:00:00Z',
      },
    ];

    expect(
      classifyVendorInboxBookings(items, 'new', now).map(b => b.id),
    ).toEqual(['b-new']);
    expect(
      classifyVendorInboxBookings(items, 'upcoming', now).map(b => b.id),
    ).toEqual(['b-upcoming']);
    expect(
      classifyVendorInboxBookings(items, 'completed', now).map(b => b.id),
    ).toEqual(['b-completed']);
    expect(
      classifyVendorInboxBookings(items, 'cancelled', now).map(b => b.id),
    ).toEqual(['b-cancelled']);
  });

  it('validates vendor payout settings for UPI vs bank account and IFSC', () => {
    expect(
      vendorPayoutSettingsSchema.safeParse({
        accountHolderName: 'Sunrise Villa',
        upiId: 'sunrise@okicici',
        payoutSchedule: 'weekly',
      }).success,
    ).toBe(true);

    expect(
      vendorPayoutSettingsSchema.safeParse({
        accountHolderName: 'Sunrise Villa',
        accountNumber: '123456789012',
        ifscCode: 'HDFC0001234',
        payoutSchedule: 'daily',
      }).success,
    ).toBe(true);

    expect(
      vendorPayoutSettingsSchema.safeParse({
        accountHolderName: 'Sunrise Villa',
        payoutSchedule: 'weekly',
      }).success,
    ).toBe(false);

    expect(
      vendorPayoutSettingsSchema.safeParse({
        accountHolderName: 'Sunrise Villa',
        accountNumber: '123456789012',
        ifscCode: 'BAD',
      }).success,
    ).toBe(false);
  });

  it('maps BusinessTabs, Inbox Thread, and VendorPayouts paths cleanly in route-mapper', () => {
    expect(mapPathToRoute('/(app)/(business-tabs)/home')).toEqual({
      name: 'BusinessTabs',
      params: { screen: 'BusinessHome' },
    });
    expect(mapPathToRoute('/(app)/(business-tabs)/bookings')).toEqual({
      name: 'BusinessTabs',
      params: { screen: 'BusinessBookings' },
    });
    expect(mapPathToRoute('/(app)/(business-tabs)/inbox')).toEqual({
      name: 'BusinessTabs',
      params: { screen: 'BusinessInbox' },
    });
    expect(mapPathToRoute('/(app)/vendor/inbox/conv-42?asTraveler=1')).toEqual({
      name: 'BusinessConversationThread',
      params: { id: 'conv-42', asTraveler: '1' },
    });
    expect(mapPathToRoute('/(app)/vendor/payouts')).toEqual({
      name: 'VendorPayouts',
      params: {},
    });
  });
});
