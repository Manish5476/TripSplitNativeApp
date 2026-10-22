import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Platform,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import AppIcon from '../../../../../components/common/AppIcon';
import { Badge } from '../../../../../components/ui/Badge';
import { EmptyState } from '../../../../../components/ui/EmptyState';
import { BusinessReview } from '../../../../../types/local.types';
import { haptics } from '../../../../../utils/haptics';

interface ReviewsTabProps {
  reviews: BusinessReview[];
  onReply: (review: BusinessReview) => void;
}

export function ReviewsTab({ reviews, onReply }: ReviewsTabProps) {
  const theme = useTheme();

  const safeReviews: BusinessReview[] = Array.isArray(reviews)
    ? reviews
    : Array.isArray((reviews as any)?.reviews)
      ? (reviews as any).reviews
      : Array.isArray((reviews as any)?.data)
        ? (reviews as any).data
        : [];

  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Guest Reviews & Feedback ({safeReviews.length})
          </Text>
          <Text
            style={[styles.subtitle, { color: theme.colors.textSecondary }]}
          >
            Authenticated traveler feedback and verified reviews
          </Text>
        </View>
      </View>

      {/* Reviews List */}
      {safeReviews.length === 0 ? (
        <EmptyState
          icon="message-square"
          title="No guest reviews yet"
          description="Reviews will automatically appear here once travelers complete verified stays."
        />
      ) : (
        safeReviews.map((rev, idx) => {
          if (!rev) return null;
          return (
            <View
              key={rev.id || idx}
              style={[
                styles.reviewCard,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={styles.ratingRow}>
                  <AppIcon name="star" size={14} color={theme.colors.warning} />
                  <Text
                    style={[
                      styles.ratingText,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    {rev.rating} / 5
                  </Text>
                </View>

                <Badge
                  label={
                    rev.provenance === 'VERIFIED_BOOKING'
                      ? '✓ Verified Stay'
                      : 'Direct Review'
                  }
                  variant={
                    rev.provenance === 'VERIFIED_BOOKING'
                      ? 'verified'
                      : 'neutral'
                  }
                />
              </View>

              {rev.comment ? (
                <Text
                  style={[
                    styles.commentText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  &ldquo;{rev.comment}&rdquo;
                </Text>
              ) : null}

              {/* Vendor Reply */}
              {(() => {
                const replyText =
                  typeof rev.vendorReply === 'string'
                    ? rev.vendorReply
                    : (rev.vendorReply as any)?.replyText || '';
                if (!replyText) {
                  return (
                    <TouchableOpacity
                      onPress={() => {
                        haptics.light();
                        onReply(rev);
                      }}
                      style={[
                        styles.replyBtn,
                        {
                          backgroundColor: theme.colors.primaryBg,
                          borderColor: theme.colors.borderLight,
                        },
                      ]}
                    >
                      <AppIcon
                        name="corner-down-right"
                        size={12}
                        color={theme.colors.primary}
                      />
                      <Text
                        style={[
                          styles.replyBtnText,
                          { color: theme.colors.primary },
                        ]}
                      >
                        Post Official Reply
                      </Text>
                    </TouchableOpacity>
                  );
                }

                return (
                  <View
                    style={[
                      styles.replyBox,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors.borderLight,
                      },
                    ]}
                  >
                    <View style={styles.replyHeader}>
                      <AppIcon
                        name="corner-down-right"
                        size={12}
                        color={theme.colors.primary}
                      />
                      <Text
                        style={[
                          styles.replyTitle,
                          { color: theme.colors.textPrimary },
                        ]}
                      >
                        Your Official Response:
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.replyText,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      {replyText}
                    </Text>
                  </View>
                );
              })()}
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  headerRow: {
    marginBottom: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  reviewCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '700',
  },
  commentText: {
    fontSize: 13,
    marginTop: 8,
    lineHeight: 19,
    fontStyle: 'italic',
  },
  replyBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  replyTitle: {
    fontSize: 11,
    fontWeight: '700',
  },
  replyText: {
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  replyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  replyBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
