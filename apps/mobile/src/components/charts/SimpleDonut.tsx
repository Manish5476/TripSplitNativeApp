// components/charts/SimpleDonut.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import AppIcon from '../common/AppIcon';

import type { Theme } from '../../theme';

interface DonutData {
  label: string;
  value: number;
  color: string;
  percentage: number;
}

interface SimpleDonutProps {
  data: DonutData[];
  size?: number;
  totalLabel?: string;
  totalValue?: string;
  showLegend?: boolean;
}

export function SimpleDonut({
  data,
  size = 160,
  totalLabel = 'Total',
  totalValue = '0',
  showLegend = true,
}: SimpleDonutProps) {
  const theme = useTheme();
  const segments = data.slice(0, 5);
  const hasData = segments.length > 0 && segments.some(s => s.value > 0);

  if (!hasData) {
    return (
      <View style={donutStyles(theme).container}>
        <View
          style={[
            donutStyles(theme).emptyContainer,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <AppIcon
            name="pie-chart"
            size={32}
            color={theme.colors.textTertiary}
          />
          <Typography
            variant="caption"
            weight="medium"
            color="textSecondary"
            align="center"
          >
            No data available
          </Typography>
        </View>
      </View>
    );
  }

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <View style={donutStyles(theme).container}>
      {/* Center Label */}
      <View
        style={[
          donutStyles(theme).center,
          {
            width: size * 0.45,
            height: size * 0.45,
            borderRadius: (size * 0.45) / 2,
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.borderLight,
          },
          theme.shadows.md,
        ]}
      >
        <Typography
          variant="body"
          weight="extrabold"
          color="textPrimary"
          align="center"
        >
          {totalValue}
        </Typography>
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
          {totalLabel}
        </Typography>
      </View>

      {/* Segments Bar */}
      <View style={[donutStyles(theme).segmentsContainer, { width: size }]}>
        {segments.map((item, index) => {
          const segmentWidth = total > 0 ? (item.value / total) * size : 0;
          const isLast = index === segments.length - 1;

          return (
            <View
              key={index}
              style={[
                donutStyles(theme).segment,
                {
                  width: Math.max(segmentWidth, 4),
                  backgroundColor: item.color,
                  borderTopLeftRadius: index === 0 ? 10 : 0,
                  borderBottomLeftRadius: index === 0 ? 10 : 0,
                  borderTopRightRadius: isLast ? 10 : 0,
                  borderBottomRightRadius: isLast ? 10 : 0,
                  marginRight: isLast ? 0 : 2,
                },
              ]}
            />
          );
        })}
      </View>

      {/* Legend */}
      {showLegend && (
        <View style={donutStyles(theme).legend}>
          {segments.map((item, index) => (
            <View key={index} style={donutStyles(theme).legendItem}>
              <View
                style={[
                  donutStyles(theme).legendDot,
                  { backgroundColor: item.color },
                ]}
              />
              <Typography
                variant="caption"
                weight="medium"
                color="textSecondary"
                numberOfLines={1}
                style={{ flex: 1 }}
              >
                {item.label}
              </Typography>
              <Typography variant="caption" weight="bold" color="textPrimary">
                {item.percentage}%
              </Typography>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function donutStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      alignItems: 'center',
      paddingVertical: 20,
    },
    center: {
      alignItems: 'center',
      justifyContent: 'center',
      position: 'absolute',
      top: 20,
      zIndex: 10,
      borderWidth: 1,
      padding: 8,
    },
    segmentsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
    },
    segment: {
      height: 20,
      minWidth: 4,
    },
    legend: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 10,
      marginTop: 16,
      paddingHorizontal: 8,
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minWidth: 80,
    },
    legendDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderStyle: 'dashed',
      gap: 8,
    },
  });
}
