// src/components/ui/StatCard.tsx
import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Card } from './Card';
import { InteractiveWrapper } from './InteractiveWrapper';
import AppIcon from '../common/AppIcon';
import { tabularNumbersStyle } from '@tripsplit/design-system';

interface StatCardProps {
  title: string;
  amount: number | string;
  currency?: string;
  subtitle?: string;
  trend?: { value: number; isPositive: boolean };
  icon?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
  onPress?: () => void;
  style?: ViewStyle;
}

function formatStatAmount(amount: number | string, currency?: string): string {
  if (typeof amount === 'string') return amount;
  const num = Number(amount) || 0;
  const isWhole = num % 1 === 0;
  const formatted = isWhole
    ? num.toLocaleString('en-IN')
    : num.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

  if (currency === 'INR' || currency === '₹' || currency === '\u20B9') {
    return `\u20B9${formatted}`;
  }
  if (currency && currency.trim().length > 0) {
    return `${currency} ${formatted}`;
  }
  return formatted;
}

export function StatCard({
  title,
  amount,
  currency = 'INR',
  subtitle,
  trend,
  icon = 'wallet',
  variant = 'default',
  onPress,
  style,
}: StatCardProps) {
  const theme = useTheme();
  const accentColor =
    variant === 'success'
      ? theme.colors.positive
      : variant === 'warning'
        ? theme.colors.warning
        : variant === 'danger'
          ? theme.colors.negative
          : theme.colors.accent;
  const displayValue = formatStatAmount(amount, currency);

  // Value text color
  let valueColor = theme.colors.textPrimary;
  if (variant === 'danger' && Number(amount) > 0)
    valueColor = theme.colors.negative;
  else if (variant === 'success' && Number(amount) > 0)
    valueColor = theme.colors.positive;
  else if (variant === 'warning' && Number(amount) > 0)
    valueColor = theme.colors.warning;

  const cardContent = (
    <Card
      variant="outlined"
      padding={0}
      style={[
        styles.card,
        {
          borderColor:
            variant === 'default' ? theme.colors.border : `${accentColor}35`,
        },
      ]}
    >
      <View style={styles.inner}>
        {/* Header Row: Icon Bubble + Title */}
        <View style={styles.header}>
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <AppIcon name={icon as any} size={15} color={accentColor} />
          </View>
          <Text
            style={[styles.title, { color: theme.colors.textSecondary }]}
            numberOfLines={2}
          >
            {title.toUpperCase()}
          </Text>
        </View>

        {/* Amount */}
        <View style={styles.amountWrap}>
          <Text
            style={[styles.amount, tabularNumbersStyle, { color: valueColor }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {displayValue}
          </Text>
        </View>

        {/* Footer: Subtitle / Trend */}
        <View style={styles.footer}>
          {subtitle ? (
            <Text
              style={[styles.subtitle, { color: theme.colors.textTertiary }]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : trend ? (
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}
            >
              <AppIcon
                name={trend.isPositive ? 'trending-up' : 'trending-down'}
                size={12}
                color={
                  trend.isPositive
                    ? theme.colors.positive
                    : theme.colors.negative
                }
              />
              <Text
                style={[
                  styles.trendText,
                  {
                    color: trend.isPositive
                      ? theme.colors.positive
                      : theme.colors.negative,
                  },
                ]}
              >
                {Math.abs(trend.value)}%
              </Text>
            </View>
          ) : (
            <Text
              style={[styles.subtitle, { color: theme.colors.textTertiary }]}
            >
              {' '}
            </Text>
          )}
        </View>
      </View>
    </Card>
  );

  return (
    <View style={[styles.wrapper, style]}>
      {onPress ? (
        <InteractiveWrapper onPress={onPress} hoverElevation>
          {cardContent}
        </InteractiveWrapper>
      ) : (
        cardContent
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    minWidth: 0,
  },
  card: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
  },
  inner: {
    padding: 14,
    minHeight: 112,
    justifyContent: 'space-between',
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBox: {
    width: 30,
    height: 30,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 10.5,
    lineHeight: 13.5,
    fontWeight: '700',
    letterSpacing: 0.4,
    flex: 1,
  },
  amountWrap: {
    justifyContent: 'center',
    marginVertical: 4,
  },
  amount: {
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
  },
  trendText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
