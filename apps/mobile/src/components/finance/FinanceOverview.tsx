import React, { useMemo, useCallback, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Switch } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { typeScale, radius } from '@tripsplit/design-system';

import { useTheme } from '../../providers/ThemeProvider';
import { Card } from '../ui/Card';
import { AmountText } from '../ui/AmountText';
import { Typography } from '../ui/Typography';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import GlobalLoader from '../common/GlobalLoader';
import { GlobalErrorState } from '../common/GlobalErrorState';
import { FinanceStreakCard } from './FinanceStreakCard';
import { haptics } from '../../utils/haptics';
import { appAlert } from '../../utils/dialog';
import { useResponsive } from '../../hooks/useResponsive';
import {
  useFinanceDashboard,
  useSyncTripExpenses,
} from '../../hooks/useFinance';
import { formatDate } from '../../utils/formatters';
import AppIcon from '../common/AppIcon';
import type { Theme } from '../../theme';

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
  const styles = useMemo(() => createStyles(theme), [theme]);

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
        appAlert('Success', 'Trip expenses synced successfully');
        refetch();
      },
      onError: (err: any) => {
        appAlert('Error', err?.message || 'Failed to sync trip expenses');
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
          color={theme.colors.accent}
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
      primary: true,
      onPress: () => router.push('/finance/add' as any),
    },
    {
      icon: 'pie-chart',
      label: 'Set Budget',
      sub: 'Monthly limit',
      primary: false,
      onPress: () => router.push('/finance/budget' as any),
    },
    {
      icon: isSyncing ? 'clock' : 'refresh-cw',
      label: isSyncing ? 'Syncing...' : 'Sync Trips',
      sub: 'Pull trip splits',
      primary: false,
      onPress: handleSync,
    },
    {
      icon: 'arrow-left-right',
      label: 'Settle Up',
      sub: 'Debt balances',
      primary: false,
      onPress: () => router.push('/settlements' as any),
    },
  ];

  // ── Hero Budget Component ──
  const isOverBudget = spent > budget;
  const remainingBudget = Math.max(budget - spent, 0);

  const renderHeroBudgetCard = () => {
    if (budget <= 0) {
      return (
        <Card variant="outlined" padding={16} style={styles.noBudgetCard}>
          <View style={styles.noBudgetTop}>
            <View
              style={[
                styles.noBudgetIconBubble,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <AppIcon name="pie-chart" size={20} color={theme.colors.accent} />
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
              <Text
                style={[
                  typeScale.body,
                  { color: theme.colors.textPrimary, fontWeight: '700' },
                ]}
                numberOfLines={1}
              >
                No Monthly Budget Set
              </Text>
              <Text
                style={[
                  typeScale.caption,
                  { color: theme.colors.textSecondary, lineHeight: 18 },
                ]}
              >
                Set a spending cap for this month to monitor burn rate and
                overspending alerts.
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => {
              haptics.light();
              router.push('/finance/budget' as any);
            }}
            style={({ pressed }) => [
              styles.setBudgetBtn,
              { backgroundColor: theme.colors.accent },
              pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] },
            ]}
          >
            <Text
              style={[
                typeScale.body,
                {
                  fontSize: 14,
                  color: theme.colors.accentOn,
                  fontWeight: '700',
                },
              ]}
            >
              Set Monthly Budget
            </Text>
            <AppIcon
              name="arrow-right"
              size={15}
              color={theme.colors.accentOn}
            />
          </Pressable>
        </Card>
      );
    }

    const budgetTone = isOverBudget
      ? theme.colors.negative
      : theme.colors.positive;

    return (
      <Card variant="outlined" padding={18} style={styles.heroCard}>
        {/* Top row: Label + Badges */}
        <View style={styles.heroTopRow}>
          <View style={styles.heroTitleBlock}>
            <View
              style={[
                styles.heroIconBubble,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <AppIcon name="wallet" size={14} color={budgetTone} />
            </View>
            <Text
              style={[
                typeScale.micro,
                {
                  color: theme.colors.textSecondary,
                  letterSpacing: 0.8,
                  fontWeight: '700',
                },
              ]}
            >
              MONTHLY BUDGET
            </Text>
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
            <Text
              style={[
                typeScale.micro,
                { color: healthColor, fontWeight: '700' },
              ]}
            >
              {healthScore}% · {healthLabel}
            </Text>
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
            <AmountText amount={spent} polarity="neutral" variant="display" />
            <Text
              style={[
                typeScale.caption,
                {
                  fontSize: 14,
                  color: theme.colors.textTertiary,
                  fontWeight: '600',
                },
              ]}
            >
              / ₹{budget.toLocaleString('en-IN')} limit
            </Text>
          </View>

          <View
            style={[
              styles.percentPill,
              {
                backgroundColor: `${budgetTone}18`,
                borderColor: `${budgetTone}33`,
              },
            ]}
          >
            <Text
              style={[
                typeScale.micro,
                { color: budgetTone, fontWeight: '700' },
              ]}
            >
              {spent > 0 && budget > 0
                ? `${Math.round((spent / budget) * 100)}% Used`
                : '0% Used'}
            </Text>
          </View>
        </View>

        {/* Smooth Pill Progress Bar */}
        <View
          style={[
            styles.progressTrack,
            { backgroundColor: theme.colors.surfaceElevated },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.min(budgetUsedPercent, 100)}%`,
                backgroundColor: budgetTone,
              },
            ]}
          />
        </View>

        {/* 3 Bento Sub-Metric Tiles */}
        <View style={styles.heroStatsGrid}>
          <View
            style={[
              styles.heroStatTile,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
            >
              <AppIcon
                name={netSavings >= 0 ? 'trending-up' : 'trending-down'}
                size={12}
                color={
                  netSavings >= 0
                    ? theme.colors.positive
                    : theme.colors.negative
                }
              />
              <Text
                style={[
                  typeScale.micro,
                  { color: theme.colors.textTertiary, fontWeight: '600' },
                ]}
                numberOfLines={1}
              >
                Net Savings
              </Text>
            </View>
            <AmountText
              amount={netSavings}
              showSign
              polarity={netSavings >= 0 ? 'positive' : 'negative'}
              variant="body"
            />
          </View>

          <View
            style={[
              styles.heroStatTile,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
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
              <Text
                style={[
                  typeScale.micro,
                  { color: theme.colors.textTertiary, fontWeight: '600' },
                ]}
                numberOfLines={1}
              >
                Daily Avg
              </Text>
            </View>
            <AmountText
              amount={Math.round(averageDaily)}
              polarity="neutral"
              variant="body"
            />
          </View>

          <View
            style={[
              styles.heroStatTile,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
            >
              <AppIcon
                name="pie-chart"
                size={12}
                color={
                  remainingBudget > 0
                    ? theme.colors.positive
                    : theme.colors.negative
                }
              />
              <Text
                style={[
                  typeScale.micro,
                  { color: theme.colors.textTertiary, fontWeight: '600' },
                ]}
                numberOfLines={1}
              >
                Remaining
              </Text>
            </View>
            <AmountText
              amount={remainingBudget}
              polarity={remainingBudget > 0 ? 'positive' : 'negative'}
              variant="body"
            />
          </View>
        </View>
      </Card>
    );
  };

  // ── Trip Expenses Lens Companion Card ──
  const renderTripLensCard = () => (
    <Card variant="outlined" padding={16} style={styles.tripLensCard}>
      <View style={styles.tripLensTopRow}>
        <View style={styles.tripLensLeft}>
          <View
            style={[
              styles.tripLensIconWrap,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <AppIcon name="plane" size={16} color={theme.colors.accent} />
          </View>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Text
              style={[
                typeScale.body,
                {
                  fontSize: 14,
                  color: theme.colors.textPrimary,
                  fontWeight: '700',
                },
              ]}
              numberOfLines={1}
            >
              Include Trip Expenses
            </Text>
            <Text
              style={[typeScale.caption, { color: theme.colors.textSecondary }]}
              numberOfLines={1}
            >
              {includeTripExpenses
                ? 'Shared trip splits included'
                : 'Personal expenses only'}
            </Text>
          </View>
        </View>
        <Switch
          value={includeTripExpenses}
          onValueChange={val => {
            haptics.light();
            setIncludeTripExpenses(val);
          }}
          trackColor={{
            false: theme.colors.surfaceElevated,
            true: theme.colors.accent,
          }}
          thumbColor={
            includeTripExpenses
              ? theme.colors.accentOn
              : theme.colors.textSecondary
          }
        />
      </View>

      {/* Breakdown between Personal and Trip Expenses */}
      <View style={styles.tripLensBreakdown}>
        <View
          style={[
            styles.tripBreakdownTile,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text
            style={[typeScale.micro, { color: theme.colors.textTertiary }]}
            numberOfLines={1}
          >
            Personal (Regular)
          </Text>
          <AmountText
            amount={Number(manualExpenses)}
            polarity="neutral"
            variant="body"
          />
        </View>

        <View
          style={[
            styles.tripBreakdownTile,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text
            style={[typeScale.micro, { color: theme.colors.textTertiary }]}
            numberOfLines={1}
          >
            Shared Trip Splits
          </Text>
          <AmountText
            amount={Number(tripExpenses)}
            polarity="neutral"
            variant="body"
            style={{ color: theme.colors.accent }}
          />
        </View>
      </View>
    </Card>
  );

  // ── Category Spending Component ──
  const renderCategoryCard = () => (
    <Card variant="outlined" padding={16} style={styles.sectionCard}>
      <View style={styles.sectionHeaderRow}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing[2],
          }}
        >
          <AppIcon name="pie-chart" size={16} color={theme.colors.accent} />
          <Text
            style={[
              typeScale.body,
              { color: theme.colors.textPrimary, fontWeight: '700' },
            ]}
          >
            Category Spending
          </Text>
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
          <Text
            style={[
              typeScale.caption,
              { color: theme.colors.accent, fontWeight: '700' },
            ]}
          >
            View All →
          </Text>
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
                    {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.border,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <AppIcon
                    name={config.icon as any}
                    size={14}
                    color={theme.colors.accent}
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
                    <Text
                      style={[
                        typeScale.body,
                        {
                          fontSize: 14,
                          color: theme.colors.textPrimary,
                          fontWeight: '600',
                        },
                      ]}
                    >
                      {config.label}
                    </Text>
                    <Text
                      style={[
                        typeScale.body,
                        {
                          fontSize: 14,
                          color: theme.colors.textPrimary,
                          fontWeight: '700',
                        },
                      ]}
                    >
                      ₹{Number(catAmount).toLocaleString('en-IN')} ({catPercent}
                      %)
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.catTrack,
                      { backgroundColor: theme.colors.surfaceElevated },
                    ]}
                  >
                    <View
                      style={[
                        styles.catFill,
                        {
                          width: `${catPercent}%`,
                          backgroundColor: theme.colors.accent,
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
    </Card>
  );

  // ── Recent Activity Component ──
  const renderRecentActivityCard = () => (
    <Card variant="outlined" padding={16} style={styles.sectionCard}>
      <View style={styles.sectionHeaderRow}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing[2],
          }}
        >
          <AppIcon name="clock" size={16} color={theme.colors.accent} />
          <Text
            style={[
              typeScale.body,
              { color: theme.colors.textPrimary, fontWeight: '700' },
            ]}
          >
            Recent Activity
          </Text>
        </View>
        <Pressable
          onPress={() => {
            haptics.light();
            router.push('/finance/transactions' as any);
          }}
        >
          <Text
            style={[
              typeScale.caption,
              { color: theme.colors.accent, fontWeight: '700' },
            ]}
          >
            History →
          </Text>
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
                  { borderBottomColor: theme.colors.border },
                  index === Math.min(recentTransactions.length, 5) - 1 && {
                    borderBottomWidth: 0,
                  },
                ]}
              >
                <View
                  style={[
                    styles.txIconBox,
                    {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.border,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <AppIcon
                    name={isTrip ? 'plane' : (config.icon as any)}
                    size={14}
                    color={theme.colors.accent}
                  />
                </View>

                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <Text
                    style={[
                      typeScale.body,
                      {
                        fontSize: 14,
                        color: theme.colors.textPrimary,
                        fontWeight: '600',
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {tx.title || 'Expense'}
                  </Text>
                  <Text
                    style={[
                      typeScale.micro,
                      { color: theme.colors.textTertiary },
                    ]}
                    numberOfLines={1}
                  >
                    {isTrip ? `Trip: ${tx.tripName || 'Travel'}` : config.label}{' '}
                    · {formatDate(tx.date) || 'Recent'}
                  </Text>
                </View>

                <AmountText
                  amount={Number(tx.amount || 0)}
                  showSign={isIncome}
                  polarity={isIncome ? 'positive' : 'neutral'}
                  variant="body"
                />
              </Pressable>
            );
          })}
        </View>
      )}
    </Card>
  );

  return (
    <Animated.View entering={FadeIn.duration(300)} style={styles.container}>
      {/* ── 1. Quick Actions Row ── */}
      <View style={styles.quickActionsGrid}>
        {quickActions.map((action, i) => (
          <Card
            key={i}
            variant="outlined"
            padding={12}
            onPress={() => {
              haptics.light();
              action.onPress();
            }}
            style={styles.actionCardWrap}
          >
            <View style={styles.actionCardInner}>
              <View
                style={[
                  styles.actionIconBubble,
                  action.primary
                    ? {
                        backgroundColor: theme.colors.accent,
                        borderColor: theme.colors.accent,
                      }
                    : {
                        backgroundColor: theme.colors.surfaceElevated,
                        borderColor: theme.colors.border,
                      },
                ]}
              >
                <AppIcon
                  name={action.icon as any}
                  size={17}
                  color={
                    action.primary ? theme.colors.accentOn : theme.colors.accent
                  }
                />
              </View>
              <View style={styles.actionTextWrap}>
                <Text
                  style={[
                    typeScale.body,
                    {
                      fontSize: 14,
                      color: theme.colors.textPrimary,
                      fontWeight: '700',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {action.label}
                </Text>
                <Text
                  style={[
                    typeScale.micro,
                    { color: theme.colors.textTertiary, marginTop: 1 },
                  ]}
                  numberOfLines={1}
                >
                  {action.sub}
                </Text>
              </View>
            </View>
          </Card>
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

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      gap: 14,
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
      gap: 10,
    },
    actionCardWrap: {
      width: '48%',
      flexGrow: 1,
      flexBasis: '47%',
      minWidth: 140,
    },
    actionCardInner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    actionIconBubble: {
      width: 36,
      height: 36,
      borderRadius: 10,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionTextWrap: {
      flex: 1,
      minWidth: 0,
    },

    // ── Bento Layout ──
    bentoTwoCol: {
      flexDirection: 'row',
      gap: 16,
      alignItems: 'flex-start',
    },
    bentoLeftCol: {
      flex: 1.18,
      gap: 14,
    },
    bentoRightCol: {
      flex: 0.82,
      gap: 14,
    },
    mobileStack: {
      flexDirection: 'column',
      gap: 14,
    },

    // ── Hero Budget Card ──
    heroCard: {
      gap: 14,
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
      width: 28,
      height: 28,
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
      paddingTop: 2,
    },
    heroStatTile: {
      flex: 1,
      minWidth: 0,
      padding: 10,
      borderRadius: 12,
      borderWidth: 1,
      gap: 4,
    },

    // ── No Budget Card ──
    noBudgetCard: {
      gap: 14,
    },
    noBudgetTop: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
    },
    noBudgetIconBubble: {
      width: 42,
      height: 42,
      borderRadius: 12,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    setBudgetBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      height: 42,
      borderRadius: radius.button,
      paddingHorizontal: 16,
    },

    // ── Trip Expenses Lens Card ──
    tripLensCard: {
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
      minWidth: 0,
    },
    tripLensIconWrap: {
      width: 34,
      height: 34,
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
      minWidth: 0,
      padding: 11,
      borderRadius: 12,
      borderWidth: 1,
      gap: 4,
    },

    // ── General Section Cards ──
    streakCard: {},
    sectionCard: {},
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    categoryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    catIconWrap: {
      width: 30,
      height: 30,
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
      paddingVertical: 10,
      borderBottomWidth: 1,
    },
    txIconBox: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
