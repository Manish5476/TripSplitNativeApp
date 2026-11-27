import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import AppIcon from '../common/AppIcon';

export type StatusChipVariant =
  | 'verified'
  | 'under_review'
  | 'needs_updates'
  | 'suspended'
  | 'open'
  | 'closed'
  | 'published'
  | 'draft'
  | 'paused'
  | 'neutral';

export interface StatusChipProps {
  label: string;
  variant?: StatusChipVariant;
  icon?: string;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}

/**
 * Single status chip using solid bordered surfaces and theme semantic colors.
 */
export function StatusChip({
  label,
  variant = 'neutral',
  icon,
  size = 'sm',
  style,
}: StatusChipProps) {
  const theme = useTheme();

  const colorMap: Record<
    StatusChipVariant,
    { fg: string; border: string; bg: string }
  > = {
    verified: {
      fg: theme.colors.positive,
      border: `${theme.colors.positive}55`,
      bg: theme.isDark
        ? theme.colors.surfaceElevated
        : theme.colors.surfaceMuted,
    },
    published: {
      fg: theme.colors.positive,
      border: `${theme.colors.positive}55`,
      bg: theme.isDark
        ? theme.colors.surfaceElevated
        : theme.colors.surfaceMuted,
    },
    open: {
      fg: theme.colors.positive,
      border: `${theme.colors.positive}55`,
      bg: theme.isDark
        ? theme.colors.surfaceElevated
        : theme.colors.surfaceMuted,
    },
    under_review: {
      fg: theme.colors.warning,
      border: `${theme.colors.warning}55`,
      bg: theme.isDark
        ? theme.colors.surfaceElevated
        : theme.colors.surfaceMuted,
    },
    paused: {
      fg: theme.colors.warning,
      border: `${theme.colors.warning}55`,
      bg: theme.isDark
        ? theme.colors.surfaceElevated
        : theme.colors.surfaceMuted,
    },
    needs_updates: {
      fg: theme.colors.negative,
      border: `${theme.colors.negative}55`,
      bg: theme.isDark
        ? theme.colors.surfaceElevated
        : theme.colors.surfaceMuted,
    },
    suspended: {
      fg: theme.colors.negative,
      border: `${theme.colors.negative}55`,
      bg: theme.isDark
        ? theme.colors.surfaceElevated
        : theme.colors.surfaceMuted,
    },
    closed: {
      fg: theme.colors.textSecondary,
      border: theme.colors.borderStrong,
      bg: theme.isDark
        ? theme.colors.surfaceElevated
        : theme.colors.surfaceMuted,
    },
    draft: {
      fg: theme.colors.textSecondary,
      border: theme.colors.borderStrong,
      bg: theme.isDark
        ? theme.colors.surfaceElevated
        : theme.colors.surfaceMuted,
    },
    neutral: {
      fg: theme.colors.accent,
      border: theme.colors.border,
      bg: theme.isDark
        ? theme.colors.surfaceElevated
        : theme.colors.surfaceMuted,
    },
  };

  const palette = colorMap[variant] || colorMap.neutral;

  return (
    <View
      style={[
        styles.pill,
        size === 'md' && styles.pillMd,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
        style,
      ]}
    >
      {icon ? (
        <AppIcon
          name={icon as any}
          size={size === 'md' ? 13 : 11}
          color={palette.fg}
        />
      ) : (
        <View style={[styles.dot, { backgroundColor: palette.fg }]} />
      )}
      <Text
        style={[
          styles.label,
          size === 'md' && styles.labelMd,
          { color: palette.fg },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillMd: {
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
  },
  labelMd: {
    fontSize: 12,
  },
});
