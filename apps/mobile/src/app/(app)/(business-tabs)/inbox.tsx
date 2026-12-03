import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers/ThemeProvider';
import {
  useVendorBusinesses,
  useVendorInboxConversations,
} from '../../../hooks/useLocal';
import { BusinessShellHeader } from '../../../components/navigation/BusinessShellHeader';
import {
  Card,
  ChecklistRow,
  EmptyState,
  RetryErrorState,
  SectionHeader,
  SegmentedTabs,
  Skeleton,
} from '../../../components/ui';
import { Business, BusinessConversation } from '../../../types/local.types';
import { normalizeApiError } from '../../../utils/error';
import { haptics } from '../../../utils/haptics';

type InboxSectionKey = 'MESSAGES' | 'LEADS';

export default function BusinessInboxTabScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [section, setSection] = useState<InboxSectionKey>('MESSAGES');
  const [selectedBusinessId, setSelectedBusinessId] = useState<
    string | undefined
  >(undefined);

  const { data: rawBusinesses = [] } = useVendorBusinesses();
  const businesses: Business[] = useMemo(
    () => (Array.isArray(rawBusinesses) ? rawBusinesses : []),
    [rawBusinesses],
  );

  const {
    data: rawConversations = [],
    isLoading,
    isRefetching,
    error,
    refetch,
  } = useVendorInboxConversations(selectedBusinessId);

  const conversations: BusinessConversation[] = useMemo(
    () => (Array.isArray(rawConversations) ? rawConversations : []),
    [rawConversations],
  );

  const totalUnread = useMemo(
    () => conversations.reduce((sum, c) => sum + (c.unreadByVendor ?? 0), 0),
    [conversations],
  );

  const formatTimeLabel = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const diffMs = Date.now() - d.getTime();
    if (diffMs < 24 * 60 * 60 * 1000) {
      return d.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  const renderConversation = ({ item }: { item: BusinessConversation }) => {
    const hasUnread = (item.unreadByVendor ?? 0) > 0;
    const guestLabel = item.travelerName || 'Traveler';
    const initial = guestLabel.charAt(0).toUpperCase() || 'T';
    const bizLabel = item.business?.businessName || 'Business';

    return (
      <Pressable
        onPress={() => {
          haptics.light();
          const qs = `?title=${encodeURIComponent(guestLabel)}&subtitle=${encodeURIComponent(bizLabel)}`;
          router.push(`/(app)/vendor/inbox/${item.id}${qs}` as any);
        }}
        style={({ pressed }) => [pressed && { opacity: 0.78 }]}
      >
        <Card
          variant="outlined"
          padding={14}
          style={[
            styles.convCard,
            hasUnread && { borderColor: theme.colors.businessAccent },
          ]}
        >
          <View style={styles.convRow}>
            <View
              style={[
                styles.avatarCircle,
                {
                  backgroundColor: hasUnread
                    ? theme.colors.businessAccent
                    : theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.avatarText,
                  {
                    color: hasUnread
                      ? theme.colors.businessAccentOn
                      : theme.colors.textPrimary,
                  },
                ]}
              >
                {initial}
              </Text>
            </View>

            <View style={styles.convMiddle}>
              <View style={styles.convTopRow}>
                <Text
                  style={[
                    styles.guestName,
                    { color: theme.colors.textPrimary },
                    hasUnread && { fontWeight: '800' },
                  ]}
                  numberOfLines={1}
                >
                  {guestLabel}
                </Text>
                <Text
                  style={[
                    styles.timeLabel,
                    {
                      color: hasUnread
                        ? theme.colors.businessAccent
                        : theme.colors.textTertiary,
                    },
                  ]}
                >
                  {formatTimeLabel(item.lastMessageAt)}
                </Text>
              </View>

              <Text
                style={[styles.bizSub, { color: theme.colors.textSecondary }]}
                numberOfLines={1}
              >
                {bizLabel}
                {item.bookingRequestId ? ' · Booking Inquiry' : ''}
              </Text>

              <View style={styles.previewRow}>
                <Text
                  style={[
                    styles.previewText,
                    {
                      color: hasUnread
                        ? theme.colors.textPrimary
                        : theme.colors.textSecondary,
                      fontWeight: hasUnread ? '600' : '400',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {item.lastMessagePreview || 'Conversation started'}
                </Text>
                {hasUnread ? (
                  <View
                    style={[
                      styles.unreadBadge,
                      { backgroundColor: theme.colors.businessAccent },
                    ]}
                  >
                    <Text
                      style={[
                        styles.unreadBadgeText,
                        { color: theme.colors.businessAccentOn },
                      ]}
                    >
                      {item.unreadByVendor}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>
        </Card>
      </Pressable>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <BusinessShellHeader title="Inbox" subtitle="Messages & Traveler Leads" />

      <View
        style={[
          styles.tabsWrap,
          { borderBottomColor: theme.colors.borderLight },
        ]}
      >
        <SegmentedTabs<InboxSectionKey>
          activeKey={section}
          onChange={setSection}
          variant="elevated-pill"
          accentColor={theme.colors.businessAccent}
          tabs={[
            {
              key: 'MESSAGES',
              label: 'Messages',
              icon: 'mail',
              count: totalUnread > 0 ? totalUnread : undefined,
            },
            { key: 'LEADS', label: 'Lead Activity', icon: 'activity' },
          ]}
        />
      </View>

      {section === 'MESSAGES' ? (
        <View style={styles.flexOne}>
          {businesses.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterChipsRow}
            >
              <Pressable
                onPress={() => {
                  haptics.selection();
                  setSelectedBusinessId(undefined);
                }}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: !selectedBusinessId
                      ? theme.colors.businessAccent
                      : theme.colors.surface,
                    borderColor: !selectedBusinessId
                      ? theme.colors.businessAccent
                      : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    {
                      color: !selectedBusinessId
                        ? theme.colors.businessAccentOn
                        : theme.colors.textSecondary,
                    },
                  ]}
                >
                  All Businesses
                </Text>
              </Pressable>

              {businesses.map(biz => {
                const active = selectedBusinessId === biz.id;
                return (
                  <Pressable
                    key={biz.id}
                    onPress={() => {
                      haptics.selection();
                      setSelectedBusinessId(biz.id);
                    }}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active
                          ? theme.colors.businessAccent
                          : theme.colors.surface,
                        borderColor: active
                          ? theme.colors.businessAccent
                          : theme.colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        {
                          color: active
                            ? theme.colors.businessAccentOn
                            : theme.colors.textSecondary,
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {biz.businessName}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          {isLoading && conversations.length === 0 ? (
            <View style={styles.loadingWrap}>
              <Skeleton height={84} borderRadius={14} />
              <Skeleton height={84} borderRadius={14} />
              <Skeleton height={84} borderRadius={14} />
            </View>
          ) : error && conversations.length === 0 ? (
            <View style={styles.errorWrap}>
              <RetryErrorState
                title="Could not load inbox"
                message={normalizeApiError(error).message}
                onRetry={() => refetch()}
                isRetrying={isRefetching}
              />
            </View>
          ) : (
            <FlatList
              data={conversations}
              keyExtractor={item => item.id}
              renderItem={renderConversation}
              contentContainerStyle={[
                styles.listContent,
                { paddingBottom: Math.max(insets.bottom, 20) + 90 },
              ]}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={isRefetching}
                  onRefresh={() => refetch()}
                  tintColor={theme.colors.businessAccent}
                  colors={[theme.colors.businessAccent]}
                />
              }
              ListEmptyComponent={
                <EmptyState
                  icon="mail"
                  title="No traveler messages yet"
                  description="When travelers message you about rooms, availability, or pricing, threads appear here in real time."
                  actionLabel="View Bookings"
                  onAction={() =>
                    router.navigate('/(app)/(business-tabs)/bookings' as any)
                  }
                />
              }
            />
          )}
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: Math.max(insets.bottom, 20) + 90 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Card variant="outlined" padding={16}>
            <SectionHeader
              title="Inquiries & Direct Actions"
              subtitle="Call, WhatsApp, and map-direction taps per business"
            />
            {businesses.length === 0 ? (
              <EmptyState
                icon="activity"
                title="No businesses yet"
                description="Add your first business to start tracking traveler calls and direction requests."
              />
            ) : (
              businesses.map((biz, idx) => (
                <ChecklistRow
                  key={biz.id}
                  completed={(biz.counts?.leads ?? 0) > 0}
                  label={biz.businessName}
                  subtitle={`${biz.counts?.leads ?? 0} call, WhatsApp & direction tap(s)`}
                  actionLabel="Open"
                  onPress={() =>
                    router.push(`/(app)/vendor/business/${biz.id}` as any)
                  }
                  showDivider={idx < businesses.length - 1}
                />
              ))
            )}
          </Card>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  tabsWrap: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  filterChipsRow: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    maxWidth: 180,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  loadingWrap: {
    padding: 16,
    gap: 10,
  },
  errorWrap: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  listContent: {
    padding: 16,
    gap: 10,
  },
  convCard: {
    marginBottom: 4,
    borderRadius: 20,
  },
  convRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '800',
  },
  convMiddle: {
    flex: 1,
    gap: 2,
  },
  convTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  guestName: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  timeLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  bizSub: {
    fontSize: 12,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  previewText: {
    flex: 1,
    fontSize: 13,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
});
