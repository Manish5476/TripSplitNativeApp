import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card } from '../ui/Card';
import AppIcon from '../common/AppIcon';
import { useTheme } from '../../providers/ThemeProvider';
import { Theme } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { formatCompactCurrency } from '../../formatters/currency';

interface ExpenseSummaryProps {
  netBalance: number;
  totalOwed: number;
  totalLent: number;
  totalSpent: number;
  pendingCount: number;
}

export function ExpenseSummary({
  netBalance,
  totalOwed,
  totalLent,
  totalSpent,
  pendingCount,
}: ExpenseSummaryProps) {
  const { isDesktop } = useResponsive();
  const theme = useTheme();
  const styles = React.useMemo(() => getStyles(theme), [theme]);

  return (
    <View
      style={isDesktop ? styles.desktopSummaryRow : styles.mobileSummaryRow}
    >
      {/* Primary KPI Card: Balances */}
      <Animated.View
        entering={FadeInDown.duration(600).springify()}
        style={isDesktop ? styles.flexCard : undefined}
      >
        <Card variant="outlined" padding={16} style={styles.primaryGlassCard}>
          <View style={styles.netBalanceRow}>
            <View>
              <Text
                style={[
                  styles.netBalanceLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                NET BALANCE
              </Text>
              <Text
                style={[
                  styles.netBalanceValue,
                  {
                    color:
                      netBalance >= 0
                        ? theme.colors.positive
                        : theme.colors.negative,
                  },
                ]}
              >
                {netBalance >= 0 ? '+' : '-'}
                {formatCompactCurrency(Math.abs(netBalance))}
              </Text>
            </View>
            <View
              style={[
                styles.netBalanceIconBox,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <AppIcon
                name={netBalance >= 0 ? 'trending-up' : 'trending-down'}
                size={20}
                color={
                  netBalance >= 0
                    ? theme.colors.positive
                    : theme.colors.negative
                }
              />
            </View>
          </View>

          <View
            style={[styles.divider, { backgroundColor: theme.colors.border }]}
          />

          <View style={styles.splitMetricsRow}>
            <View style={styles.splitMetricItem}>
              <View style={styles.splitMetricHeader}>
                <View
                  style={[
                    styles.metricDot,
                    { backgroundColor: theme.colors.success },
                  ]}
                />
                <Text
                  style={[
                    styles.splitMetricLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  OWED TO YOU
                </Text>
              </View>
              <Text
                style={[
                  styles.splitMetricValue,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {formatCompactCurrency(totalLent)}
              </Text>
            </View>

            <View
              style={[
                styles.verticalDivider,
                { backgroundColor: theme.glass.borderTopColor },
              ]}
            />

            <View style={styles.splitMetricItem}>
              <View style={styles.splitMetricHeader}>
                <View
                  style={[
                    styles.metricDot,
                    { backgroundColor: theme.colors.danger },
                  ]}
                />
                <Text
                  style={[
                    styles.splitMetricLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  YOU OWE
                </Text>
              </View>
              <Text
                style={[
                  styles.splitMetricValue,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {formatCompactCurrency(totalOwed)}
              </Text>
            </View>
          </View>
        </Card>
      </Animated.View>

      {/* Secondary Stats Group */}
      <Animated.View
        entering={FadeInDown.delay(100).duration(600).springify()}
        style={isDesktop ? styles.flexCard : undefined}
      >
        <View style={styles.secondaryGrid}>
          <Card
            variant="outlined"
            padding={14}
            style={styles.secondaryGlassCard}
          >
            <View style={styles.statContent}>
              <View
                style={[
                  styles.statIconBox,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <AppIcon
                  name="credit-card"
                  size={16}
                  color={theme.colors.accent}
                />
              </View>
              <View>
                <Text
                  style={[
                    styles.statValue,
                    { color: theme.colors.textPrimary },
                  ]}
                >
                  {formatCompactCurrency(totalSpent)}
                </Text>
                <Text
                  style={[
                    styles.statLabel,
                    { color: theme.colors.textTertiary },
                  ]}
                >
                  TOTAL SPENT
                </Text>
              </View>
            </View>
          </Card>

          <Card
            variant="outlined"
            padding={14}
            style={styles.secondaryGlassCard}
          >
            <View style={styles.statContent}>
              <View
                style={[
                  styles.statIconBox,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <AppIcon name="clock" size={16} color={theme.colors.warning} />
              </View>
              <View>
                <Text
                  style={[
                    styles.statValue,
                    { color: theme.colors.textPrimary },
                  ]}
                >
                  {pendingCount}
                </Text>
                <Text
                  style={[
                    styles.statLabel,
                    { color: theme.colors.textTertiary },
                  ]}
                >
                  PENDING
                </Text>
              </View>
            </View>
          </Card>
        </View>
      </Animated.View>
    </View>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    desktopSummaryRow: {
      flexDirection: 'row',
      gap: 16,
      marginBottom: 16,
    },
    mobileSummaryRow: {
      flexDirection: 'column',
      gap: 12,
      marginBottom: 16,
    },
    flexCard: {
      flex: 1,
    },
    primaryGlassCard: {
      borderRadius: 20,
    },
    netBalanceRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    netBalanceLabel: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.2,
      marginBottom: 4,
    },
    netBalanceValue: {
      fontSize: 32,
      fontWeight: '900',
      letterSpacing: -1,
    },
    netBalanceIconBox: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    divider: {
      height: 1,
      marginVertical: 14,
    },
    splitMetricsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    splitMetricItem: {
      flex: 1,
    },
    splitMetricHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 4,
    },
    metricDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    splitMetricLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
    splitMetricValue: {
      fontSize: 18,
      fontWeight: '800',
    },
    verticalDivider: {
      width: 1,
      marginHorizontal: 16,
    },
    secondaryGrid: {
      flexDirection: 'row',
      gap: 12,
      flex: 1,
    },
    secondaryGlassCard: {
      flex: 1,
      borderRadius: 16,
      justifyContent: 'center',
    },
    statContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    statIconBox: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    statValue: {
      fontSize: 18,
      fontWeight: '900',
      letterSpacing: -0.5,
    },
    statLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.5,
      marginTop: 2,
    },
  });
