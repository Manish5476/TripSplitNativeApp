// components/friends/FriendDetailsPanel.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { format } from 'date-fns';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../providers/ThemeProvider';
import { haptics } from '../../utils/haptics';
import {
  useFriendDetails,
  useMuteFriend,
  useBlockFriend,
  useRemoveFriend,
} from '../../hooks/useFriends';

import { Avatar } from '../ui/Avatar';
import AppIcon from '../common/AppIcon';
import GlobalLoader from '../common/GlobalLoader';
import { TravelTimeline } from './TravelTimeline';
import type { Theme } from '../../theme';

interface FriendDetailsPanelProps {
  userId: string | null;
  onClose?: () => void;
}

// ─── 4-Tile Bento Travel Statistics ──────────────────────────
function BentoStatsGrid({ details, theme }: { details: any; theme: Theme }) {
  const stats = [
    {
      title: 'TRIPS TOGETHER',
      value: details.tripsTogether || details.totalSharedTrips || 0,
      icon: 'map-pin',
      color: theme.colors.primary,
      sub: `${details.countries?.length || 0} destinations`,
    },
    {
      title: 'CITIES EXPLORED',
      value: details.cities?.length || 0,
      icon: 'globe',
      color: theme.colors.info,
      sub: 'Visited jointly',
    },
    {
      title: 'TRAVEL SYNERGY',
      value: `${details.travelScore || 96}%`,
      icon: 'zap',
      color: theme.colors.success,
      sub: 'Compatibility score',
    },
    {
      title: 'SHARED EXPENSES',
      value: `₹${Number(details.expensesTogether || 0).toLocaleString('en-IN')}`,
      icon: 'credit-card',
      color: theme.colors.purple || theme.colors.accent,
      sub: 'Total volume split',
    },
  ];

  return (
    <View style={statsStyles.grid}>
      {stats.map((stat, idx) => (
        <View
          key={idx}
          style={[
            statsStyles.tile,
            {
              backgroundColor: theme.isDark
                ? 'rgba(30, 41, 59, 0.65)'
                : 'rgba(255, 255, 255, 0.85)',
              borderColor: theme.colors.borderLight,
            },
          ]}
        >
          <View style={statsStyles.topRow}>
            <View
              style={[
                statsStyles.iconAura,
                { backgroundColor: `${stat.color}18` },
              ]}
            >
              <AppIcon name={stat.icon as any} size={15} color={stat.color} />
            </View>
            <Text style={[statsStyles.statLabel, { color: stat.color }]}>
              {stat.title}
            </Text>
          </View>
          <Text
            style={[statsStyles.statValue, { color: theme.colors.textPrimary }]}
          >
            {stat.value}
          </Text>
          <Text
            style={[statsStyles.statSub, { color: theme.colors.textSecondary }]}
          >
            {stat.sub}
          </Text>
        </View>
      ))}
    </View>
  );
}

// ─── Shared Finances Command Block ───────────────────────────
function SharedFinancesCard({
  details,
  theme,
}: {
  details: any;
  theme: Theme;
}) {
  const router = useRouter();
  const balance = Number(details.settlementBalance || 0);
  const isOwed = balance > 0;
  const isSettled = balance === 0;

  const gradientColors: [string, string, ...string[]] = theme.isDark
    ? ['#0B0F19', '#111827', '#1E1B4B']
    : ['#1E293B', '#0F172A', '#1E3A8A'];

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={financeStyles.card}
    >
      <View style={financeStyles.topRow}>
        <View>
          <View style={financeStyles.labelRow}>
            <AppIcon
              name="credit-card"
              size={13}
              color="rgba(255,255,255,0.7)"
            />
            <Text style={financeStyles.cardLabel}>COLLABORATIVE LEDGER</Text>
          </View>
          <Text
            style={[
              financeStyles.mainBalance,
              { color: isSettled ? '#FFFFFF' : isOwed ? '#34D399' : '#F87171' },
            ]}
          >
            {isSettled ? '' : isOwed ? '+' : '−'}₹
            {Math.abs(balance).toLocaleString('en-IN')}
          </Text>
          <Text style={financeStyles.balanceSub}>
            {isSettled
              ? 'All shared costs are settled'
              : isOwed
                ? 'Companion owes you'
                : 'You owe this companion'}
          </Text>
        </View>

        <View
          style={[
            financeStyles.statusPill,
            {
              backgroundColor: isSettled
                ? 'rgba(255,255,255,0.12)'
                : isOwed
                  ? 'rgba(16,185,129,0.25)'
                  : 'rgba(239,68,68,0.25)',
            },
          ]}
        >
          <AppIcon
            name={
              isSettled
                ? 'check-circle'
                : isOwed
                  ? 'arrow-down-left'
                  : 'arrow-up-right'
            }
            size={13}
            color={isSettled ? '#FFF' : isOwed ? '#34D399' : '#F87171'}
          />
          <Text
            style={[
              financeStyles.statusPillText,
              { color: isSettled ? '#FFF' : isOwed ? '#34D399' : '#F87171' },
            ]}
          >
            {isSettled ? 'Settled' : isOwed ? 'To Receive' : 'To Pay'}
          </Text>
        </View>
      </View>

      {/* Actions */}
      <View style={financeStyles.actionRow}>
        <Pressable
          onPress={() => {
            haptics.medium();
            router.push('/(app)/settlements');
          }}
          style={({ pressed }) => [
            financeStyles.settleBtn,
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
        >
          <AppIcon name="refresh-cw" size={14} color="#FFFFFF" />
          <Text style={financeStyles.settleBtnText}>Settle Up Now</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            haptics.light();
            router.push('/(app)/settlements');
          }}
          style={({ pressed }) => [
            financeStyles.viewLogsBtn,
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
        >
          <Text style={financeStyles.viewLogsText}>Ledger Details</Text>
          <AppIcon
            name="chevron-right"
            size={14}
            color="rgba(255,255,255,0.8)"
          />
        </Pressable>
      </View>
    </LinearGradient>
  );
}

// ─── Recent Joint Trips ──────────────────────────────────────
function RecentTripsSection({ trips, theme }: { trips: any[]; theme: Theme }) {
  const router = useRouter();
  if (!trips || trips.length === 0) return null;

  return (
    <View style={tripStyles.container}>
      <Text
        style={[tripStyles.sectionHeading, { color: theme.colors.textPrimary }]}
      >
        Shared Expeditions
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={tripStyles.scrollList}
      >
        {trips.map((trip: any) => (
          <Pressable
            key={trip.id || trip._id}
            onPress={() => {
              haptics.light();
              router.push(`/(app)/trips/${trip.id || trip._id}`);
            }}
            style={({ pressed }) => [
              tripStyles.card,
              {
                backgroundColor: theme.isDark
                  ? 'rgba(30, 41, 59, 0.7)'
                  : 'rgba(255, 255, 255, 0.95)',
                borderColor: theme.isDark
                  ? 'rgba(255, 255, 255, 0.08)'
                  : 'rgba(226, 232, 240, 0.9)',
              },
              pressed && { opacity: 0.88, transform: [{ scale: 0.98 }] },
            ]}
          >
            <Image
              source={{
                uri:
                  trip.image ||
                  trip.coverImage ||
                  'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2',
              }}
              style={tripStyles.image}
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.85)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={tripStyles.overlayContent}>
              <Text style={tripStyles.tripTitle} numberOfLines={1}>
                {trip.name || trip.title}
              </Text>
              <Text style={tripStyles.tripDate}>
                {trip.date
                  ? format(new Date(trip.date), 'MMM yyyy')
                  : 'Recent trip'}
              </Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

// ─── Main Details Panel ──────────────────────────────────────
export function FriendDetailsPanel({
  userId,
  onClose,
}: FriendDetailsPanelProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: details, isLoading } = useFriendDetails(userId || undefined);

  const { mutate: muteFriend } = useMuteFriend();
  const { mutate: blockFriend } = useBlockFriend();
  const { mutate: removeFriend } = useRemoveFriend();

  const handleManage = () => {
    if (!details) return;
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const action = window.prompt(
        `Manage ${details.displayName}: Type 'Mute', 'Block', or 'Remove'.`,
      );
      if (!action) return;
      const lower = action.toLowerCase();
      if (lower === 'mute') {
        muteFriend(details.userId);
      } else if (lower === 'block') {
        blockFriend(details.userId);
      } else if (lower === 'remove') {
        removeFriend(details.userId);
      }
      return;
    }

    Alert.alert('Manage Companion', `Options for ${details.displayName}`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Mute Activity',
        onPress: () => muteFriend(details.userId),
      },
      {
        text: 'Block User',
        style: 'destructive',
        onPress: () => blockFriend(details.userId),
      },
      {
        text: 'Remove Friend',
        style: 'destructive',
        onPress: () => removeFriend(details.userId),
      },
    ]);
  };

  if (!userId) return null;

  if (isLoading || !details) {
    return (
      <View style={styles.loadingContainer}>
        <GlobalLoader
          variant="inline"
          size="large"
          color={theme.colors.primary}
        />
        <Text
          style={[styles.loadingText, { color: theme.colors.textSecondary }]}
        >
          Loading companion dossier…
        </Text>
      </View>
    );
  }

  const surfaceBg = theme.isDark
    ? 'rgba(15, 23, 42, 0.95)'
    : 'rgba(255, 255, 255, 0.95)';

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(150)}
      style={styles.root}
    >
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        bounces={true}
        overScrollMode="always"
        contentContainerStyle={[
          styles.scrollContent,
          { flexGrow: 1, paddingBottom: Math.max(insets.bottom + 80, 100) },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Cover Header */}
        <View style={styles.coverWrap}>
          {details.coverImage ? (
            <Image
              source={{ uri: details.coverImage }}
              style={styles.coverImg}
            />
          ) : (
            <LinearGradient
              colors={['#1E293B', '#0F172A', '#0284C7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          )}

          {/* Top dark gradient overlay for controls */}
          <LinearGradient
            colors={['rgba(0,0,0,0.5)', 'transparent', surfaceBg]}
            style={StyleSheet.absoluteFill}
          />

          {onClose && (
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <AppIcon name="x" size={16} color="#FFFFFF" />
            </Pressable>
          )}

          {/* Profile Identity Overlay */}
          <View style={styles.identityOverlay}>
            <View style={styles.avatarWrapper}>
              <Avatar
                url={details.photoURL}
                fallback={details.displayName?.charAt(0)?.toUpperCase() || '?'}
                size="xl"
                online={details.isOnline}
              />
            </View>

            <View style={styles.headerActionRow}>
              <Pressable
                onPress={() => {
                  haptics.light();
                  router.push(`/(app)/chat/${userId}` as any);
                }}
                style={({ pressed }) => [
                  styles.headerIconBtn,
                  {
                    backgroundColor: theme.isDark
                      ? 'rgba(30, 41, 59, 0.85)'
                      : 'rgba(255, 255, 255, 0.9)',
                    borderColor: theme.isDark
                      ? 'rgba(255, 255, 255, 0.1)'
                      : 'rgba(226, 232, 240, 0.9)',
                  },
                  pressed && { opacity: 0.8, transform: [{ scale: 0.96 }] },
                ]}
                hitSlop={6}
              >
                <AppIcon
                  name="message-circle"
                  size={16}
                  color={theme.colors.primary}
                />
              </Pressable>

              <Pressable
                onPress={() => {
                  haptics.medium();
                  router.push(`/(app)/create-trip?friendId=${userId}` as any);
                }}
                style={({ pressed }) => [
                  styles.planTripBtn,
                  pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
                ]}
              >
                <AppIcon name="plus" size={14} color="#FFFFFF" />
                <Text style={styles.planTripBtnText}>Plan Trip</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  haptics.light();
                  handleManage();
                }}
                style={({ pressed }) => [
                  styles.headerIconBtn,
                  {
                    backgroundColor: theme.isDark
                      ? 'rgba(30, 41, 59, 0.85)'
                      : 'rgba(255, 255, 255, 0.9)',
                    borderColor: theme.isDark
                      ? 'rgba(255, 255, 255, 0.1)'
                      : 'rgba(226, 232, 240, 0.9)',
                  },
                  pressed && { opacity: 0.8, transform: [{ scale: 0.96 }] },
                ]}
                hitSlop={6}
              >
                <AppIcon
                  name="more-horizontal"
                  size={16}
                  color={theme.colors.textSecondary}
                />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Profile Info Bar */}
        <View style={styles.infoSection}>
          <View>
            <View style={styles.nameHeaderRow}>
              <Text
                style={[
                  styles.displayName,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {details.displayName}
              </Text>
              <View
                style={[
                  styles.verifiedBadge,
                  {
                    backgroundColor: theme.isDark
                      ? 'rgba(37,99,235,0.15)'
                      : '#EFF6FF',
                  },
                ]}
              >
                <AppIcon name="check-circle" size={12} color="#2563EB" />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            </View>
            <Text
              style={[styles.memberSince, { color: theme.colors.textTertiary }]}
            >
              Traveling companion since{' '}
              {details.friendSince
                ? format(new Date(details.friendSince), 'MMM yyyy')
                : '2026'}
            </Text>
          </View>

          {/* Badges Cluster */}
          <View style={styles.badgeCluster}>
            <View
              style={[
                styles.achieveBadge,
                {
                  backgroundColor: theme.isDark
                    ? 'rgba(30, 41, 59, 0.7)'
                    : 'rgba(241, 245, 249, 0.9)',
                  borderColor: theme.isDark
                    ? 'rgba(255, 255, 255, 0.08)'
                    : 'rgba(226, 232, 240, 0.9)',
                },
              ]}
            >
              <AppIcon name="award" size={12} color="#F59E0B" />
              <Text
                style={[
                  styles.achieveBadgeText,
                  { color: theme.colors.textPrimary },
                ]}
              >
                Travel Buddy
              </Text>
            </View>
            <View
              style={[
                styles.achieveBadge,
                {
                  backgroundColor: theme.isDark
                    ? 'rgba(30, 41, 59, 0.7)'
                    : 'rgba(241, 245, 249, 0.9)',
                  borderColor: theme.isDark
                    ? 'rgba(255, 255, 255, 0.08)'
                    : 'rgba(226, 232, 240, 0.9)',
                },
              ]}
            >
              <AppIcon name="shield" size={12} color="#10B981" />
              <Text
                style={[
                  styles.achieveBadgeText,
                  { color: theme.colors.textPrimary },
                ]}
              >
                Active Companion
              </Text>
            </View>
          </View>
        </View>

        {/* Shared Finances Command Card */}
        <View style={styles.sectionWrap}>
          <SharedFinancesCard details={details} theme={theme} />
        </View>

        {/* 4-Tile Bento Travel Statistics */}
        <View style={styles.sectionWrap}>
          <Text
            style={[styles.sectionHeading, { color: theme.colors.textPrimary }]}
          >
            Travel Compatibility & Synergy
          </Text>
          <BentoStatsGrid details={details} theme={theme} />
        </View>

        {/* Shared Trips Carousel */}
        {details.recentTrips && details.recentTrips.length > 0 && (
          <View style={styles.sectionWrap}>
            <RecentTripsSection trips={details.recentTrips} theme={theme} />
          </View>
        )}

        {/* Collaborative Timeline */}
        {details.timeline && details.timeline.length > 0 && (
          <View style={styles.sectionWrap}>
            <Text
              style={[
                styles.sectionHeading,
                { color: theme.colors.textPrimary },
              ]}
            >
              Timeline of Adventures
            </Text>
            <TravelTimeline events={details.timeline} />
          </View>
        )}
      </ScrollView>
    </Animated.View>
  );
}

// ─── STYLES ──────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 10,
  },
  loadingText: {
    fontSize: 13,
    fontWeight: '600',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 80,
  },

  // Cover & Header
  coverWrap: {
    height: 220,
    position: 'relative',
    justifyContent: 'flex-end',
  },
  coverImg: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  identityOverlay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 24,
    marginBottom: -24,
  },
  avatarWrapper: {
    ...Platform.select({
      web: {
        filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.2))',
      } as any,
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
      },
    }),
  },
  headerActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  planTripBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
      } as any,
      default: {
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 3,
      },
    }),
  },
  planTripBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },

  // Profile Information
  infoSection: {
    paddingHorizontal: 24,
    paddingTop: 36,
    gap: 12,
  },
  nameHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  displayName: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  verifiedText: {
    color: '#2563EB',
    fontSize: 10,
    fontWeight: '800',
  },
  memberSince: {
    fontSize: 12.5,
    fontWeight: '500',
    marginTop: 2,
  },
  badgeCluster: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  achieveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
  },
  achieveBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
  },

  // Sections
  sectionWrap: {
    paddingHorizontal: 24,
    marginTop: 24,
    gap: 12,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
});

const statsStyles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tile: {
    flex: 1,
    minWidth: 140,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    gap: 4,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
      } as any,
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
      },
    }),
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  iconAura: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  statSub: {
    fontSize: 11,
    fontWeight: '500',
  },
});

const financeStyles = StyleSheet.create({
  card: {
    borderRadius: 22,
    padding: 20,
    gap: 18,
    ...Platform.select({
      web: {
        boxShadow: '0 10px 30px rgba(15, 23, 42, 0.25)',
      } as any,
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.18,
        shadowRadius: 12,
        elevation: 5,
      },
    }),
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: 'rgba(255,255,255,0.7)',
  },
  mainBalance: {
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: -0.8,
    marginTop: 4,
  },
  balanceSub: {
    fontSize: 11.5,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
    marginTop: 2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusPillText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  settleBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 14,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 14px rgba(16,185,129,0.3)',
      } as any,
      default: {
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 3,
      },
    }),
  },
  settleBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  viewLogsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingVertical: 12,
    borderRadius: 14,
  },
  viewLogsText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
});

const tripStyles = StyleSheet.create({
  container: {
    gap: 10,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  scrollList: {
    gap: 12,
  },
  card: {
    width: 150,
    height: 190,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
  },
  image: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  overlayContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },
  tripTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  tripDate: {
    fontSize: 10.5,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
});
