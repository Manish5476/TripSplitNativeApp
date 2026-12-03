import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers/ThemeProvider';
import { useAuthStore } from '../../../stores/auth.store';
import { getRegionMeta, useRegionStore } from '../../../stores/region.store';
import { useVendorDashboard, useVendorSession } from '../../../hooks/useLocal';
import { BusinessShellHeader } from '../../../components/navigation/BusinessShellHeader';
import {
  Card,
  ChecklistRow,
  EmptyState,
  RetryErrorState,
  SectionHeader,
  Skeleton,
  StatCard,
  StatusChip,
} from '../../../components/ui';
import {
  getBusinessCompleteness,
  getBusinessCounts,
  getBusinessStatusDisplay,
} from '../../../utils/businessSelectors';
import type { Business } from '../../../types/local.types';

export default function BusinessHomeTabScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAuthStore(s => s.user);
  const firstName = user?.displayName?.split(' ')[0] || 'Partner';
  const regionMeta = getRegionMeta(useRegionStore(s => s.regionCode));

  const {
    data: sessionData,
    isLoading: isSessionLoading,
    refetch: refetchSession,
  } = useVendorSession();
  const hasVendor = !!(sessionData?.hasVendorAccount && sessionData?.vendor);

  const {
    data: dashboard,
    isLoading: isDashLoading,
    isRefetching,
    error: dashError,
    refetch: refetchDashboard,
  } = useVendorDashboard(hasVendor);

  const businesses: Business[] = useMemo(
    () => (Array.isArray(dashboard?.businesses) ? dashboard.businesses : []),
    [dashboard],
  );

  const handleRefresh = () => {
    refetchSession();
    if (hasVendor) {
      refetchDashboard();
    }
  };

  const monthEarningsMajor = Math.round(
    (dashboard?.monthEarningsMinor ?? 0) / 100,
  );
  const ratingText =
    dashboard?.averageRating != null
      ? `${dashboard.averageRating.toFixed(1)} ★`
      : 'New';
  const attentionItems = dashboard?.needsAttention ?? [];
  const isLoading = isSessionLoading || (hasVendor && isDashLoading);

  const handleAttentionPress = (item: {
    type: string;
    businessId?: string;
  }) => {
    if (item.type === 'pending_requests') {
      router.navigate('/(app)/(business-tabs)/bookings' as any);
      return;
    }
    if (item.type === 'unread_messages') {
      router.navigate('/(app)/(business-tabs)/inbox' as any);
      return;
    }
    if (item.businessId) {
      router.push(`/(app)/vendor/business/${item.businessId}` as any);
      return;
    }
    router.navigate('/(app)/(business-tabs)/businesses' as any);
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <BusinessShellHeader
        title={`Welcome, ${firstName}`}
        subtitle="Business Home"
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 90 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            tintColor={theme.colors.businessAccent}
            colors={[theme.colors.businessAccent]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {isLoading && !dashboard ? (
          <View style={styles.skeletonCol}>
            <View style={styles.kpiRow}>
              <Skeleton width="48%" height={116} borderRadius={18} />
              <Skeleton width="48%" height={116} borderRadius={18} />
            </View>
            <View style={styles.kpiRow}>
              <Skeleton width="48%" height={116} borderRadius={18} />
              <Skeleton width="48%" height={116} borderRadius={18} />
            </View>
            <Skeleton height={160} borderRadius={18} />
          </View>
        ) : dashError && !dashboard ? (
          <RetryErrorState
            title="Could not load business dashboard"
            message={
              (dashError as any)?.message ||
              'Please check your connection and try again.'
            }
            onRetry={handleRefresh}
            isRetrying={isRefetching}
          />
        ) : businesses.length === 0 ? (
          <EmptyState
            icon="business"
            title="Add your first business"
            description="Create a business profile for your hotel, cafe, rental, or tour so travelers can discover and book with you."
            actionLabel="Add Business"
            onAction={() => router.push('/(app)/vendor/business/create' as any)}
          />
        ) : (
          <>
            <SectionHeader
              title="Today & This Month"
              subtitle={`${businesses.length} business${businesses.length === 1 ? '' : 'es'} · ${dashboard?.verifiedCount ?? 0} verified`}
              actionLabel="All Businesses"
              onActionPress={() =>
                router.navigate('/(app)/(business-tabs)/businesses' as any)
              }
            />

            <View style={styles.kpiRow}>
              <StatCard
                title="Today Requests"
                amount={dashboard?.todayNewRequests ?? 0}
                currency=""
                subtitle={`${dashboard?.pendingRequestsTotal ?? 0} pending total`}
                icon="bell"
                variant={
                  (dashboard?.pendingRequestsTotal ?? 0) > 0
                    ? 'warning'
                    : 'default'
                }
                onPress={() =>
                  router.navigate('/(app)/(business-tabs)/bookings' as any)
                }
              />
              <StatCard
                title="Upcoming"
                amount={dashboard?.upcomingBookings ?? 0}
                currency=""
                subtitle="Confirmed bookings"
                icon="calendar"
                variant="success"
                onPress={() =>
                  router.navigate('/(app)/(business-tabs)/bookings' as any)
                }
              />
            </View>

            <View style={styles.kpiRow}>
              <StatCard
                title="Month Earnings"
                amount={monthEarningsMajor}
                currency={regionMeta.currency}
                subtitle="Confirmed & completed"
                icon="wallet"
                onPress={() => router.navigate('/(app)/vendor/payouts' as any)}
              />
              <StatCard
                title="Avg Rating"
                amount={ratingText}
                currency=""
                subtitle={`${dashboard?.totalReviews ?? 0} review${dashboard?.totalReviews === 1 ? '' : 's'}`}
                icon="star"
                onPress={() =>
                  router.navigate('/(app)/(business-tabs)/businesses' as any)
                }
              />
            </View>

            <View style={styles.sectionBlock}>
              <SectionHeader
                title="Needs Attention"
                subtitle="Next actions across your businesses"
              />
              <Card variant="outlined" padding={16}>
                {attentionItems.length > 0 ? (
                  attentionItems
                    .slice(0, 5)
                    .map((item, idx, arr) => (
                      <ChecklistRow
                        key={item.id}
                        label={item.title}
                        subtitle={item.subtitle}
                        actionLabel={
                          item.type === 'pending_requests'
                            ? 'Review'
                            : item.type === 'unread_messages'
                              ? 'Reply'
                              : 'Fix'
                        }
                        onPress={() => handleAttentionPress(item)}
                        showDivider={idx < arr.length - 1}
                      />
                    ))
                ) : (
                  <ChecklistRow
                    completed
                    label="Everything is up to date"
                    subtitle="All business profiles are 100% complete and zero requests await action."
                  />
                )}
              </Card>
            </View>

            <View style={styles.sectionBlock}>
              <SectionHeader
                title="My Businesses"
                actionLabel="+ Add Business"
                onActionPress={() =>
                  router.push('/(app)/vendor/business/create' as any)
                }
              />
              <Card variant="outlined" padding={16}>
                {businesses.slice(0, 4).map((b, idx, arr) => {
                  const status = getBusinessStatusDisplay(b);
                  const counts = getBusinessCounts(b);
                  const comp = getBusinessCompleteness(b);
                  return (
                    <ChecklistRow
                      key={b.id}
                      completed={comp.score >= 100}
                      label={b.businessName}
                      subtitle={`${counts.services} service${counts.services === 1 ? '' : 's'} · ${counts.photos} photo${counts.photos === 1 ? '' : 's'} · ${comp.score}% complete · ${status.label}`}
                      actionLabel="Open"
                      onPress={() =>
                        router.push(`/(app)/vendor/business/${b.id}` as any)
                      }
                      showDivider={idx < arr.length - 1}
                    />
                  );
                })}
              </Card>
            </View>

            <View style={styles.footerRow}>
              <StatusChip
                variant="verified"
                label={`${dashboard?.verifiedCount ?? 0} Verified`}
              />
              <StatusChip
                variant="under_review"
                label={`${dashboard?.underReviewCount ?? 0} Under Review`}
              />
            </View>

            <View style={styles.sectionBlock}>
              <Card variant="outlined" padding={14}>
                <ChecklistRow
                  label="Payouts, Escrow & GST Wallet"
                  subtitle="Configure Razorpay Route / Stripe Connect & withdraw available funds"
                  actionLabel="Open"
                  onPress={() => router.push('/(app)/vendor/payouts' as any)}
                  showDivider
                />
                <ChecklistRow
                  label="Brand & Organization Portfolio"
                  subtitle="Edit parent operator brand details & view reliability score"
                  actionLabel="Manage"
                  onPress={() =>
                    router.push('/(app)/vendor/organization' as any)
                  }
                />
              </Card>
            </View>
          </>
        )}

        <View style={styles.footerPad}>
          <Text
            style={[styles.footerNote, { color: theme.colors.textTertiary }]}
          >
            Live figures from Business Hub
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 14,
  },
  skeletonCol: {
    gap: 14,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 12,
  },
  sectionBlock: {
    marginTop: 6,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 4,
  },
  footerPad: {
    paddingTop: 4,
    alignItems: 'center',
  },
  footerNote: {
    fontSize: 11,
  },
});
