// src/components/trips/planner/ItineraryTimeline.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { format, isValid } from 'date-fns';
import { router } from 'expo-router';
import { useTheme } from '../../../providers/ThemeProvider';
import {
  IItineraryActivity,
  IItineraryDay,
  ItineraryActivityCategory,
} from '../../../types/travelPlan.types';
import AppIcon from '../../common/AppIcon';
import { haptics } from '../../../utils/haptics';
import { EVENT_CATEGORIES } from './ItineraryEventModal';
import type { Theme } from '../../../theme';

/**
 * Parses a time string like "09:30 AM", "14:15", or "Anytime" into minutes
 * since midnight for chronological sorting.
 */
export function parseTimeToMinutes(timeStr?: string): number {
  if (!timeStr) return 9999;
  const trimmed = timeStr.trim().toUpperCase();
  const ampmMatch = trimmed.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/);
  if (ampmMatch) {
    let hours = Number(ampmMatch[1]);
    const mins = Number(ampmMatch[2] || '0');
    const period = ampmMatch[3];
    if (period === 'PM' && hours < 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    return hours * 60 + mins;
  }
  const h24Match = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (h24Match) {
    return Number(h24Match[1]) * 60 + Number(h24Match[2]);
  }
  return 9999;
}

/**
 * Resolves the list of events for a day. Uses `day.activities` when present;
 * falls back to any non-empty legacy slot fields so older plans still render cleanly.
 */
export function resolveDayEvents(
  day?: IItineraryDay | null,
): IItineraryActivity[] {
  if (!day) return [];

  if (Array.isArray(day.activities) && day.activities.length > 0) {
    return [...day.activities].sort(
      (a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time),
    );
  }

  // Legacy fallback: extract only non-empty user-entered slots
  const legacy: IItineraryActivity[] = [];
  let parsed: Record<string, string> = {};
  if (day.notes) {
    const raw = day.notes.trim();
    if (raw.startsWith('{') && raw.endsWith('}')) {
      try {
        parsed = JSON.parse(raw) || {};
      } catch {
        parsed = {};
      }
    }
  }

  const morning = day.morningActivity || parsed.morning;
  const afternoon = day.afternoonActivity || parsed.afternoon;
  const sunset = day.sunsetActivity || parsed.sunset;
  const evening =
    day.eveningActivity || parsed.evening || (day.meals as any)?.dinner;

  if (morning) {
    legacy.push({ time: '08:30 AM', activity: morning, category: 'food' });
  }
  if (afternoon) {
    legacy.push({
      time: '01:00 PM',
      activity: afternoon,
      category: 'sightseeing',
    });
  }
  if (sunset) {
    legacy.push({ time: '05:30 PM', activity: sunset, category: 'activity' });
  }
  if (evening) {
    legacy.push({ time: '08:00 PM', activity: evening, category: 'food' });
  }

  return legacy;
}

function getCategoryMeta(cat?: ItineraryActivityCategory) {
  return (
    EVENT_CATEGORIES.find(c => c.key === cat) ||
    EVENT_CATEGORIES[EVENT_CATEGORIES.length - 1]
  );
}

interface ItineraryTimelineProps {
  days: IItineraryDay[];
  vendorBookings?: any[];
  currency?: string;
  onEdit: (dayIndex: number) => void;
  onDelete: (dayIndex: number) => void;
  onAddDay?: () => void;
  onAddEvent?: (dayIndex: number) => void;
  onEditEvent?: (
    dayIndex: number,
    eventIndex: number,
    event: IItineraryActivity,
  ) => void;
  onDeleteEvent?: (dayIndex: number, eventIndex: number) => void;
}

export function ItineraryTimeline({
  days,
  vendorBookings = [],
  currency = 'INR',
  onEdit,
  onDelete,
  onAddDay,
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
}: ItineraryTimelineProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  if (!days || days.length === 0) {
    return (
      <View
        style={[
          styles.emptyContainer,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <View
          style={[
            styles.emptyIconBox,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <AppIcon name="calendar" size={22} color={theme.colors.accent} />
        </View>
        <Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
          No itinerary days yet
        </Text>
        <Text
          style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}
        >
          Add Day 1 to start scheduling events, places, and stays.
        </Text>
        {onAddDay ? (
          <Pressable
            onPress={() => {
              haptics.light();
              onAddDay();
            }}
            style={({ pressed }) => [
              styles.primaryBtn,
              {
                backgroundColor: theme.colors.accent,
                opacity: pressed ? 0.88 : 1,
              },
            ]}
          >
            <AppIcon name="plus" size={14} color={theme.colors.accentOn} />
            <Text
              style={[styles.primaryBtnText, { color: theme.colors.accentOn }]}
            >
              Add Day 1
            </Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  const activeIndex = Math.min(selectedDayIndex, days.length - 1);
  const activeDay = days[activeIndex] || days[0];
  const events = useMemo(() => resolveDayEvents(activeDay), [activeDay]);

  let formattedDate = '';
  if (activeDay.date) {
    const parsed = new Date(activeDay.date);
    formattedDate = isValid(parsed)
      ? format(parsed, 'EEE, MMM d, yyyy')
      : String(activeDay.date);
  }

  // Plain notes (if not JSON-encoded legacy structure)
  const plainNotes = useMemo(() => {
    if (!activeDay.notes) return '';
    const trimmed = activeDay.notes.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed = JSON.parse(trimmed);
        return typeof parsed?.general === 'string' ? parsed.general : '';
      } catch {
        return '';
      }
    }
    return trimmed;
  }, [activeDay.notes]);

  // Confirmed vendor bookings matching activeDay date
  const dayBookings = useMemo(() => {
    const activeDateStr =
      activeDay.date && isValid(new Date(activeDay.date))
        ? format(new Date(activeDay.date), 'yyyy-MM-dd')
        : undefined;
    if (!activeDateStr) return [];

    return (vendorBookings || []).filter((b: any) => {
      if (!b) return false;
      const bDate =
        b.bookingDate ||
        b.checkInDate ||
        (b.createdAt ? String(b.createdAt).slice(0, 10) : undefined);
      if (!bDate) return false;
      if (bDate === activeDateStr) return true;
      if (
        b.checkOutDate &&
        activeDateStr >= bDate &&
        activeDateStr <= b.checkOutDate
      ) {
        return true;
      }
      return false;
    });
  }, [vendorBookings, activeDay.date]);

  return (
    <View style={styles.root}>
      {/* Horizontal Day Selector Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dayPillsRow}
      >
        {days.map((d, idx) => {
          const isSelected = activeIndex === idx;
          const rawDay = String(d.day || idx + 1);
          const dayNum = rawDay.replace(/[^0-9]/g, '') || String(idx + 1);
          const eventCount = Array.isArray(d.activities)
            ? d.activities.length
            : 0;

          return (
            <TouchableOpacity
              key={d._id || `day-tab-${idx}`}
              activeOpacity={0.85}
              onPress={() => {
                haptics.selection();
                setSelectedDayIndex(idx);
              }}
              style={[
                styles.dayPill,
                isSelected
                  ? {
                      backgroundColor: theme.colors.accent,
                      borderColor: theme.colors.accent,
                    }
                  : {
                      backgroundColor: theme.colors.card,
                      borderColor: theme.colors.border,
                    },
              ]}
            >
              <Text
                style={[
                  styles.dayPillText,
                  {
                    color: isSelected
                      ? theme.colors.accentOn
                      : theme.colors.textPrimary,
                  },
                ]}
              >
                Day {dayNum}
              </Text>
              {eventCount > 0 && (
                <View
                  style={[
                    styles.dayCountBadge,
                    {
                      backgroundColor: isSelected
                        ? 'rgba(0,0,0,0.18)'
                        : theme.colors.surface,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayCountText,
                      {
                        color: isSelected
                          ? theme.colors.accentOn
                          : theme.colors.textSecondary,
                      },
                    ]}
                  >
                    {eventCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        {onAddDay ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              haptics.light();
              onAddDay();
            }}
            style={[
              styles.dayPill,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.accent,
                borderStyle: 'dashed',
              },
            ]}
          >
            <AppIcon name="plus" size={13} color={theme.colors.accent} />
            <Text style={[styles.dayPillText, { color: theme.colors.accent }]}>
              Add Day
            </Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>

      {/* Active Day Card */}
      <Animated.View
        key={activeDay._id || activeIndex}
        entering={FadeIn.duration(180)}
        style={[
          styles.dayCard,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {/* Day Header */}
        <View
          style={[styles.dayHeader, { borderBottomColor: theme.colors.border }]}
        >
          <View style={{ flex: 1, gap: 4 }}>
            <View style={styles.destRow}>
              <AppIcon name="map-pin" size={14} color={theme.colors.accent} />
              <Text
                style={[styles.destText, { color: theme.colors.textPrimary }]}
                numberOfLines={1}
              >
                {activeDay.destination || `Day ${activeIndex + 1}`}
              </Text>
            </View>
            {formattedDate ? (
              <Text
                style={[styles.dateText, { color: theme.colors.textSecondary }]}
              >
                {formattedDate}
              </Text>
            ) : null}
          </View>

          <View style={styles.dayHeaderActions}>
            {onAddEvent ? (
              <Pressable
                onPress={() => {
                  haptics.light();
                  onAddEvent(activeIndex);
                }}
                style={({ pressed }) => [
                  styles.addEventBtn,
                  {
                    backgroundColor: theme.colors.accent,
                    opacity: pressed ? 0.88 : 1,
                  },
                ]}
              >
                <AppIcon name="plus" size={13} color={theme.colors.accentOn} />
                <Text
                  style={[
                    styles.addEventBtnText,
                    { color: theme.colors.accentOn },
                  ]}
                >
                  Add Event
                </Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => {
                haptics.light();
                onEdit(activeIndex);
              }}
              style={[
                styles.iconActionBtn,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
              accessibilityLabel="Edit day details"
            >
              <AppIcon
                name="edit-2"
                size={13}
                color={theme.colors.textSecondary}
              />
            </Pressable>

            <Pressable
              onPress={() => {
                haptics.light();
                onDelete(activeIndex);
              }}
              style={[
                styles.iconActionBtn,
                {
                  backgroundColor: theme.colors.dangerLight,
                  borderColor: theme.colors.border,
                },
              ]}
              accessibilityLabel="Delete day"
            >
              <AppIcon name="trash-2" size={13} color={theme.colors.danger} />
            </Pressable>
          </View>
        </View>

        {/* Stay / Transport / Notes Chips */}
        {activeDay.accommodation || activeDay.transport || plainNotes ? (
          <View style={styles.metaStrip}>
            {activeDay.accommodation ? (
              <View
                style={[
                  styles.metaPill,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <AppIcon name="home" size={12} color={theme.colors.accent} />
                <Text
                  style={[
                    styles.metaPillText,
                    { color: theme.colors.textPrimary },
                  ]}
                  numberOfLines={1}
                >
                  {activeDay.accommodation}
                </Text>
              </View>
            ) : null}
            {activeDay.transport ? (
              <View
                style={[
                  styles.metaPill,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <AppIcon
                  name="navigation"
                  size={12}
                  color={theme.colors.positive}
                />
                <Text
                  style={[
                    styles.metaPillText,
                    { color: theme.colors.textPrimary },
                  ]}
                  numberOfLines={1}
                >
                  {activeDay.transport}
                </Text>
              </View>
            ) : null}
            {plainNotes ? (
              <Text
                style={[
                  styles.dayNotesText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {plainNotes}
              </Text>
            ) : null}
          </View>
        ) : null}

        {/* Linked Vendor Bookings for this Day */}
        {dayBookings.length > 0 ? (
          <View style={styles.bookingsWrap}>
            {dayBookings.map((b: any, bIdx: number) => (
              <TouchableOpacity
                key={b.id || bIdx}
                activeOpacity={0.85}
                onPress={() => {
                  haptics.light();
                  router.push(`/(app)/bookings/${b.id}`);
                }}
                style={[
                  styles.bookingCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.accent,
                  },
                ]}
              >
                <View style={styles.bookingLeft}>
                  <AppIcon name="key" size={14} color={theme.colors.accent} />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.bookingTitle,
                        { color: theme.colors.textPrimary },
                      ]}
                      numberOfLines={1}
                    >
                      {b.businessName || b.serviceName || 'Confirmed Booking'}
                    </Text>
                    <Text
                      style={[
                        styles.bookingSub,
                        { color: theme.colors.textSecondary },
                      ]}
                      numberOfLines={1}
                    >
                      {String(b.status || 'CONFIRMED').toUpperCase()} · Tap to
                      view pass
                    </Text>
                  </View>
                </View>
                <AppIcon
                  name="chevron-right"
                  size={15}
                  color={theme.colors.textSecondary}
                />
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {/* Dynamic Events Timeline */}
        {events.length === 0 ? (
          <View style={styles.noEventsBox}>
            <AppIcon name="clock" size={20} color={theme.colors.textTertiary} />
            <Text
              style={[
                styles.noEventsTitle,
                { color: theme.colors.textPrimary },
              ]}
            >
              No events planned yet
            </Text>
            <Text
              style={[
                styles.noEventsSub,
                { color: theme.colors.textSecondary },
              ]}
            >
              Add places to visit, meals, or transit times for this day.
            </Text>
            {onAddEvent ? (
              <Pressable
                onPress={() => {
                  haptics.light();
                  onAddEvent(activeIndex);
                }}
                style={({ pressed }) => [
                  styles.secondaryAddBtn,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.accent,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <AppIcon name="plus" size={13} color={theme.colors.accent} />
                <Text
                  style={[
                    styles.secondaryAddBtnText,
                    { color: theme.colors.accent },
                  ]}
                >
                  Add First Event
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <View style={styles.timelineList}>
            {events.map((ev, eIdx) => {
              const cat = getCategoryMeta(ev.category);
              const isLast = eIdx === events.length - 1;
              const isLegacy =
                !Array.isArray(activeDay.activities) ||
                activeDay.activities.length === 0;

              return (
                <Animated.View
                  key={ev._id || `ev-${eIdx}`}
                  entering={FadeInDown.delay(eIdx * 35).duration(180)}
                  style={styles.eventRow}
                >
                  {/* Time Column */}
                  <View style={styles.timeCol}>
                    <Text
                      style={[
                        styles.timeText,
                        { color: theme.colors.textPrimary },
                      ]}
                    >
                      {ev.time || 'Anytime'}
                    </Text>
                  </View>

                  {/* Connector Track */}
                  <View style={styles.trackCol}>
                    <View
                      style={[
                        styles.nodeCircle,
                        {
                          backgroundColor: `${cat.color}1E`,
                          borderColor: cat.color,
                        },
                      ]}
                    >
                      <AppIcon
                        name={cat.icon as any}
                        size={12}
                        color={cat.color}
                      />
                    </View>
                    {!isLast && (
                      <View
                        style={[
                          styles.trackLine,
                          { backgroundColor: theme.colors.border },
                        ]}
                      />
                    )}
                  </View>

                  {/* Event Card */}
                  <Pressable
                    onPress={() => {
                      if (!isLegacy && onEditEvent) {
                        haptics.light();
                        onEditEvent(activeIndex, eIdx, ev);
                      } else {
                        onEdit(activeIndex);
                      }
                    }}
                    style={({ pressed }) => [
                      styles.eventCard,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors.border,
                        opacity: pressed ? 0.92 : 1,
                      },
                    ]}
                  >
                    <View style={styles.eventTopRow}>
                      <View
                        style={[
                          styles.categoryPill,
                          { backgroundColor: `${cat.color}18` },
                        ]}
                      >
                        <Text
                          style={[styles.categoryText, { color: cat.color }]}
                        >
                          {cat.label}
                        </Text>
                      </View>

                      {!isLegacy && (onEditEvent || onDeleteEvent) ? (
                        <View style={styles.eventCardActions}>
                          {onEditEvent ? (
                            <Pressable
                              onPress={e => {
                                e.stopPropagation();
                                haptics.light();
                                onEditEvent(activeIndex, eIdx, ev);
                              }}
                              hitSlop={8}
                              style={styles.eventIconBtn}
                            >
                              <AppIcon
                                name="edit-2"
                                size={12}
                                color={theme.colors.textSecondary}
                              />
                            </Pressable>
                          ) : null}
                          {onDeleteEvent ? (
                            <Pressable
                              onPress={e => {
                                e.stopPropagation();
                                haptics.light();
                                onDeleteEvent(activeIndex, eIdx);
                              }}
                              hitSlop={8}
                              style={styles.eventIconBtn}
                            >
                              <AppIcon
                                name="trash-2"
                                size={12}
                                color={theme.colors.danger}
                              />
                            </Pressable>
                          ) : null}
                        </View>
                      ) : null}
                    </View>

                    <Text
                      style={[
                        styles.eventTitle,
                        { color: theme.colors.textPrimary },
                      ]}
                    >
                      {ev.activity}
                    </Text>

                    {ev.location ||
                    (typeof ev.cost === 'number' && ev.cost > 0) ? (
                      <View style={styles.eventMetaRow}>
                        {ev.location ? (
                          <View style={styles.eventMetaItem}>
                            <AppIcon
                              name="map-pin"
                              size={11}
                              color={theme.colors.textSecondary}
                            />
                            <Text
                              style={[
                                styles.eventMetaText,
                                { color: theme.colors.textSecondary },
                              ]}
                              numberOfLines={1}
                            >
                              {ev.location}
                            </Text>
                          </View>
                        ) : null}
                        {typeof ev.cost === 'number' && ev.cost > 0 ? (
                          <View
                            style={[
                              styles.costPill,
                              { backgroundColor: theme.colors.card },
                            ]}
                          >
                            <Text
                              style={[
                                styles.costText,
                                { color: theme.colors.textPrimary },
                              ]}
                            >
                              {ev.currency || currency}{' '}
                              {ev.cost.toLocaleString()}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    ) : null}

                    {ev.notes ? (
                      <Text
                        style={[
                          styles.eventNotes,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        {ev.notes}
                      </Text>
                    ) : null}
                  </Pressable>
                </Animated.View>
              );
            })}
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const createStyles = (_theme: Theme) =>
  StyleSheet.create({
    root: {
      gap: 12,
      width: '100%',
    },
    emptyContainer: {
      alignItems: 'center',
      padding: 24,
      borderRadius: 16,
      borderWidth: 1,
      gap: 8,
    },
    emptyIconBox: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 4,
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: '700',
    },
    emptySubtitle: {
      fontSize: 13,
      textAlign: 'center',
      lineHeight: 19,
      marginBottom: 6,
    },
    primaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 12,
    },
    primaryBtnText: {
      fontSize: 13,
      fontWeight: '700',
    },
    dayPillsRow: {
      gap: 8,
      paddingVertical: 2,
    },
    dayPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 12,
      borderWidth: 1,
    },
    dayPillText: {
      fontSize: 13,
      fontWeight: '700',
    },
    dayCountBadge: {
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 999,
    },
    dayCountText: {
      fontSize: 11,
      fontWeight: '700',
    },
    dayCard: {
      borderRadius: 16,
      borderWidth: 1,
      overflow: 'hidden',
    },
    dayHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 14,
      borderBottomWidth: 1,
      gap: 10,
    },
    destRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    destText: {
      fontSize: 15,
      fontWeight: '800',
      flex: 1,
    },
    dateText: {
      fontSize: 12,
      fontWeight: '500',
      marginLeft: 20,
    },
    dayHeaderActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    addEventBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 10,
    },
    addEventBtnText: {
      fontSize: 12,
      fontWeight: '700',
    },
    iconActionBtn: {
      width: 30,
      height: 30,
      borderRadius: 9,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    metaStrip: {
      paddingHorizontal: 14,
      paddingTop: 10,
      gap: 6,
    },
    metaPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      alignSelf: 'flex-start',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 8,
      borderWidth: 1,
    },
    metaPillText: {
      fontSize: 12,
      fontWeight: '600',
    },
    dayNotesText: {
      fontSize: 12.5,
      lineHeight: 18,
      marginTop: 2,
    },
    bookingsWrap: {
      paddingHorizontal: 14,
      paddingTop: 10,
      gap: 8,
    },
    bookingCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      gap: 10,
    },
    bookingLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
    },
    bookingTitle: {
      fontSize: 13.5,
      fontWeight: '700',
    },
    bookingSub: {
      fontSize: 11.5,
      marginTop: 2,
    },
    noEventsBox: {
      alignItems: 'center',
      padding: 24,
      gap: 6,
    },
    noEventsTitle: {
      fontSize: 14,
      fontWeight: '700',
      marginTop: 4,
    },
    noEventsSub: {
      fontSize: 12.5,
      textAlign: 'center',
      lineHeight: 18,
      marginBottom: 8,
    },
    secondaryAddBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 10,
      borderWidth: 1,
    },
    secondaryAddBtnText: {
      fontSize: 12.5,
      fontWeight: '700',
    },
    timelineList: {
      padding: 14,
      gap: 0,
    },
    eventRow: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: 10,
    },
    timeCol: {
      width: 62,
      paddingTop: 6,
      alignItems: 'flex-end',
    },
    timeText: {
      fontSize: 11.5,
      fontWeight: '700',
    },
    trackCol: {
      width: 28,
      alignItems: 'center',
    },
    nodeCircle: {
      width: 28,
      height: 28,
      borderRadius: 14,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    trackLine: {
      width: 2,
      flex: 1,
      marginVertical: 4,
    },
    eventCard: {
      flex: 1,
      borderRadius: 12,
      borderWidth: 1,
      padding: 11,
      marginBottom: 12,
      gap: 5,
    },
    eventTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    categoryPill: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
    },
    categoryText: {
      fontSize: 10.5,
      fontWeight: '700',
    },
    eventCardActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    eventIconBtn: {
      padding: 4,
    },
    eventTitle: {
      fontSize: 14,
      fontWeight: '700',
      lineHeight: 19,
    },
    eventMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 2,
    },
    eventMetaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      flexShrink: 1,
    },
    eventMetaText: {
      fontSize: 11.5,
    },
    costPill: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 6,
    },
    costText: {
      fontSize: 11,
      fontWeight: '700',
    },
    eventNotes: {
      fontSize: 12,
      lineHeight: 17,
      marginTop: 2,
    },
  });
