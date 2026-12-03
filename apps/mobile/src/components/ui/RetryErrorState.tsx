import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Card } from './Card';
import { Button } from './Button';
import AppIcon from '../common/AppIcon';
import { stripInternalErrorTraces } from '../../utils/error';

export interface RetryErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  retryLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Consistent network/API failure card with Retry action so errors never fail silently.
 */
export function RetryErrorState({
  title = 'Unable to load data',
  message = 'Check your connection and try again.',
  onRetry,
  isRetrying = false,
  retryLabel = 'Try Again',
  style,
}: RetryErrorStateProps) {
  const theme = useTheme();

  return (
    <Card
      variant="outlined"
      padding={24}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
        style,
      ]}
    >
      <View style={styles.content}>
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: theme.colors.surfaceMuted,
              borderColor: theme.colors.borderLight,
            },
          ]}
        >
          <AppIcon
            name="alert-circle"
            size={28}
            color={theme.colors.negative}
          />
        </View>

        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          {title}
        </Text>
        <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
          {stripInternalErrorTraces(message) ||
            'Check your connection and try again.'}
        </Text>

        {onRetry ? (
          <Button
            title={isRetrying ? 'Retrying...' : retryLabel}
            variant="primary"
            size="md"
            loading={isRetrying}
            onPress={onRetry}
            style={{ marginTop: 8, minWidth: 160, borderRadius: 9999 }}
          />
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: 24,
  },
  content: {
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    maxWidth: 320,
  },
});
