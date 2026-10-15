// src/components/vendor/ServiceCard.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import AppIcon from '../common/AppIcon';
import { getServiceFallbackImage } from '../../constants/serviceCatalog';

export interface ServiceCardProps {
  service: any;
  isVendor?: boolean;
  reviews?: any[];
  businessRating?: number;
  onDelete?: () => void;
  onEdit?: () => void;
  onBook?: () => void;
  onWriteReview?: () => void;
}

export function ServiceCard({
  service,
  isVendor = false,
  reviews,
  businessRating,
  onDelete,
  onEdit,
  onBook,
  onWriteReview,
}: ServiceCardProps) {
  const theme = useTheme();
  const [imageFailed, setImageFailed] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);

  // Compute matching reviews: specific to this service, or overall business reviews if none specific
  const rawReviewsList: any[] =
    Array.isArray(reviews) && reviews.length > 0
      ? reviews
      : Array.isArray(service.reviews)
        ? service.reviews
        : [];

  const specificReviews = rawReviewsList.filter(
    (r: any) =>
      r.serviceId &&
      (r.serviceId === service.id || r.serviceId === service.serviceId),
  );

  const serviceReviews =
    specificReviews.length > 0 ? specificReviews : rawReviewsList;

  const reviewCount = serviceReviews.length;
  const avgRating =
    reviewCount > 0
      ? (
          serviceReviews.reduce(
            (sum: number, r: any) => sum + (Number(r.rating) || 0),
            0,
          ) / reviewCount
        ).toFixed(1)
      : businessRating
        ? Number(businessRating).toFixed(1)
        : null;

  const sName = service.serviceName || service.name || 'Standard Service';
  const price =
    (service.basePriceMinor != null
      ? service.basePriceMinor
      : service.priceMinor || 0) / 100;
  const originalPrice = Math.round(price * 1.25);
  const unit =
    service.priceUnit ||
    (service.serviceType === 'room' ? 'per night' : 'per person');
  const attrs = service.attributes || {};

  // Resolve Image: Service uploaded image -> attributes.imageUrl -> intelligent fallback
  const primaryImage =
    Array.isArray(service.images) && service.images.length > 0
      ? typeof service.images[0] === 'string'
        ? service.images[0]
        : service.images[0]?.url
      : attrs.imageUrl || attrs.image || service.imageUrl;

  const fallbackImage = getServiceFallbackImage(
    service.serviceType,
    attrs.roomType,
    attrs.cuisine,
  );

  const displayImageUri =
    !imageFailed && primaryImage ? primaryImage : fallbackImage;

  const isRoom =
    service.serviceType === 'room' ||
    service.serviceType === 'stay' ||
    service.serviceType === 'accommodation';
  const isDining =
    service.serviceType === 'table' ||
    service.serviceType === 'menu_item' ||
    service.serviceType === 'dining';
  const isRental =
    service.serviceType === 'rental_unit' || service.serviceType === 'rental';
  const isTour =
    service.serviceType === 'tour' || service.serviceType === 'activity';

  // Inclusions: from attributes or default Goibibo room inclusions
  const rawInclusions: string[] =
    Array.isArray(attrs.inclusions) && attrs.inclusions.length > 0
      ? attrs.inclusions
      : isRoom
        ? [
            'Free Cancellation (before 24h)',
            'Complimentary Breakfast',
            'Free High-Speed Wi-Fi',
            'Pay at Hotel / Instant Confirmation',
          ]
        : [];

  const rawAmenities: string[] = Array.isArray(attrs.amenities)
    ? attrs.amenities
    : [];

  const isCardDark = theme.isDark;
  const cardTitleColor = isCardDark ? '#F8FAFC' : '#0F172A';
  const cardSubtitleColor = isCardDark ? '#94A3B8' : '#475569';
  const cardSpecLabelColor = isCardDark ? '#94A3B8' : '#64748B';
  const cardSpecValueColor = isCardDark ? '#F1F5F9' : '#0F172A';
  const specBoxBg = isCardDark ? 'rgba(255,255,255,0.04)' : '#F8FAFC';
  const specBoxBorder = isCardDark ? 'rgba(255,255,255,0.08)' : '#E2E8F0';
  const amenityBg = isCardDark ? 'rgba(255,255,255,0.06)' : '#F1F5F9';
  const amenityBorder = isCardDark ? 'rgba(255,255,255,0.1)' : '#E2E8F0';
  const amenityTextColor = isCardDark ? '#E2E8F0' : '#334155';
  const mainPriceColor = isCardDark ? '#F8FAFC' : '#0F172A';
  const taxesColor = isCardDark ? '#94A3B8' : '#64748B';
  const inclusionNormalColor = isCardDark ? '#CBD5E1' : '#334155';

  return (
    <View
      style={[
        styles.cardContainer,
        {
          backgroundColor: theme.isDark ? '#141E28' : '#FFFFFF',
          borderColor: theme.isDark
            ? 'rgba(255,255,255,0.08)'
            : 'rgba(0,0,0,0.06)',
          shadowColor: '#000',
        },
      ]}
    >
      {/* ─────────────────────────────────────────────────────────────
       * 1. GOIBIBO-STYLE HERO IMAGE WITH OVERLAY BADGES
       * ───────────────────────────────────────────────────────────── */}
      <View style={styles.imageWrapper}>
        <Image
          source={{ uri: displayImageUri }}
          style={styles.heroImage}
          resizeMode="cover"
          onError={() => setImageFailed(true)}
        />
        <LinearGradient
          colors={['rgba(0,0,0,0.4)', 'transparent', 'rgba(0,0,0,0.7)']}
          style={StyleSheet.absoluteFill}
        />

        {/* Top-Left Category & Room Type Pill */}
        <View style={styles.topBadgeLeft}>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryPillText}>
              {isRoom
                ? `🛏️ ${attrs.roomType || 'HOTEL ROOM'}`
                : isDining
                  ? `🍽️ ${attrs.cuisine || 'DINING'}`
                  : isRental
                    ? `🚗 ${attrs.vehicleType || 'RENTAL'}`
                    : `🎒 ${service.serviceType?.toUpperCase() || 'SERVICE'}`}
            </Text>
          </View>
        </View>

        {/* Top-Right Free Cancellation / Guarantee */}
        <View style={styles.topBadgeRight}>
          <View style={styles.cancellationPill}>
            <Text style={styles.cancellationPillText}>
              {isRoom ? '✓ FREE CANCELLATION' : '⚡ INSTANT CONFIRM'}
            </Text>
          </View>
        </View>

        {/* Bottom Banner inside Image: Verified / Photos Tag */}
        <View style={styles.bottomImageBar}>
          <View
            style={[
              styles.photoCountPill,
              attrs.isCustomPhoto
                ? { backgroundColor: 'rgba(5, 150, 105, 0.9)' }
                : undefined,
            ]}
          >
            <AppIcon name="camera" size={12} color="#FFFFFF" />
            <Text style={styles.photoCountText}>
              {attrs.isCustomPhoto
                ? '📸 Original Real Photo'
                : 'Photo Verified'}
            </Text>
          </View>
          <View style={styles.ratingPill}>
            <Text style={styles.ratingPillText}>
              {avgRating ? `⭐ ${avgRating} (${reviewCount})` : '⭐ New'}
            </Text>
          </View>
        </View>
      </View>

      {/* ─────────────────────────────────────────────────────────────
       * 2. TITLE & SUBTITLE
       * ───────────────────────────────────────────────────────────── */}
      <View style={styles.bodyContent}>
        <View style={styles.titleRow}>
          <Typography
            variant="h3"
            weight="bold"
            style={{ color: cardTitleColor, flex: 1, fontSize: 18 }}
            numberOfLines={2}
          >
            {sName}
          </Typography>
        </View>

        {isRoom && (
          <Typography
            variant="caption"
            style={{ color: cardSubtitleColor, marginTop: 2, marginBottom: 8 }}
          >
            {attrs.roomType ? `${attrs.roomType} · ` : ''}
            {attrs.hasAc !== false ? 'Air Conditioned' : 'Non-AC'} · Attached
            Bathroom
            {attrs.viewType ? ` · ${attrs.viewType}` : ' · City/Garden View'}
          </Typography>
        )}

        {isDining && (
          <Typography
            variant="caption"
            style={{ color: cardSubtitleColor, marginTop: 2, marginBottom: 8 }}
          >
            {attrs.cuisine ? `${attrs.cuisine} Cuisine · ` : ''}
            {attrs.mealPeriod ? `${attrs.mealPeriod} · ` : ''}
            {attrs.isVeg
              ? 'Pure Veg'
              : attrs.isVeg === false
                ? 'Non-Veg'
                : 'Freshly Prepared'}
          </Typography>
        )}

        {/* ─────────────────────────────────────────────────────────────
         * 3. GOIBIBO SPECS STRIP (Bedding, Guests, Room Size, View)
         * ───────────────────────────────────────────────────────────── */}
        {isRoom && (
          <View
            style={[
              styles.specStrip,
              {
                backgroundColor: specBoxBg,
                borderColor: specBoxBorder,
              },
            ]}
          >
            <View style={styles.specItem}>
              <Text style={styles.specIcon}>🛏️</Text>
              <View>
                <Text style={[styles.specLabel, { color: cardSpecLabelColor }]}>
                  Bed
                </Text>
                <Text style={[styles.specValue, { color: cardSpecValueColor }]}>
                  {attrs.bedType || 'King Bed'}
                </Text>
              </View>
            </View>

            <View style={styles.specDivider} />

            <View style={styles.specItem}>
              <Text style={styles.specIcon}>👥</Text>
              <View>
                <Text style={[styles.specLabel, { color: cardSpecLabelColor }]}>
                  Occupancy
                </Text>
                <Text style={[styles.specValue, { color: cardSpecValueColor }]}>
                  {attrs.maxGuests ? `${attrs.maxGuests} Guests` : '2 Adults'}
                </Text>
              </View>
            </View>

            <View style={styles.specDivider} />

            <View style={styles.specItem}>
              <Text style={styles.specIcon}>📐</Text>
              <View>
                <Text style={[styles.specLabel, { color: cardSpecLabelColor }]}>
                  Size
                </Text>
                <Text style={[styles.specValue, { color: cardSpecValueColor }]}>
                  {attrs.floorArea ||
                    (attrs.roomType?.includes('Suite')
                      ? '350 sq.ft'
                      : '240 sq.ft')}
                </Text>
              </View>
            </View>

            <View style={styles.specDivider} />

            <View style={styles.specItem}>
              <Text style={styles.specIcon}>🌆</Text>
              <View>
                <Text style={[styles.specLabel, { color: cardSpecLabelColor }]}>
                  View
                </Text>
                <Text style={[styles.specValue, { color: cardSpecValueColor }]}>
                  {attrs.viewType || 'Balcony'}
                </Text>
              </View>
            </View>
          </View>
        )}

        {isDining && (
          <View
            style={[
              styles.specStrip,
              {
                backgroundColor: specBoxBg,
                borderColor: specBoxBorder,
              },
            ]}
          >
            <View style={styles.specItem}>
              <Text style={styles.specIcon}>{attrs.isVeg ? '🟢' : '🔴'}</Text>
              <View>
                <Text style={[styles.specLabel, { color: cardSpecLabelColor }]}>
                  Type
                </Text>
                <Text style={[styles.specValue, { color: cardSpecValueColor }]}>
                  {attrs.isVeg
                    ? 'Pure Veg'
                    : attrs.isVeg === false
                      ? 'Non-Veg'
                      : 'Standard'}
                </Text>
              </View>
            </View>
            <View style={styles.specDivider} />
            <View style={styles.specItem}>
              <Text style={styles.specIcon}>👥</Text>
              <View>
                <Text style={[styles.specLabel, { color: cardSpecLabelColor }]}>
                  Serving
                </Text>
                <Text style={[styles.specValue, { color: cardSpecValueColor }]}>
                  {attrs.servingSize || 'Serves 1-2'}
                </Text>
              </View>
            </View>
            <View style={styles.specDivider} />
            <View style={styles.specItem}>
              <Text style={styles.specIcon}>🍽️</Text>
              <View>
                <Text style={[styles.specLabel, { color: cardSpecLabelColor }]}>
                  Meal
                </Text>
                <Text style={[styles.specValue, { color: cardSpecValueColor }]}>
                  {attrs.mealPeriod || 'All Day'}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* ─────────────────────────────────────────────────────────────
         * 4. GOIBIBO SIGNATURE GREEN INCLUSIONS LIST
         * ───────────────────────────────────────────────────────────── */}
        {rawInclusions.length > 0 && (
          <View style={styles.inclusionsBox}>
            {rawInclusions.map((inc, idx) => {
              const isHighlight =
                inc.toLowerCase().includes('breakfast') ||
                inc.toLowerCase().includes('free cancellation');
              return (
                <View key={idx} style={styles.inclusionLine}>
                  <AppIcon name="check" size={14} color="#059669" />
                  <Text
                    style={[
                      styles.inclusionText,
                      {
                        color: isHighlight ? '#059669' : inclusionNormalColor,
                        fontWeight: isHighlight ? '700' : '500',
                      },
                    ]}
                  >
                    {inc}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Description if present */}
        {service.description ? (
          <Typography
            variant="caption"
            style={{
              color: cardSubtitleColor,
              marginTop: 8,
              lineHeight: 18,
            }}
          >
            {service.description}
          </Typography>
        ) : null}

        {/* Room Amenities Chips */}
        {rawAmenities.length > 0 && (
          <View style={styles.amenitiesWrap}>
            {rawAmenities.slice(0, 5).map((am, idx) => (
              <View
                key={idx}
                style={[
                  styles.amenityChip,
                  {
                    backgroundColor: amenityBg,
                    borderColor: amenityBorder,
                  },
                ]}
              >
                <Text
                  style={[styles.amenityChipText, { color: amenityTextColor }]}
                >
                  {am}
                </Text>
              </View>
            ))}
            {rawAmenities.length > 5 && (
              <Text
                style={[styles.amenityPlusText, { color: cardSubtitleColor }]}
              >
                +{rawAmenities.length - 5} more
              </Text>
            )}
          </View>
        )}
        {/* ─────────────────────────────────────────────────────────────
         * GUEST REVIEWS & RATINGS SECTION
         * ───────────────────────────────────────────────────────────── */}
        <View
          style={[
            styles.reviewCardSection,
            {
              backgroundColor: specBoxBg,
              borderColor: specBoxBorder,
            },
          ]}
        >
          <View style={styles.reviewCardHeader}>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
            >
              <AppIcon name="star" size={15} color="#F59E0B" />
              <Typography
                variant="caption"
                weight="bold"
                style={{ color: cardTitleColor, fontSize: 13 }}
              >
                {avgRating ? `${avgRating} / 5.0 Rating` : 'Customer Reviews'}
              </Typography>
              <Typography
                variant="caption"
                style={{ color: cardSpecLabelColor, fontSize: 11 }}
              >
                ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
              </Typography>
            </View>

            {!isVendor && onWriteReview && (
              <TouchableOpacity
                onPress={onWriteReview}
                style={{ paddingVertical: 2 }}
              >
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: theme.colors.primary, fontSize: 11 }}
                >
                  + Review
                </Typography>
              </TouchableOpacity>
            )}
          </View>

          {serviceReviews.length > 0 ? (
            <View style={{ marginTop: 8, gap: 8 }}>
              {(showAllReviews
                ? serviceReviews
                : serviceReviews.slice(0, 1)
              ).map((rev: any) => (
                <View
                  key={rev.id || Math.random().toString()}
                  style={[
                    styles.reviewCardItem,
                    {
                      backgroundColor: isCardDark
                        ? 'rgba(255,255,255,0.03)'
                        : '#FFFFFF',
                      borderColor: specBoxBorder,
                    },
                  ]}
                >
                  <View style={styles.reviewItemRow}>
                    <View
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                    >
                      <AppIcon name="star" size={13} color="#F59E0B" />
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={{
                          color: cardTitleColor,
                          marginLeft: 4,
                          fontSize: 12,
                        }}
                      >
                        {rev.rating} / 5
                      </Typography>
                    </View>
                    <Badge
                      label={
                        rev.provenance === 'VERIFIED_BOOKING' ||
                        rev.provenance === 'verified_booking'
                          ? '✓ Verified Stay'
                          : 'Direct Review'
                      }
                      variant={
                        rev.provenance === 'VERIFIED_BOOKING' ||
                        rev.provenance === 'verified_booking'
                          ? 'verified'
                          : 'neutral'
                      }
                    />
                  </View>

                  {rev.comment ? (
                    <Typography
                      variant="caption"
                      style={{
                        color: cardSubtitleColor,
                        marginTop: 4,
                        fontSize: 12,
                        lineHeight: 17,
                        fontStyle: 'italic',
                      }}
                    >
                      "{rev.comment}"
                    </Typography>
                  ) : null}

                  {rev.vendorReply && (
                    <View
                      style={[
                        styles.reviewVendorReply,
                        {
                          backgroundColor: isCardDark
                            ? 'rgba(255,255,255,0.06)'
                            : 'rgba(0,0,0,0.04)',
                        },
                      ]}
                    >
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={{ color: cardTitleColor, fontSize: 10 }}
                      >
                        Vendor Response:
                      </Typography>
                      <Typography
                        variant="caption"
                        style={{
                          color: cardSubtitleColor,
                          fontSize: 11,
                          marginTop: 1,
                        }}
                      >
                        {typeof rev.vendorReply === 'string'
                          ? rev.vendorReply
                          : rev.vendorReply.replyText || rev.vendorReply.reply}
                      </Typography>
                    </View>
                  )}
                </View>
              ))}

              {serviceReviews.length > 1 && (
                <TouchableOpacity
                  onPress={() => setShowAllReviews(!showAllReviews)}
                  style={{ alignSelf: 'center', paddingTop: 2 }}
                >
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{ color: theme.colors.primary, fontSize: 11 }}
                  >
                    {showAllReviews
                      ? 'Show Less'
                      : `View all ${serviceReviews.length} reviews`}
                  </Typography>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <Typography
              variant="caption"
              style={{
                color: cardSpecLabelColor,
                marginTop: 4,
                fontSize: 11,
                fontStyle: 'italic',
              }}
            >
              No reviews given for this service yet. Be the first to share your
              experience!
            </Typography>
          )}
        </View>

        <View style={styles.separator} />

        {/* ─────────────────────────────────────────────────────────────
         * 5. GOIBIBO PRICING ROW (Discount, Struck Price, Final Price)
         * ───────────────────────────────────────────────────────────── */}
        <View style={styles.pricingRow}>
          <View style={styles.priceContainer}>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
            >
              <Text style={styles.strikePrice}>
                ₹{originalPrice.toLocaleString('en-IN')}
              </Text>
              <View style={styles.discountBadge}>
                <Text style={styles.discountBadgeText}>20% OFF</Text>
              </View>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'baseline',
                marginTop: 2,
              }}
            >
              <Text style={[styles.currencySymbol, { color: mainPriceColor }]}>
                ₹
              </Text>
              <Text style={[styles.mainPrice, { color: mainPriceColor }]}>
                {price.toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.priceUnit, { color: cardSubtitleColor }]}>
                {' '}
                / {unit}
              </Text>
            </View>
            <Text style={[styles.taxNote, { color: taxesColor }]}>
              + ₹{Math.round(price * 0.12).toLocaleString('en-IN')} taxes & fees
            </Text>
          </View>

          {/* Action Button */}
          <View style={styles.actionsWrap}>
            {isVendor ? (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {onDelete && (
                  <TouchableOpacity
                    onPress={onDelete}
                    style={[
                      styles.actionIconButton,
                      {
                        borderColor: '#EF4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.08)',
                      },
                    ]}
                  >
                    <AppIcon name="trash-2" size={16} color="#EF4444" />
                  </TouchableOpacity>
                )}
                {onEdit && (
                  <TouchableOpacity
                    onPress={onEdit}
                    style={[
                      styles.actionIconButton,
                      {
                        borderColor: theme.colors.primary,
                        backgroundColor: `${theme.colors.primary}12`,
                      },
                    ]}
                  >
                    <AppIcon
                      name="edit-3"
                      size={16}
                      color={theme.colors.primary}
                    />
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              onBook && (
                <Button
                  title={
                    isRoom
                      ? 'Reserve Room'
                      : isDining
                        ? 'Book Table'
                        : isRental
                          ? 'Rent Vehicle'
                          : 'Book Now'
                  }
                  variant="primary"
                  size="sm"
                  onPress={onBook}
                  style={{ minWidth: 120 }}
                />
              )
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  imageWrapper: {
    width: '100%',
    height: 160,
    position: 'relative',
    backgroundColor: '#1E293B',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  topBadgeLeft: {
    position: 'absolute',
    top: 12,
    left: 12,
    zIndex: 2,
  },
  categoryPill: {
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  categoryPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  topBadgeRight: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 2,
  },
  cancellationPill: {
    backgroundColor: '#059669',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  cancellationPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  bottomImageBar: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  photoCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  photoCountText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  ratingPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingPillText: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: '700',
  },
  bodyContent: {
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  specStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    marginVertical: 10,
  },
  specItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  specIcon: {
    fontSize: 14,
  },
  specLabel: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  specValue: {
    fontSize: 11,
    fontWeight: '700',
  },
  specDivider: {
    width: 1,
    height: 22,
    backgroundColor: 'rgba(150, 150, 150, 0.2)',
  },
  inclusionsBox: {
    marginTop: 6,
    marginBottom: 8,
    gap: 4,
  },
  inclusionLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  inclusionText: {
    fontSize: 12,
  },
  amenitiesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
    marginTop: 8,
  },
  amenityChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  amenityChipText: {
    fontSize: 11,
    fontWeight: '500',
  },
  amenityPlusText: {
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(150, 150, 150, 0.15)',
    marginVertical: 12,
  },
  pricingRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  priceContainer: {
    flex: 1,
  },
  strikePrice: {
    fontSize: 12,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  discountBadgeText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '800',
  },
  currencySymbol: {
    fontSize: 16,
    fontWeight: '800',
  },
  mainPrice: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  priceUnit: {
    fontSize: 12,
    fontWeight: '500',
  },
  taxNote: {
    fontSize: 10,
    marginTop: 2,
  },
  actionsWrap: {
    marginLeft: 12,
    alignItems: 'flex-end',
  },
  actionIconButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewCardSection: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
  },
  reviewCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewCardItem: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
  },
  reviewItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewVendorReply: {
    marginTop: 6,
    padding: 6,
    borderRadius: 6,
  },
});
