import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import { Card } from '../ui/Card';
import AppIcon from '../common/AppIcon';
import { BookingStatusHistoryEntry } from '../../types/local.types';
import {
  getBookingTimelineSteps,
  normalizeBookingStatusKey,
  TimelineStepItem,
} from '../../utils/bookingHelpers';

export { getBookingTimelineSteps, normalizeBookingStatusKey };
export type { TimelineStepItem };

function formatShortTimestamp(ts?: string): string | null {
  if (!ts) return null;
  try {
    const d = new Date(ts);
    if (isNaN(d.getTime())) return null;
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return null;
  }
}

interface BookingStatusTimelineProps {
  status?: string | null;
  statusHistory?: BookingStatusHistoryEntry[] | null;
  createdAt?: string | null;
  expiresAt?: string | null;
  reason?: string | null;
}

export function BookingStatusTimeline({
  status,
  statusHistory,
  createdAt,
  expiresAt,
  reason,
}: BookingStatusTimelineProps) {
  const theme = useTheme();
  const currentStatus = normalizeBookingStatusKey(status);

  const steps = useMemo(
    () => getBookingTimelineSteps(status, statusHistory, createdAt, reason),
    [status, statusHistory, createdAt, reason],
  );

  return (
    <Card variant="outlined" padding={16} style={styles.card}>
      <View style={styles.headerRow}>
        <AppIcon name="clock" size={16} color={theme.colors.accent} />
        <Typography
          variant="body"
          weight="bold"
          style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
        >
          Booking Timeline
        </Typography>
        {currentStatus === 'pending' && expiresAt ? (
          <Typography
            variant="caption"
            style={{ color: theme.colors.warning, marginLeft: 'auto' }}
          >
            Expires {formatShortTimestamp(expiresAt) || 'soon'}
          </Typography>
        ) : null}
      </View>

      <View style={styles.timelineList}>
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const dotColor =
            step.state === 'completed'
              ? theme.colors.positive
              : step.state === 'current'
                ? theme.colors.accent
                : step.state === 'terminated'
                  ? theme.colors.negative
                  : theme.colors.border;

          const timeLabel = formatShortTimestamp(step.timestamp);

          return (
            <View key={step.key} style={styles.stepRow}>
              <View style={styles.railCol}>
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor:
                        step.state === 'upcoming' ? 'transparent' : dotColor,
                      borderColor: dotColor,
                    },
                  ]}
                >
                  {step.state === 'completed' ? (
                    <AppIcon
                      name="check"
                      size={10}
                      color={theme.colors.accentOn}
                    />
                  ) : step.state === 'terminated' ? (
                    <AppIcon name="x" size={10} color="#FFFFFF" />
                  ) : null}
                </View>
                {!isLast && (
                  <View
                    style={[
                      styles.line,
                      {
                        backgroundColor:
                          step.state === 'completed'
                            ? theme.colors.positive
                            : theme.colors.border,
                      },
                    ]}
                  />
                )}
              </View>

              <View style={[styles.textCol, !isLast && { paddingBottom: 14 }]}>
                <View style={styles.labelRow}>
                  <Typography
                    variant="body"
                    weight={step.state === 'upcoming' ? 'normal' : 'semibold'}
                    style={{
                      color:
                        step.state === 'terminated'
                          ? theme.colors.danger
                          : step.state === 'upcoming'
                            ? theme.colors.textTertiary
                            : theme.colors.textPrimary,
                      flex: 1,
                    }}
                  >
                    {step.label}
                  </Typography>
                  {timeLabel ? (
                    <Typography
                      variant="caption"
                      style={{ color: theme.colors.textTertiary }}
                    >
                      {timeLabel}
                    </Typography>
                  ) : null}
                </View>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary, marginTop: 2 }}
                >
                  {step.subtitle}
                </Typography>
              </View>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  timelineList: {
    paddingLeft: 2,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  railCol: {
    width: 22,
    alignItems: 'center',
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  line: {
    width: 2,
    flex: 1,
    minHeight: 16,
    marginVertical: 2,
  },
  textCol: {
    flex: 1,
    paddingLeft: 10,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
