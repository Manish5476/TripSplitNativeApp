// src/components/ui/Badge.tsx
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from './Typography';

// Added 'info', 'sponsored', 'verified' and explicitly typed the union
export type BadgeVariant =
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral'
  | 'accent'
  | 'info'
  | 'sponsored'
  | 'verified';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
}

export function Badge({ label, variant = 'neutral', style }: BadgeProps) {
  const theme = useTheme();

  // Mapping strictly to your theme colors
  const colorMap: Record<BadgeVariant, { bg: string; text: string }> = {
    primary: { bg: theme.colors.primaryBg, text: theme.colors.primary },
    success: { bg: theme.colors.successBg, text: theme.colors.success },
    warning: { bg: theme.colors.warningBg, text: theme.colors.warning },
    danger: { bg: theme.colors.dangerBg, text: theme.colors.danger },
    accent: { bg: `${theme.colors.accent}20`, text: theme.colors.accent },
    // Added Info variant
    info: { bg: theme.colors.infoBg, text: theme.colors.info },
    // Fixed Neutral to use the proper textTertiary color instead of hardcoded
    neutral: {
      bg: theme.colors.surfaceElevated,
      text: theme.colors.textSecondary,
    },
    sponsored: {
      bg: theme.isDark ? 'rgba(245, 158, 11, 0.14)' : '#FEF3C7',
      text: theme.colors.warning,
    },
    verified: {
      bg: theme.isDark ? 'rgba(16, 185, 129, 0.14)' : '#D1FAE5',
      text: theme.colors.positive,
    },
  };

  const { bg, text } = colorMap[variant];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: bg,
          borderRadius: theme.borderRadius.md,
          borderWidth: variant === 'neutral' ? 1 : 0,
          borderColor: theme.colors.border,
          paddingHorizontal: theme.spacing['2'],
          paddingVertical: theme.spacing['1'],
        },
        style,
      ]}
    >
      <Typography
        variant="caption"
        weight="bold"
        style={{ color: text, textTransform: 'uppercase', letterSpacing: 0.5 }}
      >
        {label}
      </Typography>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
