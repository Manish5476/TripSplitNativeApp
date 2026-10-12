// components/ui/BudgetRing.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Circle,
  G,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from './Typography';
import { AmountDisplay } from './AmountDisplay';
import { safeFormatCurrency } from '../../utils/formatters';

import type { Theme } from '../../theme';

interface BudgetRingProps {
  spent: number;
  budget: number;
  size?: number;
  strokeWidth?: number;
  currency?: string;
  label?: string;
  showPercentage?: boolean;
}

export function BudgetRing({
  spent,
  budget,
  size = 120,
  strokeWidth = 10,
  currency = 'INR',
  label = 'Budget',
  showPercentage = true,
}: BudgetRingProps) {
  const theme = useTheme();

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const isOverBudget = spent > budget;
  const displayPercentage = Math.min(percentage, 100);
  const remaining = Math.max(budget - spent, 0);

  // Determine colors based on percentage
  let statusColor: string;
  let gradientStart: string;
  let gradientEnd: string;

  if (percentage > 90) {
    statusColor = theme.colors.danger;
    gradientStart = theme.colors.danger;
    gradientEnd = theme.colors.dangerDark || theme.colors.danger;
  } else if (percentage > 70) {
    statusColor = theme.colors.warning;
    gradientStart = theme.colors.warning;
    gradientEnd = theme.colors.warningDark || theme.colors.warning;
  } else if (percentage > 40) {
    statusColor = theme.colors.primary;
    gradientStart = theme.colors.primary;
    gradientEnd = theme.colors.primaryDark || theme.colors.primary;
  } else {
    statusColor = theme.colors.success;
    gradientStart = theme.colors.success;
    gradientEnd = theme.colors.successDark || theme.colors.success;
  }

  const bgColor = theme.colors.borderLight;

  return (
    <View style={[ringStyles(theme).container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Defs>
          <SvgLinearGradient
            id={`budget-grad-${size}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor={gradientStart} />
            <Stop offset="100%" stopColor={gradientEnd} />
          </SvgLinearGradient>
        </Defs>

        {/* Background Circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={bgColor}
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Glow Effect */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius + 4}
          stroke={gradientStart}
          strokeWidth={strokeWidth + 8}
          fill="none"
          opacity={0.08}
        />

        {/* Progress Circle */}
        <G rotation="-90" originX={size / 2} originY={size / 2}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={`url(#budget-grad-${size})`}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </G>

        {/* Over Budget Indicator */}
        {isOverBudget && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius + 6}
            stroke={theme.colors.danger}
            strokeWidth={2}
            fill="none"
            strokeDasharray="4 4"
            opacity={0.5}
          />
        )}
      </Svg>

      {/* Center Content */}
      <View style={ringStyles(theme).center}>
        <AmountDisplay
          amount={spent}
          currency={currency}
          size="sm"
          compact
          variant={
            isOverBudget ? 'negative' : percentage > 70 ? 'neutral' : 'default'
          }
        />

        <Typography
          variant="caption"
          weight="semibold"
          color="textSecondary"
          align="center"
          style={{
            textTransform: 'uppercase',
            letterSpacing: 0.5,
            marginTop: 2,
          }}
        >
          {label}
        </Typography>

        {showPercentage && (
          <Typography
            variant="caption"
            weight="bold"
            color={isOverBudget ? 'danger' : 'textTertiary'}
            align="center"
            style={{ marginTop: 2 }}
          >
            {isOverBudget ? '⚠️ ' : ''}
            {displayPercentage.toFixed(0)}%
          </Typography>
        )}

        {isOverBudget ? (
          <Typography
            variant="caption"
            weight="semibold"
            color="danger"
            align="center"
            style={{ marginTop: 1 }}
          >
            Over by {safeFormatCurrency(Math.abs(remaining))}
          </Typography>
        ) : (
          <Typography
            variant="caption"
            weight="semibold"
            color="success"
            align="center"
            style={{ marginTop: 1 }}
          >
            {safeFormatCurrency(remaining)} left
          </Typography>
        )}
      </View>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────
function ringStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    center: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: 4,
    },
  });
}
