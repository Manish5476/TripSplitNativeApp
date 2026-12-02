jest.mock('../../src/core/storage/MMKVStorage', () => {
  const mem = new Map<string, any>();
  return {
    MMKVStorage: {
      setObject: (k: string, v: any) => mem.set(k, v),
      getObject: (k: string) => mem.get(k),
      deleteItem: (k: string) => mem.delete(k),
    },
  };
});

import {
  getCachedPlatformFlags,
  setCachedPlatformFlags,
} from '../../src/hooks/usePlatformFlags';
import { canShowAd } from '../../src/services/ads/adEligibilityService';
import { ADS_CONFIG } from '../../src/services/ads/adConfig';

describe('Admin Runtime Platform Flags & Ad Gating', () => {
  beforeEach(() => {
    setCachedPlatformFlags({ adsEnabled: false, marketplaceEnabled: false });
  });

  it('defaults to Core TripSplit mode (ads off, marketplace off) until admin enables them', () => {
    const flags = getCachedPlatformFlags();
    expect(flags.adsEnabled).toBe(false);
    expect(flags.marketplaceEnabled).toBe(false);

    const adDecision = canShowAd({
      user: { id: 'u1', role: 'user' },
      entitlements: { isPaid: false, features: {} },
      placement: 'dashboard',
    });
    expect(adDecision.eligible).toBe(false);
    expect(adDecision.reason).toBe('AD_DISABLED');
  });

  it('allows eligible contextual ads for free users once admin sets adsEnabled=true', () => {
    setCachedPlatformFlags({ adsEnabled: true, marketplaceEnabled: false });
    expect(ADS_CONFIG.enabled).toBe(true);

    const freeUserAd = canShowAd({
      user: { id: 'u1', role: 'user' },
      entitlements: { isPaid: false, features: {} },
      placement: 'dashboard',
      platform: 'android',
    });
    expect(freeUserAd.eligible).toBe(true);

    const paidUserAd = canShowAd({
      user: { id: 'u2', role: 'premium' },
      entitlements: { isPaid: true, features: { no_ads: true } },
      placement: 'dashboard',
      platform: 'android',
    });
    expect(paidUserAd.eligible).toBe(false);
    expect(paidUserAd.reason).toBe('PREMIUM_USER');
  });
});
