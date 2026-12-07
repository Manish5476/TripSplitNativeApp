import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  Pressable,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers/ThemeProvider';
import {
  useVendorBusinessesSummary,
  useVendorDashboardSummary,
  useVendorSession,
} from '../../../hooks/useLocal';
import { BusinessShellHeader } from '../../../components/navigation/BusinessShellHeader';
import {
  Button,
  EmptyState,
  RetryErrorState,
  SearchBar,
  SegmentedTabs,
  Skeleton,
} from '../../../components/ui';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { VendorListingCard } from '../vendor/components/VendorListingCard';
import { getBusinessStatusDisplay } from '../../../utils/businessSelectors';
import AppIcon from '../../../components/common/AppIcon';
import { haptics } from '../../../utils/haptics';
import type { Business } from '../../../types/local.types';

type FilterTabKey = 'ALL' | 'VERIFIED' | 'REVIEW';

export default function BusinessListTabScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<FilterTabKey>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(
    searchQuery.trim().toLowerCase(),
    200,
  );

  const [page, setPage] = useState(1);
  const [accumulatedBusinesses, setAccumulatedBusinesses] = useState<
    Business[]
  >([]);

  const { data: sessionData, refetch: refetchSession } = useVendorSession();
  const hasVendor = !!(sessionData?.hasVendorAccount && sessionData?.vendor);

  const { data: dashboardSummary } = useVendorDashboardSummary(hasVendor);

  React.useEffect(() => {
    setPage(1);
  }, [filter, debouncedSearch]);

  const {
    data: businessesPageData,
    isLoading,
    isFetching,
    isRefetching,
    error,
    refetch,
  } = useVendorBusinessesSummary({
    page,
    limit: 20,
    search: debouncedSearch || undefined,
    verified:
      filter === 'VERIFIED' ? true : filter === 'REVIEW' ? false : undefined,
    enabled: hasVendor,
  });

  React.useEffect(() => {
    const items = businessesPageData?.items;
    if (!Array.isArray(items)) return;
    setAccumulatedBusinesses(prev => {
      if (page <= 1) return items;
      const seen = new Set(prev.map(b => b.id));
      const merged = [...prev];
      for (const item of items) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          merged.push(item);
        }
      }
      return merged;
    });
  }, [businessesPageData, page]);

  const businesses = accumulatedBusinesses;
  const hasMore = Boolean(businessesPageData?.pagination?.hasMore);

  const counts = useMemo(() => {
    if (dashboardSummary) {
      return {
        all: dashboardSummary.businessesCount,
        verified: dashboardSummary.verifiedCount,
        review: dashboardSummary.underReviewCount,
      };
    }
    const verified = businesses.filter(
      b => getBusinessStatusDisplay(b).isVerified,
    ).length;
    const review = businesses.length - verified;
    return { all: businesses.length, verified, review };
  }, [dashboardSummary, businesses]);

  const filtered = businesses;

  const handleRefresh = () => {
    setPage(1);
    refetchSession();
    refetch();
  };

  const addButton = (
    <Pressable
      onPress={() => {
        haptics.light();
        router.push('/(app)/vendor/business/create' as any);
      }}
      accessibilityRole="button"
      accessibilityLabel="Add Business"
      style={({ pressed }) => [
        styles.addCta,
        { backgroundColor: theme.colors.businessAccent },
        pressed && { opacity: 0.8 },
      ]}
    >
      <AppIcon name="plus" size={14} color={theme.colors.businessAccentOn} />
      <Text
        style={[styles.addCtaText, { color: theme.colors.businessAccentOn }]}
      >
        Add
      </Text>
    </Pressable>
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <BusinessShellHeader
        title="Businesses"
        subtitle={`${counts.all} managed`}
        rightSlot={addButton}
      />

      {(counts.all > 0 || filter !== 'ALL' || searchQuery.length > 0) && (
        <View
          style={[styles.filterBar, { borderBottomColor: theme.colors.border }]}
        >
          <View style={styles.searchWrap}>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search businesses by name or city..."
              onClear={() => setSearchQuery('')}
            />
          </View>
          <SegmentedTabs<FilterTabKey>
            activeKey={filter}
            onChange={setFilter}
            tabs={[
              { key: 'ALL', label: 'All', count: counts.all },
              { key: 'VERIFIED', label: 'Verified', count: counts.verified },
              { key: 'REVIEW', label: 'Under review', count: counts.review },
            ]}
          />
        </View>
      )}

      {isLoading && businesses.length === 0 ? (
        <View style={styles.loadingWrap}>
          <Skeleton height={180} borderRadius={20} />
          <Skeleton height={180} borderRadius={20} />
        </View>
      ) : error && businesses.length === 0 ? (
        <View style={styles.stateWrap}>
          <RetryErrorState
            title="Could not load businesses"
            message={
              (error as any)?.message ||
              'Please check your connection and try again.'
            }
            onRetry={handleRefresh}
            isRetrying={isRefetching}
          />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item, idx) =>
            item.id || (item as any)._id || String(idx)
          }
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: Math.max(insets.bottom, 16) + 92 },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              tintColor={theme.colors.businessAccent}
              colors={[theme.colors.businessAccent]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="business"
              title={
                filter === 'ALL'
                  ? 'No businesses yet'
                  : 'No businesses in this filter'
              }
              description={
                filter === 'ALL'
                  ? 'Add your hotel, cafe, rental, or activity to reach travelers.'
                  : 'Switch filters to view your other businesses.'
              }
              actionLabel={filter === 'ALL' ? 'Add Business' : 'Show All'}
              onAction={() =>
                filter === 'ALL'
                  ? router.push('/(app)/vendor/business/create' as any)
                  : setFilter('ALL')
              }
            />
          }
          renderItem={({ item }) => {
            const bizId = item.id || (item as any)._id;
            return (
              <VendorListingCard
                business={item}
                onManage={id =>
                  router.push(`/(app)/vendor/business/${id || bizId}` as any)
                }
                onPreview={id =>
                  router.push(
                    `/explore/business/${id || bizId}?preview=vendor` as any,
                  )
                }
              />
            );
          }}
          ListFooterComponent={
            hasMore ? (
              <View style={{ paddingTop: 12 }}>
                <Button
                  title={isFetching ? 'Loading...' : 'Load More Businesses'}
                  variant="outline"
                  onPress={() => setPage(p => p + 1)}
                  disabled={isFetching}
                />
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  filterBar: {
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  searchWrap: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  loadingWrap: {
    padding: 16,
    gap: 14,
  },
  stateWrap: {
    padding: 16,
  },
  listContent: {
    padding: 16,
  },
  addCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    minHeight: 34,
  },
  addCtaText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
