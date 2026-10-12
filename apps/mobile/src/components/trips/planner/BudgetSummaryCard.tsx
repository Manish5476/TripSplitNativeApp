// src/components/trips/planner/BudgetSummaryCard.tsx
import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider';
import AppIcon from '../../common/AppIcon';
import { formatCompactCurrency } from '../../../formatters/currency';
import { haptics } from '../../../utils/haptics';
import type { Theme } from '../../../theme';

interface BudgetBreakdownItem {
  label: string;
  value: number;
  icon: string;
  color: string;
}

interface BudgetSummaryCardProps {
  total: number;
  spent: number;
  currency: string;
  breakdown: BudgetBreakdownItem[];
  onEdit?: () => void;
  onSetReminder?: () => void;
}

export function BudgetSummaryCard({
  total,
  spent,
  breakdown,
  onEdit,
  onSetReminder,
}: BudgetSummaryCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const remaining = Math.max(0, total - spent);
  const utilization =
    total > 0 ? Math.min(Math.round((spent / total) * 100), 100) : 0;
  const isOverBudget = spent > total;
  const budgetStatusColor = isOverBudget
    ? '#EF4444'
    : utilization > 80
      ? '#F59E0B'
      : '#10B981';

  const activeBreakdown = breakdown.filter(b => b.value > 0);

  return (
    <View style={styles.cardContainer}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.iconBadge,
              { backgroundColor: `${budgetStatusColor}15` },
            ]}
          >
            <AppIcon name="credit-card" size={14} color={budgetStatusColor} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Budget Overview</Text>
            <Text style={styles.cardSubtitle}>
              {utilization}% of {formatCompactCurrency(total)} utilized
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          {onSetReminder ? (
            <Pressable
              onPress={() => {
                haptics.light();
                onSetReminder();
              }}
              style={({ pressed }) => [
                styles.headerBtn,
                pressed && styles.pressedState,
              ]}
              hitSlop={8}
            >
              <AppIcon
                name="bell"
                size={13}
                color={theme.colors.textSecondary}
              />
            </Pressable>
          ) : null}

          {onEdit ? (
            <Pressable
              onPress={() => {
                haptics.light();
                onEdit();
              }}
              style={({ pressed }) => [
                styles.headerBtn,
                pressed && styles.pressedState,
              ]}
              hitSlop={8}
            >
              <AppIcon
                name="edit-2"
                size={13}
                color={theme.colors.textSecondary}
              />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.max(utilization, 2)}%`,
              backgroundColor: budgetStatusColor,
            },
          ]}
        />
      </View>

      {/* 3 KPI Summary Tiles */}
      <View style={styles.kpiRow}>
        <View style={styles.kpiTile}>
          <Text style={styles.kpiLabel}>TOTAL LIMIT</Text>
          <Text style={styles.kpiValue}>{formatCompactCurrency(total)}</Text>
        </View>
        <View style={styles.kpiDivider} />
        <View style={styles.kpiTile}>
          <Text style={styles.kpiLabel}>SPENT</Text>
          <Text style={[styles.kpiValue, { color: budgetStatusColor }]}>
            {formatCompactCurrency(spent)}
          </Text>
        </View>
        <View style={styles.kpiDivider} />
        <View style={styles.kpiTile}>
          <Text style={styles.kpiLabel}>REMAINING</Text>
          <Text style={styles.kpiValue}>
            {formatCompactCurrency(remaining)}
          </Text>
        </View>
      </View>

      {/* Category Breakdown Chips */}
      {activeBreakdown.length > 0 && (
        <View style={styles.breakdownRow}>
          {activeBreakdown.map(item => (
            <View key={item.label} style={styles.categoryChip}>
              <View
                style={[styles.categoryDot, { backgroundColor: item.color }]}
              />
              <Text style={styles.categoryName}>{item.label}</Text>
              <Text style={styles.categoryAmount}>
                {formatCompactCurrency(item.value)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    cardContainer: {
      backgroundColor: theme.colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(0, 0, 0, 0.06)',
      padding: 14,
      gap: 12,
      ...Platform.select({
        web: {
          boxShadow: theme.isDark
            ? '0 1px 3px rgba(0,0,0,0.2)'
            : '0 1px 2px rgba(0,0,0,0.03)',
        } as any,
        default: {},
      }),
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
    },
    iconBadge: {
      width: 30,
      height: 30,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    cardSubtitle: {
      fontSize: 11,
      fontWeight: '400',
      color: theme.colors.textSecondary,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    headerBtn: {
      width: 28,
      height: 28,
      borderRadius: 7,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.05)'
        : 'rgba(0, 0, 0, 0.03)',
    },
    pressedState: {
      opacity: 0.7,
      transform: [{ scale: 0.96 }],
    },

    // Progress
    progressTrack: {
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.06)'
        : 'rgba(0, 0, 0, 0.05)',
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 3,
    },

    // 3 KPI Tiles
    kpiRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
      paddingHorizontal: 10,
      borderRadius: 10,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.02)'
        : 'rgba(0, 0, 0, 0.02)',
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.04)'
        : 'rgba(0, 0, 0, 0.03)',
    },
    kpiTile: {
      flex: 1,
      alignItems: 'center',
      gap: 2,
    },
    kpiLabel: {
      fontSize: 9,
      fontWeight: '700',
      color: theme.colors.textTertiary,
      letterSpacing: 0.4,
    },
    kpiValue: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    kpiDivider: {
      width: 1,
      height: 20,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.06)'
        : 'rgba(0, 0, 0, 0.05)',
    },

    // Breakdown Chips
    breakdownRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      paddingTop: 2,
    },
    categoryChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 7,
      paddingVertical: 3,
      borderRadius: 5,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.04)'
        : 'rgba(0, 0, 0, 0.03)',
    },
    categoryDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    categoryName: {
      fontSize: 10,
      fontWeight: '500',
      color: theme.colors.textSecondary,
    },
    categoryAmount: {
      fontSize: 10,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
  });
