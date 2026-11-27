import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import AppIcon from '../common/AppIcon';

export interface ChecklistRowProps {
  label: string;
  subtitle?: string;
  completed?: boolean;
  actionLabel?: string;
  onPress?: () => void;
  showDivider?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Accessible actionable row for onboarding, profile completeness, and account settings.
 */
export function ChecklistRow({
  label,
  subtitle,
  completed = false,
  actionLabel,
  onPress,
  showDivider = false,
  style,
}: ChecklistRowProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.row,
        showDivider && {
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.border,
        },
        pressed && onPress && { opacity: 0.72 },
        style,
      ]}
    >
      <View
        style={[
          styles.statusIcon,
          {
            backgroundColor: completed
              ? `${theme.colors.positive}18`
              : theme.isDark
                ? theme.colors.surfaceElevated
                : theme.colors.surfaceMuted,
            borderColor: completed
              ? theme.colors.positive
              : theme.colors.borderStrong,
          },
        ]}
      >
        <AppIcon
          name={completed ? 'check' : 'plus'}
          size={13}
          color={completed ? theme.colors.positive : theme.colors.textSecondary}
        />
      </View>

      <View style={styles.textCol}>
        <Text
          style={[
            styles.label,
            {
              color: completed
                ? theme.colors.textSecondary
                : theme.colors.textPrimary,
            },
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
        {subtitle ? (
          <Text
            style={[styles.subtitle, { color: theme.colors.textTertiary }]}
            numberOfLines={2}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      {onPress && (
        <View style={styles.rightCluster}>
          {actionLabel ? (
            <Text style={[styles.actionLabel, { color: theme.colors.accent }]}>
              {actionLabel}
            </Text>
          ) : null}
          <AppIcon
            name="chevron-right"
            size={16}
            color={theme.colors.textTertiary}
          />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingVertical: 10,
    gap: 12,
  },
  statusIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 16,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
});
