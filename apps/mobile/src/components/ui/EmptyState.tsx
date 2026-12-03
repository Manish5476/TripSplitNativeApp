import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from './Typography';
import { Button } from './Button';
import { Card } from './Card';
import AppIcon from '../common/AppIcon';

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  iconColor?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  iconColor,
}: EmptyStateProps) {
  const theme = useTheme();
  const color = iconColor || theme.colors.accent;

  // Detect if icon is an emoji or a Lucide icon identifier
  const isEmoji =
    icon &&
    (icon.length <= 4 || /[\u{1F300}-\u{1F9FF}]/u.test(icon)) &&
    !icon.includes('-') &&
    !/^[a-zA-Z]+$/.test(icon);

  return (
    <View style={styles.outerContainer}>
      <Card
        variant="outlined"
        padding={28}
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <View style={styles.content}>
          {/* Icon Halo */}
          <View
            style={[
              styles.iconContainer,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: iconColor
                  ? `${color}35`
                  : theme.colors.borderLight,
              },
            ]}
          >
            {isEmoji ? (
              <Typography
                variant="display"
                style={{ fontSize: 40, lineHeight: 48 }}
              >
                {icon}
              </Typography>
            ) : (
              <AppIcon name={icon as any} size={36} color={color} />
            )}
          </View>

          {/* Text Section */}
          <View style={styles.textSection}>
            <Typography
              variant="h3"
              weight="bold"
              color="textPrimary"
              align="center"
            >
              {title}
            </Typography>
            <Typography
              variant="body"
              color="textSecondary"
              align="center"
              style={{ maxWidth: 340, lineHeight: 20 }}
            >
              {description}
            </Typography>
          </View>

          {/* Actions */}
          {(actionLabel || secondaryActionLabel) && (
            <View style={styles.actionsWrap}>
              {actionLabel && onAction && (
                <Button
                  title={actionLabel}
                  variant="primary"
                  size="md"
                  onPress={onAction}
                  style={{ minWidth: 160, borderRadius: 9999 }}
                />
              )}

              {secondaryActionLabel && onSecondaryAction && (
                <Button
                  title={secondaryActionLabel}
                  variant="secondary"
                  size="md"
                  onPress={onSecondaryAction}
                  style={{ minWidth: 140, borderRadius: 9999 }}
                />
              )}
            </View>
          )}
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    borderWidth: 1,
  },
  content: {
    alignItems: 'center',
    gap: 16,
    maxWidth: 420,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textSection: {
    gap: 6,
    alignItems: 'center',
  },
  actionsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
});
