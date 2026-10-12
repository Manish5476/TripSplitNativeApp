import React, { useMemo, useCallback, useState } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Alert,
  Switch,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useTheme } from '../../providers/ThemeProvider';
import { GlassCard } from '../ui/GlassCard';
import { Typography } from '../ui/Typography';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import GlobalLoader from '../common/GlobalLoader';
import { GlobalErrorState } from '../common/GlobalErrorState';
import { FinanceStreakCard } from './FinanceStreakCard';
import { haptics } from '../../utils/haptics';
import { useResponsive } from '../../hooks/useResponsive';
import {
  useFinanceDashboard,
  useSyncTripExpenses,
} from '../../hooks/useFinance';
import { formatDate } from '../../utils/formatters';
import AppIcon from '../common/AppIcon';

interface FinanceOverviewProps {
  month: string;
  includeTripExpenses?: boolean;
  onToggleIncludeTripExpenses?: (val: boolean) => void;
  onMonthChange?: (month: string) => void;
  onNavigateTab?: (tab: string) => void;
}

// Aligned with the new premium palette: Rose, Violet, Cyan, Gold, Green, Neutral
const CATEGORY_CONFIG: Record<
  string,
  { icon: string; color: string; label: string }
> = {
  food: { icon: 'utensils', color: '#F43F5E', label: 'Food & Dining' },
  stay: { icon: 'hotel', color: '#8B5CF6', label: 'Accommodation' },
  transport: { icon: 'car', color: '#06B6D4', label: 'Transportation' },
  activity: { icon: 'zap', color: '#F43F5E', label: 'Activities' },
  shopping: { icon: 'shopping-bag', color: '#D4A03C', label: 'Shopping' },
  health: { icon: 'heart-pulse', color: '#F43F5E', label: 'Healthcare' },
  other: { icon: 'tag', color: '#71717A', label: 'Other' },
  entertainment: { icon: 'film', color: '#8B5CF6', label: 'Entertainment' },
  bills: { icon: 'file-text', color: '#6366F1', label: 'Bills & Utilities' },
  education: { icon: 'book', color: '#14B8A6', label: 'Education' },
  rent: { icon: 'home', color: '#8B5CF6', label: 'Rent' },
  travel: { icon: 'plane', color: '#10B981', label: 'Travel' },
  income: { icon: 'banknote', color: '#10B981', label: 'Income' },
  settlement: { icon: 'check-circle', color: '#10B981', label: 'Settlement' },
};

function getCategoryConfig(category: string) {
  const key = category?.toLowerCase() || 'other';
  return CATEGORY_CONFIG[key] || CATEGORY_CONFIG.other;
}

export function FinanceOverview({
  month,
  includeTripExpenses: propIncludeTripExpenses,
  onToggleIncludeTripExpenses,
  onMonthChange,
  onNavigateTab,
}: FinanceOverviewProps) {
  const theme = useTheme();
  const { width } = useResponsive();

  const [localIncludeTripExpenses, setLocalIncludeTripExpenses] =
    useState(false);
  const includeTripExpenses =
    propIncludeTripExpenses !== undefined
      ? propIncludeTripExpenses
      : localIncludeTripExpenses;
  const setIncludeTripExpenses =
    onToggleIncludeTripExpenses || setLocalIncludeTripExpenses;

  const {
    data: dashboardData,
    isLoading,
    isError,
    error,
    refetch,
  } = useFinanceDashboard({
    month,
    includeTripExpenses,
  });

  const { mutate: syncTrips, isPending: isSyncing } = useSyncTripExpenses();

  const handleSync = useCallback(() => {
    syncTrips(undefined, {
      onSuccess: () => {
        Alert.alert('Success', 'Trip expenses synced successfully');
        refetch();
      },
      onError: (err: any) => {
        Alert.alert('Error', err?.message || 'Failed to sync trip expenses');
      },
    });
  }, [syncTrips, refetch]);

  const dashboard = dashboardData || {};
  const monthlyOverview = dashboard?.monthlyOverview || {};
  const categoryBreakdown = dashboard?.categoryBreakdown || [];
  const recentTransactions = dashboard?.recentTransactions || [];
  const stats = dashboard?.stats || {};

  const spent = monthlyOverview?.totalExpense || 0;
  const income = monthlyOverview?.totalIncome || 0;
  const budget = monthlyOverview?.budget || 0;
  const budgetUsedPercent = Math.max(
    0,
    Math.min(monthlyOverview?.budgetUsedPercent || 0, 100),
  );
  const averageDaily = monthlyOverview?.averageDailyExpense || 0;
  const netSavings = monthlyOverview?.netSavings || 0;
  const tripExpenses = monthlyOverview?.tripExpenses || 0;
  const manualExpenses = monthlyOverview?.manualExpenses || 0;

  const { healthScore, healthLabel, healthColor } = useMemo(() => {
    if (budget === 0)
      return {
        healthScore: 50,
        healthLabel: 'No Budget',
        healthColor: '#71717A',
      };
    const ratio = spent / budget;
    if (ratio <= 0.7)
      return {
        healthScore: 94,
        healthLabel: 'Excellent',
        healthColor: '#10B981',
      };
    if (ratio <= 0.85)
      return {
        healthScore: 82,
        healthLabel: 'Healthy',
        healthColor: '#10B981',
      };
    if (ratio <= 1.0)
      return {
        healthScore: 65,
        healthLabel: 'On Track',
        healthColor: '#D4A03C',
      };
    if (ratio <= 1.25)
      return {
        healthScore: 35,
        healthLabel: 'Over Budget',
        healthColor: '#F59E0B',
      };
    if (ratio <= 1.5)
      return {
        healthScore: 18,
        healthLabel: 'High Alert',
        healthColor: '#F43F5E',
      };
    return {
      healthScore: 5,
      healthLabel: 'Critical Overspend',
      healthColor: '#EF4444',
    };
  }, [spent, budget]);

  const isWide = width >= 860;

  if (isLoading && !dashboardData) {
    return (
      <View style={styles.centerContainer}>
        <GlobalLoader
          variant="inline"
          size="large"
          color={theme.colors.primary}
        />
        <Typography
          variant="bodySm"
          color="textSecondary"
          style={{ marginTop: theme.spacing[3] }}
        >
          Loading financial overview…
        </Typography>
      </View>
    );
  }

  if (isError && !dashboardData) {
    return (
      <View style={styles.centerContainer}>
        <GlobalErrorState
          title="Couldn't load dashboard"
          message={
            error?.message || 'Please check your connection and try again.'
          }
          onRetry={refetch}
        />
      </View>
    );
  }

  // Quick Action Buttons Data
  const quickActions = [
    {
      icon: 'plus',
      label: 'Add Expense',
      sub: 'Manual entry',
      color: '#06B6D4',
      onPress: () => router.push('/finance/add' as any),
    },
    {
      icon: 'pie-chart',
      label: 'Set Budget',
      sub: 'Monthly limit',
      color: '#8B5CF6',
      onPress: () => router.push('/finance/budget' as any),
    },
    {
      icon: isSyncing ? 'clock' : 'refresh-cw',
      label: isSyncing ? 'Syncing...' : 'Sync Trips',
      sub: 'Pull trip splits',
      color: '#10B981',
      onPress: handleSync,
    },
    {
      icon: 'arrow-left-right',
      label: 'Settle Up',
      sub: 'Debt balances',
      color: '#F59E0B',
      onPress: () => router.push('/settlements' as any),
    },
  ];

  // ── Hero Budget Component ──
  const isOverBudget = spent > budget;
  const remainingBudget = Math.max(budget - spent, 0);

  const renderHeroBudgetCard = () => {
    if (budget <= 0) {
      return (
        <GlassCard variant="prominent" padding="lg" style={styles.noBudgetCard}>
          <View style={styles.noBudgetInner}>
            <View
              style={[
                styles.noBudgetIconBubble,
                {
                  backgroundColor: `${theme.colors.primary}18`,
                  borderColor: `${theme.colors.primary}30`,
                },
              ]}
            >
              <AppIcon
                name="pie-chart"
                size={26}
                color={theme.colors.primary}
              />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Typography variant="body" weight="bold" color="textPrimary">
                No Monthly Budget Set
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Set a spending limit for this month to monitor health and
                overspending alerts.
              </Typography>
            </View>
            <Pressable
              onPress={() => {
                haptics.light();
                router.push('/finance/budget' as any);
              }}
              style={[
                styles.setBudgetBtn,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <Typography variant="caption" weight="bold" color="textInverse">
                Set Budget
              </Typography>
            </Pressable>
          </View>
        </GlassCard>
      );
    }

    return (
      <GlassCard
        variant="prominent"
        padding="none"
        style={styles.heroCard}
        intensity={theme.isDark ? 35 : 70}
      >
        <LinearGradient
          colors={
            isOverBudget
              ? theme.isDark
                ? ['rgba(244, 63, 94, 0.14)', 'rgba(244, 63, 94, 0.02)']
                : ['rgba(254, 226, 226, 0.65)', 'rgba(255, 255, 255, 0.85)']
              : theme.isDark
                ? ['rgba(16, 185, 129, 0.12)', 'rgba(16, 185, 129, 0.02)']
                : ['rgba(209, 250, 229, 0.65)', 'rgba(255, 255, 255, 0.85)']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCardInner}
        >
          {/* Top row: Label + Badges */}
          <View style={styles.heroTopRow}>
            <View style={styles.heroTitleBlock}>
              <View
                style={[
                  styles.heroIconBubble,
                  {
                    backgroundColor: isOverBudget
                      ? 'rgba(244, 63, 94, 0.15)'
                      : 'rgba(16, 185, 129, 0.15)',
                    borderColor: isOverBudget
                      ? 'rgba(244, 63, 94, 0.3)'
                      : 'rgba(16, 185, 129, 0.3)',
                  },
                ]}
              >
                <AppIcon
                  name="wallet"
                  size={14}
                  color={isOverBudget ? '#F43F5E' : '#10B981'}
                />
              </View>
              <Typography
                variant="caption"
                weight="black"
                color="textSecondary"
                style={{ letterSpacing: 0.8 }}
              >
                MONTHLY BUDGET
              </Typography>
              <Badge
                label={isOverBudget ? 'OVER BUDGET' : 'ON TRACK'}
                variant={isOverBudget ? 'danger' : 'success'}
              />
            </View>

            <View
              style={[
                styles.healthBadge,
                {
                  backgroundColor: `${healthColor}18`,
                  borderColor: `${healthColor}35`,
                },
              ]}
            >
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: healthColor,
                  marginRight: 6,
                }}
              />
              <Typography
                variant="caption"
                weight="extrabold"
                style={{ color: healthColor }}
              >
                {healthScore}% • {healthLabel}
              </Typography>
            </View>
          </View>

          {/* Amount and Ratio */}
          <View style={styles.heroAmountRow}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'baseline',
                gap: 6,
                flexWrap: 'wrap',
              }}
            >
              <Typography
                variant="h1"
                weight="black"
                color="textPrimary"
                style={{ letterSpacing: -1, fontSize: 30 }}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {'\u20B9'}
                {spent.toLocaleString('en-IN')}
              </Typography>
              <Typography
                variant="body"
                weight="semibold"
                color="textTertiary"
                style={{ paddingBottom: 3 }}
              >
                / {'\u20B9'}
                {budget.toLocaleString('en-IN')} limit
              </Typography>
            </View>

            <View
              style={[
                styles.percentPill,
                {
                  backgroundColor: isOverBudget
                    ? 'rgba(244, 63, 94, 0.12)'
                    : 'rgba(16, 185, 129, 0.12)',
                  borderColor: isOverBudget
                    ? 'rgba(244, 63, 94, 0.25)'
                    : 'rgba(16, 185, 129, 0.25)',
                },
              ]}
            >
              <Typography
                variant="caption"
                weight="extrabold"
                style={{ color: isOverBudget ? '#F43F5E' : '#10B981' }}
              >
                {spent > 0 && budget > 0
                  ? `${Math.round((spent / budget) * 100)}% Used`
                  : '0%'}
              </Typography>
            </View>
          </View>

          {/* Refined Smooth Pill Progress Bar */}
          <View
            style={[
              styles.progressTrack,
              {
                backgroundColor: theme.isDark
                  ? 'rgba(255,255,255,0.08)'
                  : 'rgba(0,0,0,0.06)',
              },
            ]}
          >
            <LinearGradient
              colors={
                isOverBudget ? ['#F43F5E', '#BE123C'] : ['#10B981', '#059669']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.progressFill,
                { width: `${Math.min(budgetUsedPercent, 100)}%` },
              ]}
            />
          </View>

          {/* 3 Bento Sub-Metric Tiles */}
          <View style={styles.heroStatsGrid}>
            <View
              style={[
                styles.heroStatTile,
                {
                  backgroundColor: theme.isDark
                    ? 'rgba(255,255,255,0.04)'
                    : 'rgba(255,255,255,0.7)',
                  borderColor: theme.isDark
                    ? 'rgba(255,255,255,0.06)'
                    : 'rgba(0,0,0,0.04)',
                },
              ]}
            >
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
              >
                <AppIcon
                  name={netSavings >= 0 ? 'trending-up' : 'trending-down'}
                  size={12}
                  color={netSavings >= 0 ? '#10B981' : '#F43F5E'}
                />
                <Typography
                  variant="caption"
                  weight="semibold"
                  color="textTertiary"
                  numberOfLines={1}
                >
                  Net Savings
                </Typography>
              </View>
              <Typography
                variant="bodySm"
                weight="bold"
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{ color: netSavings >= 0 ? '#10B981' : '#F43F5E' }}
              >
                {netSavings < 0
                  ? `-₹${Math.abs(netSavings).toLocaleString('en-IN')}`
                  : `+₹${netSavings.toLocaleString('en-IN')}`}
              </Typography>
            </View>

            <View
              style={[
                styles.heroStatTile,
                {
                  backgroundColor: theme.isDark
                    ? 'rgba(255,255,255,0.04)'
                    : 'rgba(255,255,255,0.7)',
                  borderColor: theme.isDark
                    ? 'rgba(255,255,255,0.06)'
                    : 'rgba(0,0,0,0.04)',
                },
              ]}
            >
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
              >
                <AppIcon
                  name="calendar"
                  size={12}
                  color={theme.colors.textTertiary}
                />
                <Typography
                  variant="caption"
                  weight="semibold"
                  color="textTertiary"
                  numberOfLines={1}
                >
                  Daily Avg
                </Typography>
              </View>
              <Typography
                variant="bodySm"
                weight="bold"
                color="textPrimary"
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {'\u20B9'}
                {Math.round(averageDaily).toLocaleString('en-IN')}/day
              </Typography>
            </View>

            <View
              style={[
                styles.heroStatTile,
                {
                  backgroundColor: theme.isDark
                    ? 'rgba(255,255,255,0.04)'
                    : 'rgba(255,255,255,0.7)',
                  borderColor: theme.isDark
                    ? 'rgba(255,255,255,0.06)'
                    : 'rgba(0,0,0,0.04)',
                },
              ]}
            >
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
              >
                <AppIcon
                  name="pie-chart"
                  size={12}
                  color={remainingBudget > 0 ? '#10B981' : '#F43F5E'}
                />
                <Typography
                  variant="caption"
                  weight="semibold"
                  color="textTertiary"
                  numberOfLines={1}
                >
                  Remaining
                </Typography>
              </View>
              <Typography
                variant="bodySm"
                weight="bold"
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{ color: remainingBudget > 0 ? '#10B981' : '#F43F5E' }}
              >
                {'\u20B9'}
                {remainingBudget.toLocaleString('en-IN')}
              </Typography>
            </View>
          </View>
        </LinearGradient>
      </GlassCard>
    );
  };

  // ── Trip Expenses Lens Companion Card ──
  const renderTripLensCard = () => (
    <GlassCard variant="prominent" padding="md" style={styles.tripLensCard}>
      <View style={styles.tripLensTopRow}>
        <View style={styles.tripLensLeft}>
          <View
            style={[
              styles.tripLensIconWrap,
              {
                backgroundColor: `${theme.colors.primary}18`,
                borderColor: `${theme.colors.primary}30`,
              },
            ]}
          >
            <AppIcon name="plane" size={16} color={theme.colors.primary} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Typography variant="bodySm" weight="bold" color="textPrimary">
              Include Trip Expenses
            </Typography>
            <Typography variant="caption" color="textTertiary">
              {includeTripExpenses
                ? 'Shared trip splits included'
                : 'Personal expenses only'}
            </Typography>
          </View>
        </View>
        <Switch
          value={includeTripExpenses}
          onValueChange={val => {
            haptics.light();
            setIncludeTripExpenses(val);
          }}
          trackColor={{
            false: theme.colors.borderLight,
            true: theme.colors.primary,
          }}
          thumbColor="#FFF"
        />
      </View>

      {/* Breakdown between Personal and Trip Expenses */}
      <View style={styles.tripLensBreakdown}>
        <View
          style={[
            styles.tripBreakdownTile,
            {
              backgroundColor: theme.isDark
                ? 'rgba(255,255,255,0.04)'
                : 'rgba(0,0,0,0.02)',
            },
          ]}
        >
          <Typography variant="caption" color="textTertiary">
            Personal (Regular)
          </Typography>
          <Typography variant="bodySm" weight="bold" color="textPrimary">
            {'\u20B9'}
            {Number(manualExpenses).toLocaleString('en-IN')}
          </Typography>
        </View>

        <View
          style={[
            styles.tripBreakdownTile,
            {
              backgroundColor: theme.isDark
                ? 'rgba(255,255,255,0.04)'
                : 'rgba(0,0,0,0.02)',
            },
          ]}
        >
          <Typography variant="caption" color="textTertiary">
            Shared Trip Splits
          </Typography>
          <Typography variant="bodySm" weight="bold" color="primary">
            {'\u20B9'}
            {Number(tripExpenses).toLocaleString('en-IN')}
          </Typography>
        </View>
      </View>
    </GlassCard>
  );

  // ── Category Spending Component ──
  const renderCategoryCard = () => (
    <GlassCard variant="prominent" padding="md" style={styles.sectionCard}>
      <View style={styles.sectionHeaderRow}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing[2],
          }}
        >
          <AppIcon name="pie-chart" size={16} color={theme.colors.primary} />
          <Typography variant="body" weight="bold" color="textPrimary">
            Category Spending
          </Typography>
        </View>
        <Pressable
          onPress={() => {
            haptics.light();
            if (onNavigateTab) {
              onNavigateTab('Analytics');
            } else {
              router.push('/(app)/analytics' as any);
            }
          }}
        >
          <Typography variant="caption" weight="bold" color="primary">
            View All →
          </Typography>
        </Pressable>
      </View>

      {categoryBreakdown.length === 0 ? (
        <EmptyState
          icon="pie-chart"
          title="No Categorized Spending"
          description="Expenses added this month will automatically appear here."
        />
      ) : (
        <View style={{ gap: 14, marginTop: 14 }}>
          {categoryBreakdown.slice(0, 5).map((cat: any, i: number) => {
            const config = getCategoryConfig(cat.category);
            const catAmount = cat.spent || 0;
            const catPercent =
              cat.percentOfTotal ||
              (spent > 0 ? Math.round((catAmount / spent) * 100) : 0);

            return (
              <View key={i} style={styles.categoryRow}>
                <View
                  style={[
                    styles.catIconWrap,
                    { backgroundColor: `${config.color}18` },
                  ]}
                >
                  <AppIcon
                    name={config.icon as any}
                    size={14}
                    color={config.color}
                  />
                </View>
                <View style={{ flex: 1, gap: 5 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Typography
                      variant="bodySm"
                      weight="semibold"
                      color="textPrimary"
                    >
                      {config.label}
                    </Typography>
                    <Typography
                      variant="bodySm"
                      weight="bold"
                      color="textPrimary"
                    >
                      {'\u20B9'}
                      {Number(catAmount).toLocaleString('en-IN')} ({catPercent}
                      %)
                    </Typography>
                  </View>
                  <View
                    style={[
                      styles.catTrack,
                      {
                        backgroundColor: theme.isDark
                          ? 'rgba(255,255,255,0.06)'
                          : 'rgba(0,0,0,0.05)',
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.catFill,
                        {
                          width: `${catPercent}%`,
                          backgroundColor: config.color,
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </GlassCard>
  );

  // ── Recent Activity Component ──
  const renderRecentActivityCard = () => (
    <GlassCard variant="prominent" padding="md" style={styles.sectionCard}>
      <View style={styles.sectionHeaderRow}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing[2],
          }}
        >
          <AppIcon name="clock" size={16} color={theme.colors.info} />
          <Typography variant="body" weight="bold" color="textPrimary">
            Recent Activity
          </Typography>
        </View>
        <Pressable
          onPress={() => {
            haptics.light();
            router.push('/finance/transactions' as any);
          }}
        >
          <Typography variant="caption" weight="bold" color="primary">
            History →
          </Typography>
        </Pressable>
      </View>

      {recentTransactions.length === 0 ? (
        <EmptyState
          icon="file-text"
          title="No Transactions"
          description="Add expenses or sync trips to track your transaction feed."
        />
      ) : (
        <View style={{ gap: 4, marginTop: 10 }}>
          {recentTransactions.slice(0, 5).map((tx: any, index: number) => {
            const isIncome =
              tx.type === 'income' || tx.type === 'settlement_received';
            const isTrip = tx.type === 'trip_expense';
            const config = getCategoryConfig(tx.category);

            return (
              <Pressable
                key={tx._id || index}
                onPress={() => {
                  haptics.light();
                  router.push(`/finance/transaction/${tx._id}` as any);
                }}
                style={[
                  styles.txItemRow,
                  { borderBottomColor: theme.colors.borderLight },
                  index === 4 && { borderBottomWidth: 0 },
                ]}
              >
                <View
                  style={[
                    styles.txIconBox,
                    {
                      backgroundColor: isTrip
                        ? 'rgba(6, 182, 212, 0.12)'
                        : `${config.color}18`,
                    },
                  ]}
                >
                  <AppIcon
                    name={isTrip ? 'plane' : (config.icon as any)}
                    size={14}
                    color={isTrip ? '#06B6D4' : config.color}
                  />
                </View>

                <View style={{ flex: 1, gap: 2 }}>
                  <Typography
                    variant="bodySm"
                    weight="semibold"
                    color="textPrimary"
                    numberOfLines={1}
                  >
                    {tx.title || 'Expense'}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="textTertiary"
                    numberOfLines={1}
                  >
                    {isTrip ? `Trip: ${tx.tripName || 'Travel'}` : config.label}{' '}
                    • {formatDate(tx.date) || 'Recent'}
                  </Typography>
                </View>

                <Typography
                  variant="bodySm"
                  weight="bold"
                  style={{
                    color: isIncome ? '#10B981' : theme.colors.textPrimary,
                  }}
                >
                  {isIncome ? '+' : ''}
                  {'\u20B9'}
                  {Number(tx.amount || 0).toLocaleString('en-IN')}
                </Typography>
              </Pressable>
            );
          })}
        </View>
      )}
    </GlassCard>
  );

  return (
    <Animated.View entering={FadeIn.duration(300)} style={styles.container}>
      {/* ── 1. Quick Actions Row ── */}
      <View style={styles.quickActionsGrid}>
        {quickActions.map((action, i) => (
          <Pressable
            key={i}
            onPress={() => {
              haptics.light();
              action.onPress();
            }}
            style={({ pressed }) => [
              styles.actionCardWrap,
              pressed && { transform: [{ scale: 0.98 }] },
            ]}
          >
            <GlassCard
              variant="prominent"
              padding="none"
              style={styles.actionCard}
              intensity={theme.isDark ? 30 : 60}
            >
              <View style={styles.actionCardInner}>
                <View
                  style={[
                    styles.actionIconBubble,
                    {
                      backgroundColor: `${action.color}18`,
                      borderColor: `${action.color}35`,
                    },
                  ]}
                >
                  <AppIcon
                    name={action.icon as any}
                    size={18}
                    color={action.color}
                  />
                </View>
                <View style={styles.actionTextWrap}>
                  <Typography
                    variant="bodySm"
                    weight="bold"
                    color="textPrimary"
                    numberOfLines={1}
                  >
                    {action.label}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="textTertiary"
                    numberOfLines={1}
                  >
                    {action.sub}
                  </Typography>
                </View>
              </View>
            </GlassCard>
          </Pressable>
        ))}
      </View>

      {/* ── 2. Bento Grid: 2-Column on Desktop/Wide, 1-Column on Mobile ── */}
      {isWide ? (
        <View style={styles.bentoTwoCol}>
          {/* Left Primary Column (58%): Hero Budget + Category Breakdown */}
          <View style={styles.bentoLeftCol}>
            {renderHeroBudgetCard()}
            {renderCategoryCard()}
          </View>

          {/* Right Companion Column (42%): Trip Lens + Streak + Recent Activity */}
          <View style={styles.bentoRightCol}>
            {renderTripLensCard()}
            <FinanceStreakCard limit={100} style={styles.streakCard} />
            {renderRecentActivityCard()}
          </View>
        </View>
      ) : (
        /* Mobile Single Column flow */
        <View style={styles.mobileStack}>
          {renderHeroBudgetCard()}
          {renderTripLensCard()}
          {renderCategoryCard()}
          <FinanceStreakCard limit={100} style={styles.streakCard} />
          {renderRecentActivityCard()}
        </View>
      )}
    </Animated.View>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    gap: 16,
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
  },
  centerContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Quick Actions ──
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCardWrap: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 140,
  },
  actionCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  actionCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
  },
  actionIconBubble: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextWrap: {
    flex: 1,
  },

  // ── Bento Layout ──
  bentoTwoCol: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'flex-start',
  },
  bentoLeftCol: {
    flex: 1.18,
    gap: 16,
  },
  bentoRightCol: {
    flex: 0.82,
    gap: 16,
  },
  mobileStack: {
    flexDirection: 'column',
    gap: 16,
  },

  // ── Hero Budget Card ──
  heroCard: {
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    ...Platform.select({
      web: {
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.06)',
      } as any,
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
    }),
  },
  heroCardInner: {
    padding: 20,
    gap: 16,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroTitleBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  heroIconBubble: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  healthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    flexShrink: 0,
  },
  heroAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  percentPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  heroStatsGrid: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 4,
  },
  heroStatTile: {
    flex: 1,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },

  // ── No Budget Card ──
  noBudgetCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  noBudgetInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  noBudgetIconBubble: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setBudgetBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },

  // ── Trip Expenses Lens Card ──
  tripLensCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 12,
  },
  tripLensTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  tripLensLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  tripLensIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripLensBreakdown: {
    flexDirection: 'row',
    gap: 8,
  },
  tripBreakdownTile: {
    flex: 1,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    gap: 2,
  },

  // ── General Section Cards ──
  streakCard: {
    borderRadius: 20,
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  catIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTrack: {
    height: 5,
    borderRadius: 2.5,
    overflow: 'hidden',
  },
  catFill: {
    height: '100%',
    borderRadius: 2.5,
  },
  txItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  txIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
