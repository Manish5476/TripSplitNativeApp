import { MASTER_PRICE_UNITS } from './serviceCatalog';
import type {
  CancellationPolicyRuleDTO,
  DiscoverFilterOption,
  DiscoverFiltersPayload,
  MasterBootstrapPayload,
  MasterDestination,
  MasterItem,
  MasterLookupEntry,
  MasterTranslationMap,
  RegionalKycDocType,
} from '../types/local.types';
import {
  MARKETPLACE_REGIONS,
  type MarketplaceRegionCode,
} from '../stores/region.store';

export interface TranslatableMasterEntry {
  label?: string | null;
  name?: string | null;
  slug?: string | null;
  translations?: MasterTranslationMap | null;
  metadata?:
    { translations?: MasterTranslationMap } | Record<string, any> | null;
}

export function resolveDeviceLocale(): string {
  try {
    const resolved = Intl?.DateTimeFormat?.().resolvedOptions?.().locale;
    if (typeof resolved === 'string' && resolved.trim()) {
      return resolved.trim().toLowerCase();
    }
  } catch {
    // Fallback below when Intl is unavailable in lightweight runtime
  }
  return 'en';
}

/**
 * Upgrade 4: Translation-Ready Label Resolution.
 * Checks full locale (e.g. "hi-IN"), base language ("hi"), then default English label/name.
 */
export function resolveMasterLabel(
  entry?: TranslatableMasterEntry | null,
  activeLocale?: string,
  fallbackLabel?: string,
): string {
  if (!entry) return fallbackLabel || '';
  const locale = (activeLocale || resolveDeviceLocale()).toLowerCase();
  const baseLang = locale.split('-')[0];
  const translations =
    entry.translations ||
    (entry.metadata?.translations &&
    typeof entry.metadata.translations === 'object'
      ? (entry.metadata.translations as MasterTranslationMap)
      : undefined);

  if (translations) {
    if (
      typeof translations[locale] === 'string' &&
      translations[locale].trim()
    ) {
      return translations[locale].trim();
    }
    if (
      baseLang &&
      typeof translations[baseLang] === 'string' &&
      translations[baseLang].trim()
    ) {
      return translations[baseLang].trim();
    }
  }

  return (
    entry.label?.trim() ||
    entry.name?.trim() ||
    fallbackLabel ||
    entry.slug ||
    ''
  );
}

/**
 * Upgrade 2: Filters active picker entries sorted by backend sortOrder while
 * leaving deprecated entries safely resolvable in `allOptionsById`.
 */
export function filterActiveSorted<
  T extends { isActive?: boolean; sortOrder?: number },
>(items?: T[] | null): T[] {
  if (!Array.isArray(items)) return [];
  return [...items]
    .filter(item => item && item.isActive !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

const OFFLINE_PRICE_BUCKETS_BY_REGION: Record<string, DiscoverFilterOption[]> =
  {
    IN: [
      {
        id: 'all',
        slug: 'all',
        label: 'Any',
        sub: 'All budgets',
        isActive: true,
        sortOrder: 1,
      },
      {
        id: 'budget',
        slug: 'budget',
        label: 'Budget',
        sub: '< ₹2,000',
        minMinor: 0,
        maxMinor: 200000,
        isActive: true,
        sortOrder: 2,
      },
      {
        id: 'mid',
        slug: 'mid',
        label: 'Mid-Range',
        sub: '₹2,000 – ₹6,000',
        minMinor: 200000,
        maxMinor: 600000,
        isActive: true,
        sortOrder: 3,
      },
      {
        id: 'luxury',
        slug: 'luxury',
        label: 'Luxury',
        sub: '₹6,000+',
        minMinor: 600000,
        isActive: true,
        sortOrder: 4,
      },
    ],
    US: [
      {
        id: 'all',
        slug: 'all',
        label: 'Any',
        sub: 'All budgets',
        isActive: true,
        sortOrder: 1,
      },
      {
        id: 'budget',
        slug: 'budget',
        label: 'Budget',
        sub: '< $75',
        minMinor: 0,
        maxMinor: 7500,
        isActive: true,
        sortOrder: 2,
      },
      {
        id: 'mid',
        slug: 'mid',
        label: 'Mid-Range',
        sub: '$75 – $200',
        minMinor: 7500,
        maxMinor: 20000,
        isActive: true,
        sortOrder: 3,
      },
      {
        id: 'luxury',
        slug: 'luxury',
        label: 'Luxury',
        sub: '$200+',
        minMinor: 20000,
        isActive: true,
        sortOrder: 4,
      },
    ],
    EU: [
      {
        id: 'all',
        slug: 'all',
        label: 'Any',
        sub: 'All budgets',
        isActive: true,
        sortOrder: 1,
      },
      {
        id: 'budget',
        slug: 'budget',
        label: 'Budget',
        sub: '< €70',
        minMinor: 0,
        maxMinor: 7000,
        isActive: true,
        sortOrder: 2,
      },
      {
        id: 'mid',
        slug: 'mid',
        label: 'Mid-Range',
        sub: '€70 – €180',
        minMinor: 7000,
        maxMinor: 18000,
        isActive: true,
        sortOrder: 3,
      },
      {
        id: 'luxury',
        slug: 'luxury',
        label: 'Luxury',
        sub: '€180+',
        minMinor: 18000,
        isActive: true,
        sortOrder: 4,
      },
    ],
    SEA: [
      {
        id: 'all',
        slug: 'all',
        label: 'Any',
        sub: 'All budgets',
        isActive: true,
        sortOrder: 1,
      },
      {
        id: 'budget',
        slug: 'budget',
        label: 'Budget',
        sub: '< $45',
        minMinor: 0,
        maxMinor: 4500,
        isActive: true,
        sortOrder: 2,
      },
      {
        id: 'mid',
        slug: 'mid',
        label: 'Mid-Range',
        sub: '$45 – $140',
        minMinor: 4500,
        maxMinor: 14000,
        isActive: true,
        sortOrder: 3,
      },
      {
        id: 'luxury',
        slug: 'luxury',
        label: 'Luxury',
        sub: '$140+',
        minMinor: 14000,
        isActive: true,
        sortOrder: 4,
      },
    ],
  };

const OFFLINE_DATE_RANGE_AMENITIES: DiscoverFilterOption[] = [
  {
    id: 'wifi',
    slug: 'wifi',
    label: 'WiFi',
    icon: 'wifi',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'breakfast',
    slug: 'breakfast',
    label: 'Breakfast',
    icon: 'utensils',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'swimming_pool',
    slug: 'swimming_pool',
    label: 'Pool',
    icon: 'waves',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'air_conditioning',
    slug: 'air_conditioning',
    label: 'AC',
    icon: 'wind',
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'pet_friendly',
    slug: 'pet_friendly',
    label: 'Pet-Friendly',
    icon: 'heart',
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'parking',
    slug: 'parking',
    label: 'Parking',
    icon: 'car',
    isActive: true,
    sortOrder: 6,
  },
];

const OFFLINE_VEHICLE_CLASSES: DiscoverFilterOption[] = [
  {
    id: 'hatchback',
    slug: 'hatchback',
    label: 'Hatchback',
    icon: 'car',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'sedan',
    slug: 'sedan',
    label: 'Sedan',
    icon: 'car',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'suv',
    slug: 'suv',
    label: 'SUV',
    icon: 'truck',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'scooter',
    slug: 'scooter',
    label: 'Scooter',
    icon: 'navigation',
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'bike',
    slug: 'bike',
    label: 'Motorcycle / Bike',
    icon: 'navigation',
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'electric_vehicle',
    slug: 'electric_vehicle',
    label: 'EV',
    icon: 'zap',
    isActive: true,
    sortOrder: 6,
  },
];

const OFFLINE_TIME_WINDOWS: DiscoverFilterOption[] = [
  {
    id: 'morning',
    slug: 'tw_morning',
    label: 'Morning',
    sub: '6 AM – 12 PM',
    icon: 'sun',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'afternoon',
    slug: 'tw_afternoon',
    label: 'Afternoon',
    sub: '12 PM – 5 PM',
    icon: 'sun',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'evening',
    slug: 'tw_evening',
    label: 'Evening',
    sub: '5 PM – 11 PM',
    icon: 'moon',
    isActive: true,
    sortOrder: 3,
  },
];

const OFFLINE_GUIDE_LANGUAGES: DiscoverFilterOption[] = [
  {
    id: 'english',
    slug: 'english',
    label: 'English',
    isActive: true,
    sortOrder: 1,
  },
  { id: 'hindi', slug: 'hindi', label: 'Hindi', isActive: true, sortOrder: 2 },
  {
    id: 'spanish',
    slug: 'spanish',
    label: 'Spanish',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'french',
    slug: 'french',
    label: 'French',
    isActive: true,
    sortOrder: 4,
  },
];

const OFFLINE_QUICK_FILTERS: DiscoverFilterOption[] = [
  {
    id: 'zero_fee',
    slug: 'zero_fee',
    label: '0% Platform Fee',
    icon: 'sparkles',
    emoji: '✨',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'free_cancel',
    slug: 'free_cancel',
    label: 'Free Cancel',
    icon: 'shield-check',
    emoji: '🛡️',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'top_rated',
    slug: 'top_rated',
    label: 'Top Rated 4.5+',
    icon: 'star',
    emoji: '⭐',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'instant',
    slug: 'instant',
    label: 'Instant Confirm',
    icon: 'zap',
    emoji: '⚡',
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'verified',
    slug: 'verified',
    label: 'Verified Portfolio',
    icon: 'check-circle',
    emoji: '✅',
    isActive: true,
    sortOrder: 5,
  },
];

const OFFLINE_RATING_THRESHOLDS: DiscoverFilterOption[] = [
  { id: 'all', slug: 'all', label: 'Any Rating', isActive: true, sortOrder: 1 },
  { id: '4.0', slug: '4.0', label: '4.0 ★ & up', isActive: true, sortOrder: 2 },
  { id: '4.5', slug: '4.5', label: '4.5 ★ & up', isActive: true, sortOrder: 3 },
];

const OFFLINE_SORT_OPTIONS: DiscoverFilterOption[] = [
  {
    id: 'recommended',
    slug: 'recommended',
    label: 'Recommended',
    icon: 'sparkles',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'rating',
    slug: 'rating',
    label: 'Highest Rated',
    icon: 'star',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'distance',
    slug: 'distance',
    label: 'Nearest First',
    icon: 'navigation',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'price_asc',
    slug: 'price_asc',
    label: 'Price: Low to High',
    icon: 'arrow-down',
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'price_desc',
    slug: 'price_desc',
    label: 'Price: High to Low',
    icon: 'arrow-up',
    isActive: true,
    sortOrder: 5,
  },
];

const OFFLINE_KYC_DOCS: RegionalKycDocType[] = [
  {
    key: 'id_proof',
    label: 'Government Photo ID',
    hint: 'Passport / National ID / Aadhaar / PAN',
    regionCodes: ['IN', 'US', 'EU', 'SEA'],
    isActive: true,
    sortOrder: 1,
  },
  {
    key: 'payout_kyc',
    label: 'Bank / Payout KYC',
    hint: 'Cancelled cheque, bank statement or Tax/PAN verification',
    regionCodes: ['IN', 'US', 'EU', 'SEA'],
    isActive: true,
    sortOrder: 2,
  },
  {
    key: 'trade_license',
    label: 'Trade / Business License',
    hint: 'Municipal trade registration, Gumasta or LLC Certificate',
    regionCodes: ['IN', 'US', 'EU', 'SEA'],
    isActive: true,
    sortOrder: 3,
  },
  {
    key: 'gst_certificate',
    label: 'GSTIN Certificate',
    hint: 'Indian Goods & Services Tax registration certificate',
    regionCodes: ['IN'],
    isActive: true,
    sortOrder: 4,
  },
  {
    key: 'fssai_license',
    label: 'FSSAI Food License',
    hint: 'Mandatory 14-digit FSSAI registration for dining & cafes',
    regionCodes: ['IN'],
    isActive: true,
    sortOrder: 5,
  },
  {
    key: 'ein_tax_id',
    label: 'EIN / State Seller Permit',
    hint: 'IRS EIN or State Business Permit',
    regionCodes: ['US'],
    isActive: true,
    sortOrder: 6,
  },
  {
    key: 'vat_registration',
    label: 'EU VAT / Chamber Registration',
    hint: 'National Chamber & EU VAT ID',
    regionCodes: ['EU'],
    isActive: true,
    sortOrder: 7,
  },
  {
    key: 'sea_business_reg',
    label: 'SSM / ACRA / TAT Registration',
    hint: 'Regional business or tourism registration',
    regionCodes: ['SEA'],
    isActive: true,
    sortOrder: 8,
  },
  {
    key: 'vehicle_rc',
    label: 'Vehicle RC & Insurance',
    hint: 'Commercial vehicle registration & active policy',
    regionCodes: ['IN', 'US', 'EU', 'SEA'],
    isActive: true,
    sortOrder: 9,
  },
  {
    key: 'driving_license',
    label: 'Commercial Driving License',
    hint: 'Valid driver license for cab & chauffeur operators',
    regionCodes: ['IN', 'US', 'EU', 'SEA'],
    isActive: true,
    sortOrder: 10,
  },
  {
    key: 'commercial_permit',
    label: 'Commercial Transport Permit',
    hint: 'State or regional passenger carriage authorization',
    regionCodes: ['IN', 'US', 'EU', 'SEA'],
    isActive: true,
    sortOrder: 11,
  },
  {
    key: 'tourism_permit',
    label: 'Guide / Tourism Permit',
    hint: 'Official Ministry of Tourism or Heritage Guide ID',
    regionCodes: ['IN', 'US', 'EU', 'SEA'],
    isActive: true,
    sortOrder: 12,
  },
];

const OFFLINE_CANCELLATION_POLICIES: CancellationPolicyRuleDTO[] = [
  {
    id: 'cpol_flexible_24h',
    policyKey: 'flexible_24h',
    displayName: 'Flexible (Full refund ≥ 24h)',
    tiersJson: [
      { minHoursBeforeStart: 24, refundPct: 100 },
      { minHoursBeforeStart: 0, refundPct: 0 },
    ],
    summary: 'Free cancellation up to 24h before start',
    hostCancelPenaltyScore: 10,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'cpol_moderate_72h',
    policyKey: 'moderate_72h',
    displayName: 'Moderate (100% ≥ 72h, 50% ≥ 24h)',
    tiersJson: [
      { minHoursBeforeStart: 72, refundPct: 100 },
      { minHoursBeforeStart: 24, refundPct: 50 },
      { minHoursBeforeStart: 0, refundPct: 0 },
    ],
    summary: 'Free cancellation up to 72h before start',
    hostCancelPenaltyScore: 15,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'cpol_strict',
    policyKey: 'strict',
    displayName: 'Strict (50% ≥ 7 days)',
    tiersJson: [
      { minHoursBeforeStart: 168, refundPct: 50 },
      { minHoursBeforeStart: 0, refundPct: 0 },
    ],
    summary: '50% refund up to 168h before start',
    hostCancelPenaltyScore: 20,
    isActive: true,
    sortOrder: 3,
  },
];

const OFFLINE_BUSINESS_CATEGORIES: MasterItem[] = [
  {
    id: 'cat_hotel',
    masterCategorySlug: 'business_categories',
    slug: 'hotel',
    name: 'Hotel',
    icon: 'hotel',
    description: 'Rooms, suites & boutique stays',
    metadata: {
      emoji: '🏨',
      categoryTagline: 'Rooms, suites & boutique stays',
    },
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'cat_resort',
    masterCategorySlug: 'business_categories',
    slug: 'resort',
    name: 'Resort',
    icon: 'sun',
    description: 'Retreats, villas & leisure',
    metadata: { emoji: '🌴', categoryTagline: 'Retreats, villas & leisure' },
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'cat_homestay',
    masterCategorySlug: 'business_categories',
    slug: 'homestay',
    name: 'Homestay',
    icon: 'home',
    description: 'Hosted local stays',
    metadata: { emoji: '🏡', categoryTagline: 'Hosted local stays' },
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'cat_hostel',
    masterCategorySlug: 'business_categories',
    slug: 'hostel',
    name: 'Hostel',
    icon: 'bed',
    description: 'Shared dorms & social beds',
    metadata: { emoji: '🛏️', categoryTagline: 'Shared dorms & social beds' },
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'cat_restaurant',
    masterCategorySlug: 'business_categories',
    slug: 'restaurant',
    name: 'Restaurant',
    icon: 'utensils',
    description: 'Dine-in tables & tasting menus',
    metadata: {
      emoji: '🍽️',
      categoryTagline: 'Dine-in tables & tasting menus',
    },
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'cat_cafe',
    masterCategorySlug: 'business_categories',
    slug: 'cafe',
    name: 'Cafe',
    icon: 'coffee',
    description: 'Coffee, brunch & hangouts',
    metadata: { emoji: '☕', categoryTagline: 'Coffee, brunch & hangouts' },
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 'cat_cab',
    masterCategorySlug: 'business_categories',
    slug: 'cab',
    name: 'Cab / Taxi',
    icon: 'car',
    description: 'Airport & intercity transfers',
    metadata: { emoji: '🚕', categoryTagline: 'Airport & intercity transfers' },
    isActive: true,
    sortOrder: 7,
  },
  {
    id: 'cat_bike_rental',
    masterCategorySlug: 'business_categories',
    slug: 'bike_rental',
    name: 'Bike Rental',
    icon: 'navigation',
    description: 'Scooters & motorcycles',
    metadata: { emoji: '🛵', categoryTagline: 'Scooters & motorcycles' },
    isActive: true,
    sortOrder: 8,
  },
  {
    id: 'cat_car_rental',
    masterCategorySlug: 'business_categories',
    slug: 'car_rental',
    name: 'Car Rental',
    icon: 'car',
    description: 'Self-drive & chauffeur fleet',
    metadata: { emoji: '🚙', categoryTagline: 'Self-drive & chauffeur fleet' },
    isActive: true,
    sortOrder: 9,
  },
  {
    id: 'cat_tour_guide',
    masterCategorySlug: 'business_categories',
    slug: 'tour_guide',
    name: 'Tour Guide',
    icon: 'compass',
    description: 'Guided walks & local experts',
    metadata: { emoji: '🗺️', categoryTagline: 'Guided walks & local experts' },
    isActive: true,
    sortOrder: 10,
  },
  {
    id: 'cat_tour_operator',
    masterCategorySlug: 'business_categories',
    slug: 'tour_operator',
    name: 'Tour Operator',
    icon: 'map',
    description: 'Multi-day curated packages',
    metadata: { emoji: '🧭', categoryTagline: 'Multi-day curated packages' },
    isActive: true,
    sortOrder: 11,
  },
  {
    id: 'cat_activity_provider',
    masterCategorySlug: 'business_categories',
    slug: 'activity_provider',
    name: 'Activity Provider',
    icon: 'compass',
    description: 'Workshops & outdoor thrills',
    metadata: { emoji: '🏄', categoryTagline: 'Workshops & outdoor thrills' },
    isActive: true,
    sortOrder: 12,
  },
  {
    id: 'cat_shop',
    masterCategorySlug: 'business_categories',
    slug: 'shop',
    name: 'Retail & Craft',
    icon: 'shopping-bag',
    description: 'Local crafts & essentials',
    metadata: { emoji: '🛍️', categoryTagline: 'Local crafts & essentials' },
    isActive: true,
    sortOrder: 13,
  },
  {
    id: 'cat_photographer',
    masterCategorySlug: 'business_categories',
    slug: 'photographer',
    name: 'Photographer',
    icon: 'camera',
    description: 'Vacation shoots & reels',
    metadata: { emoji: '📸', categoryTagline: 'Vacation shoots & reels' },
    isActive: true,
    sortOrder: 14,
  },
];

const OFFLINE_DESTINATIONS: Record<string, MasterDestination[]> = {
  IN: [
    {
      slug: 'dest_goa',
      city: 'Goa',
      state: 'Goa',
      country: 'India',
      popular: true,
      businessCount: 42,
      isActive: true,
      sortOrder: 1,
    },
    {
      slug: 'dest_manali',
      city: 'Manali',
      state: 'Himachal Pradesh',
      country: 'India',
      popular: true,
      businessCount: 28,
      isActive: true,
      sortOrder: 2,
    },
    {
      slug: 'dest_jaipur',
      city: 'Jaipur',
      state: 'Rajasthan',
      country: 'India',
      popular: true,
      businessCount: 35,
      isActive: true,
      sortOrder: 3,
    },
  ],
  US: [
    {
      slug: 'dest_nyc',
      city: 'New York',
      state: 'NY',
      country: 'United States',
      popular: true,
      businessCount: 38,
      isActive: true,
      sortOrder: 1,
    },
    {
      slug: 'dest_sf',
      city: 'San Francisco',
      state: 'CA',
      country: 'United States',
      popular: true,
      businessCount: 27,
      isActive: true,
      sortOrder: 2,
    },
  ],
  EU: [
    {
      slug: 'dest_lisbon',
      city: 'Lisbon',
      state: 'Lisbon',
      country: 'Portugal',
      popular: true,
      businessCount: 30,
      isActive: true,
      sortOrder: 1,
    },
    {
      slug: 'dest_barcelona',
      city: 'Barcelona',
      state: 'Catalonia',
      country: 'Spain',
      popular: true,
      businessCount: 34,
      isActive: true,
      sortOrder: 2,
    },
  ],
  SEA: [
    {
      slug: 'dest_bali',
      city: 'Ubud & Canggu',
      state: 'Bali',
      country: 'Indonesia',
      popular: true,
      businessCount: 39,
      isActive: true,
      sortOrder: 1,
    },
    {
      slug: 'dest_bangkok',
      city: 'Bangkok',
      state: 'Bangkok',
      country: 'Thailand',
      popular: true,
      businessCount: 36,
      isActive: true,
      sortOrder: 2,
    },
  ],
};

export function getOfflineDiscoverFiltersFallback(
  regionCode: string = 'IN',
): DiscoverFiltersPayload {
  const region = (regionCode || 'IN').toUpperCase() as MarketplaceRegionCode;
  const meta =
    MARKETPLACE_REGIONS.find(r => r.code === region) || MARKETPLACE_REGIONS[0];
  const priceBuckets =
    OFFLINE_PRICE_BUCKETS_BY_REGION[meta.code] ||
    OFFLINE_PRICE_BUCKETS_BY_REGION.US;

  const allOptionsById: Record<string, DiscoverFilterOption> = {};
  for (const opt of [
    ...OFFLINE_DATE_RANGE_AMENITIES,
    ...OFFLINE_VEHICLE_CLASSES,
    ...OFFLINE_TIME_WINDOWS,
    ...OFFLINE_GUIDE_LANGUAGES,
    ...OFFLINE_QUICK_FILTERS,
    ...priceBuckets,
    ...OFFLINE_RATING_THRESHOLDS,
    ...OFFLINE_SORT_OPTIONS,
  ]) {
    allOptionsById[opt.id] = opt;
    if (opt.slug) allOptionsById[opt.slug] = opt;
  }

  return {
    regionCode: meta.code,
    currency: meta.currency,
    priceBuckets,
    categoryFilters: {
      DATE_RANGE: OFFLINE_DATE_RANGE_AMENITIES,
      ROUTE_DISPATCH: OFFLINE_VEHICLE_CLASSES,
      TIME_SLOT: {
        timeWindows: OFFLINE_TIME_WINDOWS,
        guideLanguages: OFFLINE_GUIDE_LANGUAGES,
      },
      bySchedulingMode: {
        DATE_RANGE: OFFLINE_DATE_RANGE_AMENITIES,
        ROUTE_DISPATCH: OFFLINE_VEHICLE_CLASSES,
        TIME_SLOT: [...OFFLINE_TIME_WINDOWS, ...OFFLINE_GUIDE_LANGUAGES],
      },
    },
    ratingThresholds: OFFLINE_RATING_THRESHOLDS,
    sortOptions: OFFLINE_SORT_OPTIONS,
    quickFilters: OFFLINE_QUICK_FILTERS,
    radiusOptionsKm: [5, 15, 25, 50, 100],
    allOptionsById,
  };
}

export function buildMasterLookupIndex(
  payload?: Partial<MasterBootstrapPayload> | null,
): Record<string, MasterLookupEntry> {
  const index: Record<string, MasterLookupEntry> = {
    ...(payload?.allOptionsById || {}),
  };
  const register = (kind: string, entry: MasterLookupEntry) => {
    index[`${kind}:${entry.slug}`] = entry;
    if (entry.id && entry.id !== entry.slug) {
      index[`${kind}:${entry.id}`] = entry;
    }
    if (!index[entry.slug]) {
      index[entry.slug] = entry;
    }
  };

  const categoryBuckets: Array<[string, MasterItem[] | undefined]> = [
    ['business_categories', payload?.businessCategories],
    ['service_types', payload?.serviceTypes],
    ['price_units', payload?.priceUnits],
    ['amenities', payload?.amenities],
    ['vehicle_types', payload?.vehicleTypes],
    ['languages', payload?.languages],
    ['cuisines', payload?.cuisines],
  ];

  for (const [bucketKind, list] of categoryBuckets) {
    for (const item of list || []) {
      const kind = item.masterCategorySlug || item.categorySlug || bucketKind;
      register(kind, {
        id: item.id,
        kind,
        slug: item.slug,
        label: item.name,
        sub: item.description || undefined,
        icon: item.icon || undefined,
        emoji:
          typeof item.metadata?.emoji === 'string'
            ? item.metadata.emoji
            : undefined,
        isActive: item.isActive !== false,
        sortOrder: item.sortOrder ?? 0,
        translations: item.translations,
        metadata: item.metadata ?? null,
      });
    }
  }

  for (const doc of payload?.kycDocumentTypes || []) {
    register('kyc', {
      id: doc.key,
      kind: 'kyc',
      slug: doc.key,
      label: doc.label,
      sub: doc.hint,
      icon: 'shield-check',
      isActive: doc.isActive !== false,
      sortOrder: doc.sortOrder ?? 0,
      translations: doc.translations,
    });
  }

  for (const pol of payload?.cancellationPolicies || []) {
    register('policy', {
      id: pol.id,
      kind: 'policy',
      slug: pol.policyKey,
      label: pol.displayName,
      sub: pol.summary,
      icon: 'shield-check',
      isActive: pol.isActive !== false,
      sortOrder: pol.sortOrder ?? 0,
      translations: pol.translations,
      metadata: {
        tiersJson: pol.tiersJson,
        hostCancelPenaltyScore: pol.hostCancelPenaltyScore,
      },
    });
  }

  for (const [key, opt] of Object.entries(
    payload?.discoverFilters?.allOptionsById || {},
  )) {
    register('filter', {
      id: opt.id || key,
      kind: 'filter',
      slug: opt.slug || key,
      label: opt.label,
      sub: opt.sub,
      icon: opt.icon,
      emoji: opt.emoji,
      isActive: opt.isActive !== false,
      sortOrder: opt.sortOrder ?? 0,
      translations: opt.translations,
      metadata: opt.metadata ?? null,
    });
  }

  return index;
}

export function getOfflineMasterBootstrapFallback(
  regionCode: string = 'IN',
): MasterBootstrapPayload {
  const region = (regionCode || 'IN').toUpperCase() as MarketplaceRegionCode;
  const meta =
    MARKETPLACE_REGIONS.find(r => r.code === region) || MARKETPLACE_REGIONS[0];
  const discoverFilters = getOfflineDiscoverFiltersFallback(meta.code);
  const priceUnits: MasterItem[] = MASTER_PRICE_UNITS.map(u => ({
    id: `item_${u.slug}`,
    masterCategorySlug: 'price_units',
    slug: u.slug,
    name: u.name,
    description: u.description,
    icon: 'tag',
    metadata: { serviceTypes: u.serviceTypes, categories: u.categories },
    isActive: true,
  }));

  const kycDocumentTypes = OFFLINE_KYC_DOCS.filter(
    d => !d.regionCodes || d.regionCodes.includes(meta.code),
  );

  const partial: MasterBootstrapPayload = {
    version: 'offline-fallback-v1',
    regionCode: meta.code,
    regionMeta: {
      regionCode: meta.code,
      displayName: meta.label,
      defaultCurrency: meta.currency,
      countryCodes: [meta.code],
      marketplaceEnabled: true,
      checkoutEnabled: true,
    },
    generatedAt: new Date(0).toISOString(),
    categories: [],
    businessCategories: OFFLINE_BUSINESS_CATEGORIES,
    serviceTypes: [],
    priceUnits,
    amenities: [],
    vehicleTypes: [],
    languages: [],
    cuisines: [],
    destinations: OFFLINE_DESTINATIONS[meta.code] || OFFLINE_DESTINATIONS.IN,
    blueprints: [],
    cancellationPolicies: OFFLINE_CANCELLATION_POLICIES,
    kycDocumentTypes,
    discoverFilters,
    allOptionsById: {},
  };

  partial.allOptionsById = buildMasterLookupIndex(partial);
  return partial;
}
