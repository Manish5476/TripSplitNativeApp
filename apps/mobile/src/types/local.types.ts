export type BusinessCategory =
  | 'STAY'
  | 'DINING'
  | 'TRANSPORT'
  | 'RENTAL'
  | 'ACTIVITY'
  | 'hotel'
  | 'resort'
  | 'homestay'
  | 'hostel'
  | 'restaurant'
  | 'cafe'
  | 'bakery'
  | 'cab'
  | 'taxi'
  | 'bike_rental'
  | 'car_rental'
  | 'tour_guide'
  | 'tour_operator'
  | 'activity_provider'
  | 'shop'
  | 'travel_agent'
  | 'photographer'
  | (string & {});
export type VerificationStatus =
  'PENDING' | 'VERIFIED' | 'REJECTED' | 'REVOKED';
export type MediaModerationStatus =
  'PENDING' | 'APPROVED' | 'REJECTED' | 'HIDDEN';
export type BookingStatus =
  | 'REQUESTED'
  | 'PENDING'
  | 'ACCEPTED'
  | 'CONFIRMED'
  | 'DECLINED'
  | 'REJECTED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED';
export type ReservationStatus = 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
export type LeadStatus =
  'NEW' | 'CONTACTED' | 'INTERESTED' | 'CONVERTED' | 'CLOSED';

export interface BusinessLocation {
  latitude: number;
  longitude: number;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

export interface BusinessMedia {
  id: string;
  businessId: string;
  url: string;
  provider?: string;
  mediaType: 'image' | 'video' | 'logo' | 'cover';
  altText?: string;
  isCover?: boolean;
  sortOrder: number;
  moderationStatus: MediaModerationStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface BusinessOffer {
  id: string;
  businessId: string;
  title: string;
  description?: string;
  discountType: 'PERCENTAGE' | 'FIXED' | 'SPECIAL';
  discountValue?: number;
  currency?: string;
  status: 'active' | 'inactive' | 'expired';
  terms?: string;
  redemptionInstructions?: string;
  startAt?: string;
  endAt?: string;
  createdAt: string;
}

export type ServiceStatus = 'draft' | 'published' | 'paused' | 'archived';

export interface BusinessService {
  id: string;
  businessId: string;
  name: string;
  serviceName?: string;
  serviceType?: string;
  description?: string;
  priceMinor: number;
  basePriceMinor?: number;
  currency: string;
  capacity?: number;
  maxCapacity?: number;
  totalInventory?: number;
  unit?: string;
  priceUnit?: string;
  status?: ServiceStatus;
  isAvailable?: boolean;
  archivedAt?: string | null;
  videoUrl?: string;
  images?: Array<{ url: string; altText?: string }>;
  attributes?: {
    // Stays & Accommodations (Hotels, Resorts, Homestays, Hostels)
    roomType?: string;
    bedType?: string;
    maxGuests?: number;
    hasAc?: boolean;
    amenities?: string[];

    // Dining & Hospitality
    cuisine?: string;
    isVeg?: boolean;
    isVegan?: boolean;
    mealPeriod?: string;

    // Vehicles & Rentals
    vehicleType?: string;
    transmission?: string;
    fuelType?: string;
    seatingCapacity?: number;
    inclusions?: string[];

    // Tours & Activities
    duration?: string;
    groupType?: string;

    [key: string]: any;
  };
  createdAt?: string;
}

export interface BusinessReview {
  id: string;
  businessId: string;
  travelerHash: string;
  rating: number;
  title?: string;
  comment?: string;
  provenance:
    'VERIFIED_BOOKING' | 'VERIFIED_SERVICE' | 'VERIFIED_STAY' | 'DIRECT';
  serviceId?: string;
  serviceName?: string;
  serviceType?: string;
  createdAt: string;
  vendorReply?:
    string | { replyText: string; repliedAt?: string; vendorId?: string };
  vendorRepliedAt?: string;
}

export interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: Record<number, number>;
  cleanlinessRating?: number;
  serviceRating?: number;
  valueRating?: number;
}

export interface BusinessCounts {
  services: number;
  publishedServices?: number;
  draftServices?: number;
  photos: number;
  offers: number;
  activeOffers?: number;
  reviews: number;
  pendingRequests: number;
  reservations?: number;
  leads?: number;
}

export interface CompletenessChecklistItem {
  key: string;
  label: string;
  completed: boolean;
  weight: number;
  actionHint: string;
}

export interface BusinessCompleteness {
  score: number;
  completedChecklist: string[];
  suggestedActions: string[];
  missingFields: string[];
  summaryText: string;
  checklist?: CompletenessChecklistItem[];
}

export interface Business {
  id: string;
  vendorId: string;
  ownerMongoUserId?: string | null;
  isOwnedByCurrentUser?: boolean;
  businessName: string;
  category: BusinessCategory;
  subcategory?: string;
  description?: string;
  location?: BusinessLocation;
  address: string;
  city: string;
  state?: string;
  country: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  googleMapsUrl?: string;
  phone?: string;
  whatsapp?: string;
  whatsappNumber?: string;
  email?: string;
  website?: string;
  websiteUrl?: string;
  videoUrl?: string;
  status: 'active' | 'suspended' | 'closed' | 'draft' | 'inactive' | string;
  isOpen?: boolean;
  openingHours?: Record<string, any> | null;
  policies?: Record<string, any> | null;
  logoUrl?: string | null;
  coverImageUrl?: string | null;
  verificationStatus:
    | VerificationStatus
    | 'pending'
    | 'verified'
    | 'rejected'
    | 'revoked'
    | 'under_review'
    | string;
  rejectionReason?: string;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
  media?: BusinessMedia[];
  offers?: BusinessOffer[];
  services?: BusinessService[];
  reviews?: BusinessReview[];
  counts?: BusinessCounts;
  completeness?: BusinessCompleteness;
  completenessScore?: number;
  servicesCount?: number;
  photosCount?: number;
  offersCount?: number;
  pendingRequestsCount?: number;
  rating?: number;
  reviewCount?: number;
  isSponsored?: boolean;
  campaignId?: string;
  servingToken?: string;
  distanceKm?: number;
  priceMinor?: number;
  currency?: string;
}

export interface BookingPriceBreakdown {
  unitPriceMinor: number;
  unitLabel: string;
  unitsCount: number;
  durationCount: number;
  durationLabel: string;
  subtotalMinor: number;
  taxMinor: number;
  discountMinor: number;
  totalMinor: number;
  currency: string;
}

export interface BookingStatusHistoryEntry {
  status: string;
  actor: 'customer' | 'vendor' | 'system';
  actorId?: string;
  reason?: string;
  timestamp: string;
}

export interface BookingRequest {
  id: string;
  bookingReference: string;
  businessId: string;
  businessName?: string;
  businessCategory?: BusinessCategory;
  business?: {
    id: string;
    name?: string;
    businessName?: string;
    category?: string;
    city?: string;
  } | null;
  service?: {
    id: string;
    serviceName?: string;
    serviceType?: string;
    priceUnit?: string;
    basePriceMinor?: number;
  } | null;
  travelerHash: string;
  travelerName?: string;
  travelerPhone?: string;
  travelerEmail?: string;
  status: BookingStatus | Lowercase<BookingStatus>;
  priceSnapshotMinor: number;
  priceBreakdown?: BookingPriceBreakdown | null;
  statusHistory?: BookingStatusHistoryEntry[];
  currency: string;
  serviceId?: string;
  serviceName?: string;
  bookingType?: string;
  bookingDate: string;
  checkInDate?: string;
  checkOutDate?: string;
  startAt?: string;
  endAt?: string;
  expiresAt?: string | null;
  guestCount?: number;
  unitsCount?: number;
  notes?: string;
  travelerNote?: string;
  vendorNote?: string | null;
  cancellationTerms?: string;
  cancellationReason?: string | null;
  cancelledBy?: string | null;
  requestedDates?: {
    checkIn?: string;
    checkOut?: string;
    date?: string;
    time?: string;
    quantity?: number;
    partySize?: number;
    units?: string;
    notes?: string;
    tripId?: string;
  };
  reservation?: Reservation;
  rejectionReason?: string;
  reason?: string;
  confirmedAt?: string;
  declinedAt?: string;
  rejectedAt?: string;
  expiredAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Reservation {
  id: string;
  bookingRequestId: string;
  bookingReference?: string;
  businessId: string;
  businessName?: string;
  business?: {
    id: string;
    name: string;
    location?: {
      address?: string;
      city?: string;
      state?: string;
      country?: string;
      coordinates?: [number, number];
    };
    contactInfo?: {
      phone?: string;
      email?: string;
      website?: string;
    };
  };
  service?: {
    id: string;
    serviceName: string;
    serviceType?: string;
  };
  bookingType?: string;
  status: ReservationStatus;
  startAt?: string;
  endAt?: string;
  vendorConfirmedAt: string;
  completedAt?: string;
  rejectionReason?: string;
  reason?: string;
  priceSnapshotMinor: number;
  currency: string;
  serviceName?: string;
  bookingDate: string;
  createdAt: string;
}

export interface BusinessLead {
  id: string;
  businessId: string;
  travelerHash?: string;
  travelerPhone?: string;
  travelerEmail?: string;
  interactionType: 'call' | 'whatsapp' | 'directions' | 'enquiry';
  status: LeadStatus;
  notes?: string;
  createdAt: string;
}

export interface MasterCategory {
  slug: string;
  name: string;
  icon?: string;
  description?: string;
  order?: number;
}

export interface MasterItem {
  id: string;
  categorySlug: string;
  name: string;
  slug: string;
  icon?: string;
  type?: 'AMENITY' | 'FEATURE' | 'RULE';
}

export interface MasterDestination {
  city: string;
  state?: string;
  country: string;
  coverImage?: string;
  businessCount?: number;
}

export interface VendorProfile {
  id: string;
  email: string;
  name: string;
  phone?: string;
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: string;
}

export interface VendorDashboardAttentionItem {
  id: string;
  type:
    | 'pending_requests'
    | 'incomplete_profile'
    | 'unread_messages'
    | 'needs_updates';
  title: string;
  subtitle: string;
  businessId?: string;
}

export interface VendorDashboardData {
  todayNewRequests: number;
  pendingRequestsTotal: number;
  upcomingBookings: number;
  monthEarningsMinor: number;
  currency: string;
  averageRating: number | null;
  totalReviews: number;
  unreadMessages: number;
  businessesCount: number;
  verifiedCount: number;
  underReviewCount: number;
  needsAttention: VendorDashboardAttentionItem[];
  businesses: Business[];
}

export interface Campaign {
  id: string;
  businessId: string;
  businessName?: string;
  title: string;
  status: 'active' | 'paused' | 'completed' | 'pending_approval' | 'rejected';
  budgetMinor: number;
  spentMinor?: number;
  currency: string;
  startDate: string;
  endDate?: string;
  targetCategory?: string;
  targetCity?: string;
  createdAt: string;
}

export interface DemandInsight {
  city: string;
  category: string;
  searchCount: number;
  bookingRequestCount: number;
  conversionRate: number;
}

export interface AuditLog {
  id: string;
  adminId: string;
  adminEmail?: string;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, any>;
  createdAt: string;
}

export interface BusinessConversation {
  id: string;
  businessId: string;
  travelerUserId: string;
  travelerName?: string | null;
  bookingRequestId?: string | null;
  lastMessagePreview?: string | null;
  lastMessageAt: string;
  unreadByVendor: number;
  unreadByTraveler: number;
  status: 'open' | 'archived' | string;
  business?: {
    id: string;
    businessName: string;
    category?: string;
    city?: string;
    logoUrl?: string | null;
    coverImageUrl?: string | null;
  } | null;
}

export interface BusinessMessage {
  id: string;
  conversationId: string;
  senderType: 'customer' | 'vendor' | 'system' | string;
  senderId: string;
  body: string;
  readAt?: string | null;
  createdAt: string;
}

export interface VendorPayoutAccount {
  id: string;
  vendorAccountId: string;
  accountHolderName?: string | null;
  upiId?: string | null;
  bankName?: string | null;
  accountNumberLast4?: string | null;
  ifscCode?: string | null;
  payoutSchedule: 'daily' | 'weekly' | 'monthly' | string;
  isVerified: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface VendorPayoutSettlementItem {
  id: string;
  bookingReference: string;
  status: string;
  priceSnapshotMinor: number;
  currency: string;
  confirmedAt?: string | null;
  completedAt?: string | null;
  updatedAt?: string;
  business?: { id: string; businessName: string } | null;
  service?: { id: string; serviceName: string } | null;
}

export interface VendorPayoutsResponse {
  payoutAccount: VendorPayoutAccount | null;
  summary: {
    currency: string;
    completedEarningsMinor: number;
    completedCount: number;
    upcomingConfirmedMinor: number;
    upcomingCount: number;
    monthEarningsMinor: number;
  };
  recentSettlements: VendorPayoutSettlementItem[];
}

export interface ServiceAvailabilityOverride {
  id: string;
  businessId: string;
  serviceId?: string | null;
  startDate: string;
  endDate: string;
  isBlocked: boolean;
  priceOverrideMinor?: number | null;
  unitsAvailableOverride?: number | null;
  note?: string | null;
  service?: {
    id: string;
    serviceName: string;
    serviceType?: string;
    basePriceMinor?: number;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}
