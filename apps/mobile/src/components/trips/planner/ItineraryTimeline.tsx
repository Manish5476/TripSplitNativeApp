// src/components/trips/planner/ItineraryTimeline.tsx
import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import Animated, {
  FadeInDown,
  FadeIn,
  LinearTransition,
} from 'react-native-reanimated';
import { format, isValid } from 'date-fns';
import { useTheme } from '../../../providers/ThemeProvider';
import { IItineraryDay } from '../../../types/travelPlan.types';
import AppIcon from '../../common/AppIcon';
import { haptics } from '../../../utils/haptics';
import type { Theme } from '../../../theme';

interface DayCardProps {
  day: IItineraryDay;
  index: number;
  isLast: boolean;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
}

function DayTimelineBlock({
  day,
  index,
  isLast,
  onEdit,
  onDelete,
}: DayCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [expanded, setExpanded] = useState(true);

  const toggleExpand = () => {
    haptics.light();
    setExpanded(!expanded);
  };

  // Day formatting
  const rawDay = String(day.day || index + 1);
  const dayNumber = rawDay.replace(/[^0-9]/g, '') || String(index + 1);

  let weekdayStr = '';
  let dateFormatted = 'Date pending';

  if (day.date) {
    const parsedDate = new Date(day.date);
    if (isValid(parsedDate)) {
      weekdayStr = format(parsedDate, 'EEEE').toUpperCase();
      dateFormatted = format(parsedDate, 'MMM d, yyyy');
    } else {
      dateFormatted = String(day.date);
    }
  }

  const hasContent = Boolean(
    day.accommodation ||
    day.transport ||
    day.notes ||
    (day.meals && Object.keys(day.meals).length > 0),
  );

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 40).springify()}
      layout={LinearTransition.springify()}
      style={styles.dayBlockWrapper}
    >
      {/* ── Day Header Bar ── */}
      <View style={styles.dayHeaderBar}>
        <Pressable
          onPress={toggleExpand}
          style={({ pressed }) => [
            styles.dayHeaderMain,
            pressed && { opacity: 0.8 },
          ]}
        >
          <View style={styles.dayNumberPill}>
            <Text style={styles.dayNumberText}>D{dayNumber}</Text>
          </View>

          <View style={styles.dayInfoColumn}>
            <View style={styles.dayDateRow}>
              {weekdayStr ? (
                <Text style={styles.weekdayText}>{weekdayStr} · </Text>
              ) : null}
              <Text style={styles.dateText}>{dateFormatted}</Text>
            </View>
            <View style={styles.destinationRow}>
              <AppIcon name="map-pin" size={12} color={theme.colors.primary} />
              <Text style={styles.destinationText} numberOfLines={1}>
                {day.destination || 'Destination to be planned'}
              </Text>
            </View>
          </View>
        </Pressable>

        {/* Day Header Actions */}
        <View style={styles.dayActionsRow}>
          <Pressable
            onPress={e => {
              e.stopPropagation();
              haptics.light();
              onEdit(index);
            }}
            style={({ pressed }) => [
              styles.miniActionButton,
              pressed && styles.buttonPressed,
            ]}
            hitSlop={8}
            accessibilityLabel="Edit Day"
          >
            <AppIcon
              name="edit-2"
              size={13}
              color={theme.colors.textSecondary}
            />
          </Pressable>

          <Pressable
            onPress={e => {
              e.stopPropagation();
              haptics.light();
              onDelete(index);
            }}
            style={({ pressed }) => [
              styles.miniActionButton,
              styles.deleteActionButton,
              pressed && styles.buttonPressed,
            ]}
            hitSlop={8}
            accessibilityLabel="Delete Day"
          >
            <AppIcon name="trash-2" size={13} color={theme.colors.danger} />
          </Pressable>

          <Pressable
            onPress={toggleExpand}
            style={({ pressed }) => [
              styles.miniActionButton,
              pressed && styles.buttonPressed,
            ]}
            hitSlop={8}
          >
            <AppIcon
              name={expanded ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={theme.colors.textTertiary}
            />
          </Pressable>
        </View>
      </View>

      {/* ── Timeline Activities Stream ── */}
      {expanded && (
        <Animated.View
          entering={FadeIn.duration(150)}
          style={styles.timelineBody}
        >
          {/* Stay / Accommodation Row */}
          {day.accommodation ? (
            <View style={styles.timelineItemRow}>
              <View style={styles.timeColumn}>
                <Text style={styles.timeText}>STAY</Text>
              </View>
              <View style={styles.markerColumn}>
                <View
                  style={[styles.markerDot, { backgroundColor: '#3B82F6' }]}
                />
                <View style={styles.markerLine} />
              </View>
              <View style={styles.eventCard}>
                <View style={styles.eventCardHeader}>
                  <View
                    style={[
                      styles.eventBadge,
                      { backgroundColor: 'rgba(59, 130, 246, 0.08)' },
                    ]}
                  >
                    <AppIcon name="home" size={11} color="#3B82F6" />
                    <Text
                      style={[styles.eventBadgeLabel, { color: '#3B82F6' }]}
                    >
                      ACCOMMODATION
                    </Text>
                  </View>
                </View>
                <Text style={styles.eventTitle} numberOfLines={2}>
                  {day.accommodation}
                </Text>
              </View>
            </View>
          ) : null}

          {/* Transport / Commute Row */}
          {day.transport ? (
            <View style={styles.timelineItemRow}>
              <View style={styles.timeColumn}>
                <Text style={styles.timeText}>TRANSIT</Text>
              </View>
              <View style={styles.markerColumn}>
                <View
                  style={[styles.markerDot, { backgroundColor: '#10B981' }]}
                />
                <View style={styles.markerLine} />
              </View>
              <View style={styles.eventCard}>
                <View style={styles.eventCardHeader}>
                  <View
                    style={[
                      styles.eventBadge,
                      { backgroundColor: 'rgba(16, 185, 129, 0.08)' },
                    ]}
                  >
                    <AppIcon name="navigation" size={11} color="#10B981" />
                    <Text
                      style={[styles.eventBadgeLabel, { color: '#10B981' }]}
                    >
                      TRANSPORT
                    </Text>
                  </View>
                </View>
                <Text style={styles.eventTitle} numberOfLines={2}>
                  {day.transport}
                </Text>
              </View>
            </View>
          ) : null}

          {/* Notes & Activities Row */}
          {day.notes ? (
            <View style={styles.timelineItemRow}>
              <View style={styles.timeColumn}>
                <Text style={styles.timeText}>ACTIVITY</Text>
              </View>
              <View style={styles.markerColumn}>
                <View
                  style={[styles.markerDot, { backgroundColor: '#F59E0B' }]}
                />
                {!isLast && <View style={styles.markerLine} />}
              </View>
              <View style={styles.eventCard}>
                <View style={styles.eventCardHeader}>
                  <View
                    style={[
                      styles.eventBadge,
                      { backgroundColor: 'rgba(245, 158, 11, 0.08)' },
                    ]}
                  >
                    <AppIcon name="compass" size={11} color="#F59E0B" />
                    <Text
                      style={[styles.eventBadgeLabel, { color: '#F59E0B' }]}
                    >
                      SCHEDULE & NOTES
                    </Text>
                  </View>
                </View>
                <Text style={styles.eventNotesText}>{day.notes}</Text>
              </View>
            </View>
          ) : null}

          {/* Empty Day Prompt */}
          {!hasContent && (
            <Pressable
              onPress={() => onEdit(index)}
              style={({ pressed }) => [
                styles.emptyDayRow,
                pressed && styles.buttonPressed,
              ]}
            >
              <AppIcon name="plus" size={13} color={theme.colors.primary} />
              <Text style={styles.emptyDayText}>
                Add stay, transport, or planned stops for Day {dayNumber}
              </Text>
            </Pressable>
          )}
        </Animated.View>
      )}
    </Animated.View>
  );
}

export function ItineraryTimeline({
  days,
  onEdit,
  onDelete,
  onAddDay,
}: {
  days: IItineraryDay[];
  onEdit: (i: number) => void;
  onDelete: (i: number) => void;
  onAddDay?: () => void;
}) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (!days || days.length === 0) {
    return (
      <View style={styles.emptyFeedContainer}>
        <View style={styles.emptyIconAura}>
          <AppIcon name="calendar" size={20} color={theme.colors.primary} />
        </View>
        <Text style={styles.emptyFeedTitle}>Your Day is Open</Text>
        <Text style={styles.emptyFeedSubtitle}>
          Plan your daily stops, reservations, meals, and route details.
        </Text>
        {onAddDay ? (
          <Pressable
            onPress={onAddDay}
            style={({ pressed }) => [
              styles.emptyAddBtn,
              pressed && styles.buttonPressed,
            ]}
          >
            <AppIcon name="plus" size={14} color="#FFFFFF" />
            <Text style={styles.emptyAddBtnText}>Add Day 1</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.timelineFeedContainer}>
      {days.map((day, idx) => (
        <DayTimelineBlock
          key={day._id || `day-${idx}`}
          day={day}
          index={idx}
          isLast={idx === days.length - 1}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    timelineFeedContainer: {
      gap: 12,
      width: '100%',
    },
    dayBlockWrapper: {
      backgroundColor: theme.colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(0, 0, 0, 0.06)',
      overflow: 'hidden',
      ...Platform.select({
        web: {
          boxShadow: theme.isDark
            ? '0 1px 3px rgba(0,0,0,0.2)'
            : '0 1px 2px rgba(0,0,0,0.03)',
        } as any,
        default: {},
      }),
    },

    // Day Header
    dayHeaderBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 11,
      borderBottomWidth: 1,
      borderBottomColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.05)'
        : 'rgba(0, 0, 0, 0.04)',
    },
    dayHeaderMain: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
    },
    dayNumberPill: {
      paddingHorizontal: 7,
      paddingVertical: 3,
      borderRadius: 6,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(0, 0, 0, 0.06)',
    },
    dayNumberText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      letterSpacing: 0.3,
    },
    dayInfoColumn: {
      flex: 1,
      gap: 2,
    },
    dayDateRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    weekdayText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      letterSpacing: 0.2,
    },
    dateText: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.colors.textSecondary,
    },
    destinationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    destinationText: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.colors.textSecondary,
    },

    // Actions
    dayActionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    miniActionButton: {
      width: 28,
      height: 28,
      borderRadius: 7,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.05)'
        : 'rgba(0, 0, 0, 0.03)',
    },
    deleteActionButton: {
      backgroundColor: theme.isDark ? 'rgba(239, 68, 68, 0.12)' : '#FEE2E2',
    },
    buttonPressed: {
      opacity: 0.7,
      transform: [{ scale: 0.96 }],
    },

    // Timeline Stream
    timelineBody: {
      paddingHorizontal: 14,
      paddingTop: 10,
      paddingBottom: 8,
      gap: 10,
    },
    timelineItemRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    timeColumn: {
      width: 58,
      paddingTop: 3,
    },
    timeText: {
      fontSize: 10,
      fontWeight: '700',
      color: theme.colors.textTertiary,
      letterSpacing: 0.4,
    },
    markerColumn: {
      width: 18,
      alignItems: 'center',
      paddingTop: 5,
    },
    markerDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      zIndex: 2,
    },
    markerLine: {
      position: 'absolute',
      top: 13,
      bottom: -10,
      width: 1.5,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(0, 0, 0, 0.08)',
    },
    eventCard: {
      flex: 1,
      paddingHorizontal: 11,
      paddingVertical: 9,
      borderRadius: 9,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.03)'
        : 'rgba(0, 0, 0, 0.02)',
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.05)'
        : 'rgba(0, 0, 0, 0.04)',
      gap: 4,
    },
    eventCardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    eventBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
    },
    eventBadgeLabel: {
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 0.4,
    },
    eventTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textPrimary,
      lineHeight: 18,
    },
    eventNotesText: {
      fontSize: 12,
      fontWeight: '400',
      color: theme.colors.textSecondary,
      lineHeight: 17,
    },

    // Empty Day Row
    emptyDayRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 8,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.12)'
        : 'rgba(0, 0, 0, 0.1)',
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.02)'
        : 'rgba(0, 0, 0, 0.01)',
    },
    emptyDayText: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.colors.textSecondary,
    },

    // Empty Feed Container
    emptyFeedContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 36,
      paddingHorizontal: 20,
      borderRadius: 14,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.06)'
        : 'rgba(0, 0, 0, 0.05)',
      gap: 8,
    },
    emptyIconAura: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: `${theme.colors.primary}12`,
      marginBottom: 4,
    },
    emptyFeedTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    emptyFeedSubtitle: {
      fontSize: 12,
      fontWeight: '400',
      color: theme.colors.textSecondary,
      textAlign: 'center',
      maxWidth: 280,
      lineHeight: 18,
    },
    emptyAddBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      gap: 5,
      backgroundColor: theme.colors.primary,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
      marginTop: 6,
    },
    emptyAddBtnText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#FFFFFF',
    },
  });
