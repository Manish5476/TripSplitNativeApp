// src/components/trips/planner/PlannerProgressCard.tsx
import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider';
import AppIcon from '../../common/AppIcon';
import type { Theme } from '../../../theme';

interface PlannerProgressCardProps {
  planningProgress: number;
  bookingsCount: number;
  bookingsTotal: number;
  packingProgress: number;
  tasksCompleted: number;
  tasksTotal: number;
}

export function PlannerProgressCard({
  planningProgress,
  bookingsCount,
  bookingsTotal,
  packingProgress,
  tasksCompleted,
  tasksTotal,
}: PlannerProgressCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const effectiveBookingsTotal = bookingsTotal || Math.max(bookingsCount, 4);
  const effectiveTasksTotal = tasksTotal || Math.max(tasksCompleted, 1);
  const safeProgress = Math.min(Math.round(planningProgress), 100);

  return (
    <View style={styles.cardContainer}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <View style={styles.iconBadge}>
            <AppIcon
              name="bar-chart-2"
              size={13}
              color={theme.colors.primary}
            />
          </View>
          <Text style={styles.cardTitle}>Trip Readiness</Text>
        </View>
        <Text style={styles.progressPercent}>{safeProgress}%</Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.max(safeProgress, 2)}%` },
          ]}
        />
      </View>

      {/* Mini Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>BOOKINGS</Text>
          <Text style={styles.statValue}>
            {bookingsCount}
            <Text style={styles.statTotal}> / {effectiveBookingsTotal}</Text>
          </Text>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statItem}>
          <Text style={styles.statLabel}>PACKING</Text>
          <Text style={styles.statValue}>{packingProgress}%</Text>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statItem}>
          <Text style={styles.statLabel}>TASKS</Text>
          <Text style={styles.statValue}>
            {tasksCompleted}
            <Text style={styles.statTotal}> / {effectiveTasksTotal}</Text>
          </Text>
        </View>
      </View>
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    cardContainer: {
      backgroundColor: theme.colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(0, 0, 0, 0.06)',
      padding: 13,
      gap: 10,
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
      gap: 8,
    },
    iconBadge: {
      width: 26,
      height: 26,
      borderRadius: 7,
      backgroundColor: `${theme.colors.primary}12`,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    progressPercent: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.primary,
    },
    progressTrack: {
      height: 5,
      borderRadius: 2.5,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.06)'
        : 'rgba(0, 0, 0, 0.05)',
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 2.5,
      backgroundColor: theme.colors.primary,
    },
    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 2,
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
      gap: 2,
    },
    statLabel: {
      fontSize: 9,
      fontWeight: '700',
      color: theme.colors.textTertiary,
      letterSpacing: 0.4,
    },
    statValue: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    statTotal: {
      fontSize: 10,
      fontWeight: '500',
      color: theme.colors.textTertiary,
    },
    statDivider: {
      width: 1,
      height: 16,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.06)'
        : 'rgba(0, 0, 0, 0.05)',
    },
  });
