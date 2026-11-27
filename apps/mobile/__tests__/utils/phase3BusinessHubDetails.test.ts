import {
  formatCompletenessSummary,
  getBusinessCompleteness,
  getBusinessCounts,
  resolveBusinessCoverUrl,
} from '../../src/utils/businessSelectors';
import type { Business } from '../../src/types/local.types';

describe('Phase 3 Business Hub checklists, service status counts, and cover resolution', () => {
  it('builds the default 8-item completeness checklist when server checklist is absent', () => {
    const emptyBiz: Partial<Business> = {
      id: 'biz-empty',
      businessName: '',
      completenessScore: 0,
    };

    const emptyResult = getBusinessCompleteness(emptyBiz);
    expect(emptyResult.checklist).toHaveLength(8);
    expect(emptyResult.checklist?.map(item => item.key)).toEqual([
      'photos',
      'hours',
      'location',
      'description',
      'contact',
      'pricing',
      'amenities',
      'policies',
    ]);
    expect(emptyResult.checklist?.every(item => !item.completed)).toBe(true);
    expect(emptyResult.summaryText).toBe('Your profile is 0% complete.');

    const partialBiz: Partial<Business> = {
      id: 'biz-partial',
      businessName: 'Pinecrest Lodge',
      city: 'Shimla',
      latitude: 31.1048,
      longitude: 77.1734,
      description: 'Cozy pinewood cottages overlooking the valley.',
      phone: '+919876543210',
      openingHours: {
        summary: '24/7 check-in',
        checkIn: '13:00',
        checkOut: '11:00',
      },
      policies: { cancellation: 'Free cancellation up to 48 hours prior.' },
      counts: {
        services: 2,
        publishedServices: 1,
        draftServices: 1,
        photos: 3,
        offers: 0,
        activeOffers: 0,
        reviews: 0,
        pendingRequests: 0,
        reservations: 0,
        leads: 0,
      },
      completeness: {
        score: 90,
        suggestedActions: ['Tag amenities'],
        missingFields: ['Tag amenities'],
        summaryText: 'Your profile is 90% complete.',
      },
    };

    const partialResult = getBusinessCompleteness(partialBiz);
    const completedByKey = Object.fromEntries(
      (partialResult.checklist || []).map(item => [item.key, item.completed]),
    );

    expect(completedByKey.photos).toBe(true);
    expect(completedByKey.hours).toBe(true);
    expect(completedByKey.location).toBe(true);
    expect(completedByKey.description).toBe(true);
    expect(completedByKey.contact).toBe(true);
    expect(completedByKey.pricing).toBe(true);
    expect(completedByKey.policies).toBe(true);
    expect(completedByKey.amenities).toBe(false);
    expect(partialResult.score).toBe(90);
    expect(partialResult.summaryText).toBe(
      'Your profile is 90% complete. Next: Tag amenities',
    );
  });

  it('tracks published, draft, and paused active services separately while excluding archived', () => {
    const counts = getBusinessCounts(
      { id: 'biz-1' },
      {
        services: [
          {
            id: 's-pub',
            businessId: 'biz-1',
            serviceName: 'Luxury Tent',
            serviceType: 'room',
            basePriceMinor: 350000,
            currency: 'INR',
            status: 'published',
            isAvailable: true,
          },
          {
            id: 's-draft',
            businessId: 'biz-1',
            serviceName: 'Luxury Tent (Copy)',
            serviceType: 'room',
            basePriceMinor: 350000,
            currency: 'INR',
            status: 'draft',
            isAvailable: false,
          },
          {
            id: 's-paused',
            businessId: 'biz-1',
            serviceName: 'Night Safari',
            serviceType: 'experience',
            basePriceMinor: 150000,
            currency: 'INR',
            status: 'paused',
            isAvailable: false,
          },
          {
            id: 's-archived',
            businessId: 'biz-1',
            serviceName: 'Deprecated Transfer',
            serviceType: 'transfer',
            basePriceMinor: 50000,
            currency: 'INR',
            status: 'archived',
            isAvailable: false,
          },
        ],
      },
    );

    expect(counts.services).toBe(3);
    expect(counts.publishedServices).toBe(1);
    expect(counts.draftServices).toBe(1);
  });

  it('resolves business cover photo cleanly across coverImageUrl, media cover, and fallback photo', () => {
    expect(
      resolveBusinessCoverUrl({
        coverImageUrl: 'https://cdn.example/explicit-cover.jpg',
        media: [
          {
            id: 'm1',
            url: 'https://cdn.example/gallery.jpg',
            mediaType: 'image',
          },
        ],
      }),
    ).toBe('https://cdn.example/explicit-cover.jpg');

    expect(
      resolveBusinessCoverUrl({
        media: [
          {
            id: 'm1',
            url: 'https://cdn.example/first.jpg',
            mediaType: 'image',
          },
          {
            id: 'm2',
            url: 'https://cdn.example/marked-cover.jpg',
            mediaType: 'cover',
            isCover: true,
          },
        ],
      }),
    ).toBe('https://cdn.example/marked-cover.jpg');

    expect(
      resolveBusinessCoverUrl({
        media: [
          {
            id: 'm1',
            url: 'https://cdn.example/only-photo.jpg',
            mediaType: 'gallery',
          },
        ],
      }),
    ).toBe('https://cdn.example/only-photo.jpg');

    expect(resolveBusinessCoverUrl({ media: [] })).toBeNull();
  });

  it('clamps completeness percentages cleanly in formatCompletenessSummary', () => {
    expect(formatCompletenessSummary(-10)).toBe('Your profile is 0% complete.');
    expect(formatCompletenessSummary(142)).toBe(
      'Your profile is 100% complete.',
    );
    expect(formatCompletenessSummary(64.6, ['Add cover photo'])).toBe(
      'Your profile is 65% complete. Next: Add cover photo',
    );
  });
});
