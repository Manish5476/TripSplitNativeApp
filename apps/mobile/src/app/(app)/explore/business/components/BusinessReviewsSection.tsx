import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Text,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { Typography } from '../../../../../components/ui/Typography';
import { Badge } from '../../../../../components/ui/Badge';
import { GlassCard } from '../../../../../components/ui/GlassCard';
import AppIcon from '../../../../../components/common/AppIcon';
import {
  BusinessReview,
  BusinessService,
} from '../../../../../types/local.types';
import { haptics } from '../../../../../utils/haptics';

interface BusinessReviewsSectionProps {
  reviews: BusinessReview[];
  services?: BusinessService[];
  isOwnListing?: boolean;
  onWriteReview: (serviceId?: string) => void;
}

export function BusinessReviewsSection({
  reviews,
  services,
  isOwnListing = false,
  onWriteReview,
}: BusinessReviewsSectionProps) {
  const theme = useTheme();
  const [selectedServiceFilter, setSelectedServiceFilter] =
    useState<string>('all');

  // Build list of unique service categories that have reviews or are offered
  const serviceFilterTabs = useMemo(() => {
    const tabs: Array<{ key: string; label: string; count: number }> = [
      { key: 'all', label: 'All Reviews', count: reviews.length },
    ];

    if (services && services.length > 0) {
      services.forEach(svc => {
        const sName = svc.serviceName || (svc as any).name || 'Room';
        const count = reviews.filter(
          r =>
            r.serviceId === svc.id ||
            (r.serviceName &&
              r.serviceName.toLowerCase() === sName.toLowerCase()),
        ).length;
        if (count > 0 || services.length <= 4) {
          tabs.push({
            key: svc.id,
            label: `🛏️ ${sName}`,
            count,
          });
        }
      });
    }

    const generalCount = reviews.filter(
      r => !r.serviceId && !r.serviceName,
    ).length;
    if (generalCount > 0 && tabs.length > 1) {
      tabs.push({
        key: 'general',
        label: 'General Business',
        count: generalCount,
      });
    }

    return tabs;
  }, [reviews, services]);

  // Filter reviews based on selected tab
  const filteredReviews = useMemo(() => {
    if (selectedServiceFilter === 'all') return reviews;
    if (selectedServiceFilter === 'general') {
      return reviews.filter(r => !r.serviceId && !r.serviceName);
    }
    const matchedService = services?.find(s => s.id === selectedServiceFilter);
    const matchedName =
      matchedService?.serviceName || (matchedService as any)?.name || '';
    return reviews.filter(
      r =>
        r.serviceId === selectedServiceFilter ||
        (matchedName &&
          r.serviceName &&
          r.serviceName.toLowerCase() === matchedName.toLowerCase()),
    );
  }, [reviews, services, selectedServiceFilter]);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Typography
            variant="body"
            weight="bold"
            style={{
              color: theme.colors.textPrimary,
              fontSize: 18,
              letterSpacing: -0.2,
            }}
          >
            Traveler Impressions ({reviews.length})
          </Typography>
          <Typography
            variant="caption"
            style={{
              color: theme.colors.textSecondary,
              marginTop: 2,
            }}
          >
            Direct authenticated reviews for services & stays
          </Typography>
        </View>

        {!isOwnListing ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              haptics.selection();
              onWriteReview();
            }}
            style={[
              styles.writeBtn,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.borderLight,
              },
            ]}
          >
            <AppIcon name="edit" size={13} color={theme.colors.primary} />
            <Typography
              variant="caption"
              weight="bold"
              style={{ color: theme.colors.primary, fontSize: 12 }}
            >
              Write Review
            </Typography>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Service-Based Filter Chips */}
      {serviceFilterTabs.length > 2 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {serviceFilterTabs.map(tab => {
            const isSelected = selectedServiceFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                activeOpacity={0.8}
                onPress={() => {
                  haptics.light();
                  setSelectedServiceFilter(tab.key);
                }}
                style={[
                  styles.filterTabPill,
                  {
                    backgroundColor: isSelected
                      ? theme.colors.primary
                      : theme.colors.surface,
                    borderColor: isSelected
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterTabPillText,
                    {
                      color: isSelected
                        ? theme.colors.textInverse
                        : theme.colors.textSecondary,
                      fontWeight: isSelected ? '700' : '500',
                    },
                  ]}
                >
                  {tab.label} {tab.count > 0 ? `(${tab.count})` : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {filteredReviews.length === 0 ? (
        <GlassCard
          variant="subtle"
          padding="md"
          style={[
            styles.emptyCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.borderLight,
            },
          ]}
        >
          <AppIcon
            name="message-square"
            size={24}
            color={theme.colors.textTertiary}
          />
          <Typography
            variant="caption"
            style={{
              color: theme.colors.textTertiary,
              fontStyle: 'italic',
              marginTop: 6,
              textAlign: 'center',
            }}
          >
            No reviews published yet for this selection. Be the first verified
            traveler to share your experience!
          </Typography>
        </GlassCard>
      ) : (
        filteredReviews.map(rev => {
          // Resolve linked service name
          const matchedService = services?.find(s => s.id === rev.serviceId);
          const serviceLabel =
            rev.serviceName ||
            matchedService?.serviceName ||
            (matchedService as any)?.name ||
            null;

          return (
            <GlassCard
              key={rev.id}
              variant="subtle"
              padding="md"
              style={[
                styles.reviewCard,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <View style={styles.reviewCardHeader}>
                {/* Rating & Service Identification */}
                <View style={styles.ratingCol}>
                  <View style={styles.ratingRow}>
                    <AppIcon name="star" size={14} color="#F59E0B" />
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{
                        color: theme.colors.textPrimary,
                        marginLeft: 4,
                        fontSize: 13,
                      }}
                    >
                      {rev.rating} / 5
                    </Typography>
                  </View>

                  {/* Room / Service Tag */}
                  {serviceLabel ? (
                    <View
                      style={[
                        styles.serviceBadgeChip,
                        {
                          backgroundColor: `${theme.colors.primary}12`,
                          borderColor: `${theme.colors.primary}30`,
                        },
                      ]}
                    >
                      <AppIcon
                        name="check-circle"
                        size={10}
                        color={theme.colors.primary}
                      />
                      <Text
                        style={[
                          styles.serviceBadgeText,
                          { color: theme.colors.primary },
                        ]}
                        numberOfLines={1}
                      >
                        {serviceLabel}
                      </Text>
                    </View>
                  ) : (
                    <View
                      style={[
                        styles.serviceBadgeChip,
                        {
                          backgroundColor: `${theme.colors.textTertiary}10`,
                          borderColor: theme.colors.borderLight,
                        },
                      ]}
                    >
                      <AppIcon
                        name="home"
                        size={10}
                        color={theme.colors.textTertiary}
                      />
                      <Text
                        style={[
                          styles.serviceBadgeText,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        General Stay
                      </Text>
                    </View>
                  )}
                </View>

                {/* Provenance Badge */}
                <Badge
                  label={
                    rev.provenance === 'VERIFIED_BOOKING'
                      ? '✓ Verified Stay'
                      : rev.provenance === 'VERIFIED_SERVICE'
                        ? '✓ Verified Room'
                        : 'Direct Review'
                  }
                  variant={
                    rev.provenance === 'VERIFIED_BOOKING' ||
                    rev.provenance === 'VERIFIED_SERVICE'
                      ? 'verified'
                      : 'neutral'
                  }
                />
              </View>

              {rev.comment && (
                <Typography
                  variant="body"
                  style={{
                    color: theme.colors.textSecondary,
                    marginTop: 10,
                    fontSize: 13,
                    lineHeight: 20,
                  }}
                >
                  {rev.comment}
                </Typography>
              )}

              {/* Vendor Host Response */}
              {(() => {
                const replyText =
                  typeof rev.vendorReply === 'string'
                    ? rev.vendorReply
                    : (rev.vendorReply as any)?.replyText || '';
                if (!replyText) return null;
                return (
                  <View
                    style={[
                      styles.vendorReplyBox,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors.borderLight,
                      },
                    ]}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <AppIcon
                        name="corner-down-right"
                        size={12}
                        color={theme.colors.warning}
                      />
                      <Typography
                        variant="caption"
                        weight="bold"
                        style={{
                          color: theme.colors.textPrimary,
                          fontSize: 12,
                        }}
                      >
                        Host Concierge Response
                      </Typography>
                    </View>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginTop: 4,
                        lineHeight: 18,
                      }}
                    >
                      {replyText}
                    </Typography>
                  </View>
                );
              })()}
            </GlassCard>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  writeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  filterScroll: {
    paddingBottom: 10,
    gap: 8,
  },
  filterTabPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  filterTabPillText: {
    fontSize: 12,
  },
  emptyCard: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewCard: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  reviewCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  ratingCol: {
    gap: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceBadgeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  serviceBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  vendorReplyBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
});
