import React, { useMemo } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useTheme } from '../../providers/ThemeProvider';
import { Card } from '../ui/Card';
import { Typography } from '../ui/Typography';
import { ProgressBar } from '../ui/ProgressBar';
import AppIcon from '../common/AppIcon';
import GlobalLoader from '../common/GlobalLoader';
import { useSpendingStreak } from '../../hooks/useFinance';
import type { Theme } from '../../theme';

interface FinanceStreakCardProps {
  limit?: number;
  style?: StyleProp<ViewStyle>;
}

export function FinanceStreakCard({
  limit = 100,
  style,
}: FinanceStreakCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const { data: streakInfo, isLoading } = useSpendingStreak();

  if (isLoading) {
    return (
      <Card
        variant="outlined"
        padding={16}
        style={[styles.loadingContainer, style]}
      >
        <View style={styles.loadingContent}>
          <GlobalLoader
            variant="inline"
            size="small"
            color={theme.colors.accent}
          />
          <Typography variant="caption" color="textTertiary">
            Calculating streak…
          </Typography>
        </View>
      </Card>
    );
  }

  const {
    currentStreak = 0,
    longestStreak = 0,
    isActive = false,
  } = streakInfo || {};

  const streakProgress = longestStreak > 0 ? currentStreak / longestStreak : 0;
  const flameColor = isActive
    ? theme.colors.accent
    : theme.colors.textSecondary;

  return (
    <Animated.View entering={FadeInDown.springify().damping(18)} style={style}>
      <Card variant="outlined" padding={16} style={styles.card}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <View
              style={[
                styles.iconWrapper,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: isActive
                    ? theme.colors.accent
                    : theme.colors.border,
                },
              ]}
            >
              <AppIcon name="flame" size={16} color={flameColor} />
            </View>
            <View>
              <Typography variant="bodySm" weight="bold" color="textPrimary">
                Spending Streak
              </Typography>
              <Typography variant="caption" color="textTertiary">
                {isActive ? 'Active streak' : 'No active streak'}
              </Typography>
            </View>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            {/* Current Streak */}
            <View style={styles.statColumn}>
              <Typography
                variant="h2"
                weight="extrabold"
                color={isActive ? 'warning' : 'textPrimary'}
                style={[
                  { letterSpacing: -0.5 },
                  isActive && { color: theme.colors.accent },
                ]}
              >
                {currentStreak}
              </Typography>
              <Typography
                variant="caption"
                weight="semibold"
                color="textSecondary"
                style={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
              >
                Current
              </Typography>
              <Typography variant="caption" color="textTertiary">
                {currentStreak === 1 ? 'day' : 'days'}
              </Typography>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Longest Streak */}
            <View style={styles.statColumn}>
              <Typography
                variant="h3"
                weight="extrabold"
                color="textPrimary"
                style={{ letterSpacing: -0.5 }}
              >
                {longestStreak}
              </Typography>
              <Typography
                variant="caption"
                weight="semibold"
                color="textSecondary"
                style={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
              >
                Longest
              </Typography>
              <Typography variant="caption" color="textTertiary">
                {longestStreak === 1 ? 'day' : 'days'}
              </Typography>
            </View>
          </View>

          {/* Progress Bar */}
          {longestStreak > 0 && (
            <View style={styles.progressContainer}>
              <View style={styles.progressHeader}>
                <Typography variant="caption" color="textTertiary">
                  Progress to beat record
                </Typography>
                <Typography
                  variant="caption"
                  weight="semibold"
                  color="textSecondary"
                >
                  {Math.min(Math.round(streakProgress * 100), 100)}%
                </Typography>
              </View>
              <ProgressBar
                progress={Math.min(streakProgress, 1)}
                height={5}
                variant={isActive ? 'accent' : 'default'}
              />
            </View>
          )}

          {/* Message */}
          <Typography variant="caption" color="textTertiary" align="center">
            {isActive
              ? `You're on fire! You've logged expenses for ${currentStreak} consecutive ${currentStreak === 1 ? 'day' : 'days'}.`
              : `Start a new streak today by logging an expense!`}
          </Typography>
        </View>
      </Card>
    </Animated.View>
  );
}

// ============================================================
// STYLES
// ============================================================

function createStyles(theme: Theme) {
  return StyleSheet.create({
    loadingContainer: {
      minHeight: 140,
      justifyContent: 'center',
    },
    loadingContent: {
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    card: {},
    content: {
      gap: 12,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    iconWrapper: {
      width: 34,
      height: 34,
      borderRadius: 10,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 4,
    },
    statColumn: {
      flex: 1,
      alignItems: 'center',
      gap: 2,
    },
    divider: {
      width: 1,
      height: 28,
      backgroundColor: theme.colors.border,
      marginHorizontal: 12,
    },
    progressContainer: {
      gap: 4,
    },
    progressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
  });
}
