import {
  BUSINESS_CATEGORIES,
  SERVICE_STATUSES,
  SERVICE_TYPES,
  businessProfileFormSchema,
  businessProfileUpdateSchema,
  businessServiceFormSchema,
  extractZodFieldErrors,
  vendorPayoutSettingsSchema,
} from '../../src/utils/businessValidation';
import {
  formatCompletenessSummary,
  getBusinessCompleteness,
  getBusinessCounts,
  getBusinessStatusDisplay,
  resolveBusinessCoverUrl,
} from '../../src/utils/businessSelectors';
import {
  applyOptimisticBookingStatusUpdate,
  buildVendorStatusUpdatePayload,
  classifyVendorInboxBookings,
} from '../../src/utils/bookingHelpers';
import {
  WIZARD_STEPS,
  createEmptyOnboardingDraft,
  validateWizardStep,
} from '../../src/utils/onboardingWizard';
import type { BookingRequest, Business } from '../../src/types/local.types';

jest.mock('../../src/utils/storage', () => {
  const store = new Map<string, string>();
  return {
    MMKVStorage: {
      setObject: jest.fn((key: string, val: unknown) => {
        store.set(key, JSON.stringify(val));
      }),
      getObject: jest.fn((key: string) => {
        const raw = store.get(key);
        return raw ? JSON.parse(raw) : undefined;
      }),
      deleteItem: jest.fn((key: string) => {
        store.delete(key);
      }),
    },
  };
});

describe('Phase 6 Mobile Regression, Zod Parity & Selector Invariants', () => {
  it('enforces shared Zod schema constraints matching backend validators', () => {
    expect(BUSINESS_CATEGORIES.length).toBeGreaterThanOrEqual(20);
    expect(SERVICE_TYPES).toContain('room');
    expect(SERVICE_STATUSES).toEqual([
      'draft',
      'published',
      'paused',
      'archived',
    ]);

    const badBiz = businessProfileFormSchema.safeParse({
      businessName: 'A',
      category: '',
      phone: '12',
      email: 'invalid',
      city: '',
      latitude: 120,
    });
    expect(badBiz.success).toBe(false);
    if (!badBiz.success) {
      const errMap = extractZodFieldErrors(badBiz);
      expect(errMap.businessName).toBeDefined();
      expect(errMap.category).toBeDefined();
      expect(errMap.phone).toBeDefined();
      expect(errMap.email).toBeDefined();
      expect(errMap.city).toBeDefined();
      expect(errMap.latitude).toBeDefined();
    }

    const goodUpdate = businessProfileUpdateSchema.safeParse({
      businessName: 'Alpine Chalet',
      category: 'homestay',
      city: 'Manali',
      phone: '+919876543210',
    });
    expect(goodUpdate.success).toBe(true);

    const badService = businessServiceFormSchema.safeParse({
      serviceName: 'R',
      serviceType: 'room',
      priceMinor: -10,
      currency: 'INR',
      totalInventory: 0,
      status: 'draft',
    });
    expect(badService.success).toBe(false);

    const badPayout = vendorPayoutSettingsSchema.safeParse({
      accountHolderName: 'Owner',
      upiId: 'invalid-upi',
      ifscCode: 'BAD',
      payoutSchedule: 'weekly',
    });
    expect(badPayout.success).toBe(false);
  });

  it('derives counts and completeness consistently without contradictory copy', () => {
    const partialBiz: Partial<Business> = {
      id: 'b-1',
      businessName: 'Hilltop Inn',
      city: 'Manali',
      latitude: 32.24,
      longitude: 77.18,
      phone: '+919876543210',
      verificationStatus: 'rejected',
      counts: {
        services: 5,
        publishedServices: 4,
        draftServices: 1,
        photos: 3,
        offers: 2,
        activeOffers: 1,
        reviews: 1,
        pendingRequests: 2,
      },
    };

    const liveCounts = getBusinessCounts(partialBiz, {
      services: [
        {
          id: 's1',
          serviceName: 'Deluxe Room',
          serviceType: 'room',
          basePriceMinor: 350000,
          currency: 'INR',
          status: 'published',
          isAvailable: true,
        } as any,
        {
          id: 's2',
          serviceName: 'Archived Room',
          serviceType: 'room',
          basePriceMinor: 250000,
          currency: 'INR',
          status: 'archived',
          isAvailable: false,
        } as any,
      ],
    });
    expect(liveCounts.services).toBe(1);
    expect(liveCounts.photos).toBe(3);

    const comp = getBusinessCompleteness(partialBiz, {
      score: 65,
      suggestedActions: ['Add business hours'],
    });
    expect(comp.score).toBe(65);
    expect(comp.summaryText).toContain('65% complete');
    expect(comp.summaryText).not.toContain('100%');
    expect(formatCompletenessSummary(100, [])).toBe(
      'Your profile is 100% complete.',
    );

    expect(
      getBusinessStatusDisplay({ verificationStatus: 'verified' }).label,
    ).toBe('Verified');
    expect(
      getBusinessStatusDisplay({ verificationStatus: 'rejected' }).label,
    ).toBe('Needs updates');
    expect(
      getBusinessStatusDisplay({ verificationStatus: 'suspended' }).label,
    ).toBe('Suspended');
    expect(
      getBusinessStatusDisplay({ verificationStatus: 'pending' }).label,
    ).toBe('Under review');

    expect(
      resolveBusinessCoverUrl({
        coverImageUrl: 'https://cdn.example.com/cover.jpg',
        media: [{ url: 'https://cdn.example.com/other.jpg' } as any],
      }),
    ).toBe('https://cdn.example.com/cover.jpg');
  });

  it('preserves canonical booking action mapping, classification, and wizard invariants', () => {
    expect(buildVendorStatusUpdatePayload('ACCEPTED').action).toBe('accept');
    expect(buildVendorStatusUpdatePayload('CONFIRMED').action).toBe('confirm');
    expect(buildVendorStatusUpdatePayload('DECLINED').action).toBe('decline');
    expect(buildVendorStatusUpdatePayload('REJECTED').action).toBe('decline');

    const snapshot: BookingRequest[] = [
      {
        id: 'bk-1',
        bookingReference: 'WK-900',
        businessId: 'biz-1',
        travelerHash: 't1',
        status: 'pending',
        priceSnapshotMinor: 120000,
        currency: 'INR',
        bookingDate: '2026-12-10',
        startAt: '2026-12-10T10:00:00Z',
        createdAt: '2026-11-26T00:00:00Z',
      },
    ];
    const next = applyOptimisticBookingStatusUpdate(
      snapshot,
      'bk-1',
      'ACCEPTED',
      'Confirmed!',
    );
    expect((next as BookingRequest[])[0].status).toBe('accepted');
    expect(snapshot[0].status).toBe('pending');

    const classifiedNew = classifyVendorInboxBookings(
      snapshot,
      'new',
      new Date('2026-11-27T00:00:00Z'),
    );
    expect(classifiedNew).toHaveLength(1);

    expect(WIZARD_STEPS).toHaveLength(6);
    const draft = createEmptyOnboardingDraft({
      email: 'host@example.com',
      category: 'hotel',
      businessName: 'Snow Peak Hotel',
      phone: '+919876543210',
    });
    expect(validateWizardStep(0, draft).valid).toBe(true);
    expect(validateWizardStep(1, draft).valid).toBe(true);
  });
});
