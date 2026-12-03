// src/components/trips/planner/ItineraryTimeline.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TouchableOpacity,
  Linking,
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
  onBookPartnerStop?: (event: IItineraryActivity, day: IItineraryDay) => void;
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
  onBookPartnerStop,
}: ItineraryTimelineProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  const hasDays = Array.isArray(days) && days.length > 0;
  const activeIndex = hasDays ? Math.min(selectedDayIndex, days.length - 1) : 0;
  const activeDay = hasDays ? days[activeIndex] || days[0] : undefined;

  const events = useMemo(() => resolveDayEvents(activeDay), [activeDay]);

  const dayEstimatedCost = useMemo(
    () =>
      events.reduce(
        (sum, ev) => sum + (typeof ev.cost === 'number' ? ev.cost : 0),
        0,
      ),
    [events],
  );

  const plainNotes = useMemo(() => {
    if (!activeDay?.notes) return '';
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
  }, [activeDay?.notes]);

  const dayBookings = useMemo(() => {
    const activeDateStr =
      activeDay?.date && isValid(new Date(activeDay.date))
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
  }, [vendorBookings, activeDay?.date]);

  if (!hasDays || !activeDay) {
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
          <AppIcon name="calendar" size={24} color={theme.colors.accent} />
        </View>
        <Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
          Build your trip day by day
        </Text>
        <Text
          style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}
        >
          Create Day 1 and add places to visit, dining spots, transit times, and
          stays.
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

  let weekdayLabel = '';
  let formattedDate = '';
  if (activeDay.date) {
    const parsed = new Date(activeDay.date);
    if (isValid(parsed)) {
      weekdayLabel = format(parsed, 'EEEE').toUpperCase();
      formattedDate = format(parsed, 'MMM d, yyyy');
    } else {
      formattedDate = String(activeDay.date);
    }
  }

  const openLocationInMaps = (loc: string) => {
    haptics.light();
    const q = encodeURIComponent(loc);
    Linking.openURL(`https://maps.google.com/?q=${q}`).catch(() => {});
  };

  return (
    <View style={styles.root}>
      {/* Horizontal Day Selector Pills with Date + Event Count */}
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
          const shortDate =
            d.date && isValid(new Date(d.date))
              ? format(new Date(d.date), 'MMM d')
              : '';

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
              <View style={styles.dayPillTop}>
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
                          ? 'rgba(0,0,0,0.2)'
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
              </View>
              {shortDate ? (
                <Text
                  style={[
                    styles.dayPillDate,
                    {
                      color: isSelected
                        ? theme.colors.accentOn
                        : theme.colors.textTertiary,
                      opacity: isSelected ? 0.85 : 1,
                    },
                  ]}
                >
                  {shortDate}
                </Text>
              ) : null}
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
              styles.addDayPill,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.accent,
              },
            ]}
          >
            <AppIcon name="plus" size={14} color={theme.colors.accent} />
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
        {/* Flagship Day Header */}
        <View
          style={[styles.dayHeader, { borderBottomColor: theme.colors.border }]}
        >
          <View style={{ flex: 1, gap: 4 }}>
            <View style={styles.eyebrowRow}>
              <Text
                style={[styles.eyebrowText, { color: theme.colors.accent }]}
              >
                DAY {activeIndex + 1}
                {weekdayLabel ? ` · ${weekdayLabel}` : ''}
              </Text>
              {formattedDate ? (
                <Text
                  style={[
                    styles.eyebrowDate,
                    { color: theme.colors.textTertiary },
                  ]}
                >
                  · {formattedDate}
                </Text>
              ) : null}
            </View>

            <View style={styles.destRow}>
              <AppIcon
                name="map-pin"
                size={15}
                color={theme.colors.textPrimary}
              />
              <Text
                style={[styles.destText, { color: theme.colors.textPrimary }]}
                numberOfLines={1}
              >
                {activeDay.destination || 'Destination not set'}
              </Text>
            </View>

            {/* Quick Summary Metrics */}
            <View style={styles.summaryRow}>
              <Text
                style={[
                  styles.summaryText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {events.length} {events.length === 1 ? 'event' : 'events'}
              </Text>
              {dayEstimatedCost > 0 ? (
                <Text
                  style={[
                    styles.summaryText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  · Est. {currency} {dayEstimatedCost.toLocaleString()}
                </Text>
              ) : null}
            </View>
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
                  Event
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

        {/* Stay / Transport / Notes Strip */}
        {activeDay.accommodation || activeDay.transport || plainNotes ? (
          <View
            style={[
              styles.metaStrip,
              { borderBottomColor: theme.colors.border },
            ]}
          >
            <View style={styles.metaPillsWrap}>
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
            </View>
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
                  <View
                    style={[
                      styles.bookingIconBox,
                      { backgroundColor: `${theme.colors.accent}1A` },
                    ]}
                  >
                    <AppIcon name="key" size={14} color={theme.colors.accent} />
                  </View>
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
                      view booking pass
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
            <View
              style={[
                styles.noEventsIcon,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <AppIcon
                name="compass"
                size={20}
                color={theme.colors.textTertiary}
              />
            </View>
            <Text
              style={[
                styles.noEventsTitle,
                { color: theme.colors.textPrimary },
              ]}
            >
              No events for Day {activeIndex + 1}
            </Text>
            <Text
              style={[
                styles.noEventsSub,
                { color: theme.colors.textSecondary },
              ]}
            >
              Add places, restaurants, check-ins, or transit times to build your
              schedule.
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
                    <Text
                      style={[
                        styles.seqText,
                        { color: theme.colors.textTertiary },
                      ]}
                    >
                      #{eIdx + 1}
                    </Text>
                  </View>

                  {/* Connector Track */}
                  <View style={styles.trackCol}>
                    <View
                      style={[
                        styles.nodeCircle,
                        {
                          backgroundColor: `${cat.color}20`,
                          borderColor: cat.color,
                        },
                      ]}
                    >
                      <AppIcon
                        name={cat.icon as any}
                        size={13}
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

                  {/* Event Card with Left Accent Border */}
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
                        borderLeftColor: cat.color,
                        opacity: pressed ? 0.92 : 1,
                      },
                    ]}
                  >
                    <View style={styles.eventTopRow}>
                      <View
                        style={[
                          styles.categoryPill,
                          { backgroundColor: `${cat.color}1A` },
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
                          <Pressable
                            onPress={e => {
                              e.stopPropagation();
                              openLocationInMaps(ev.location!);
                            }}
                            style={styles.eventMetaItem}
                          >
                            <AppIcon
                              name="map-pin"
                              size={11}
                              color={theme.colors.accent}
                            />
                            <Text
                              style={[
                                styles.eventMetaText,
                                { color: theme.colors.accent },
                              ]}
                              numberOfLines={1}
                            >
                              {ev.location}
                            </Text>
                          </Pressable>
                        ) : null}
                        {typeof ev.cost === 'number' && ev.cost > 0 ? (
                          <View
                            style={[
                              styles.costPill,
                              {
                                backgroundColor: theme.colors.card,
                                borderColor: theme.colors.border,
                              },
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

                    {ev.vendorRef?.isWakeruPartner &&
                    ev.vendorRef?.businessId &&
                    onBookPartnerStop ? (
                      <Pressable
                        onPress={e => {
                          e.stopPropagation();
                          haptics.medium();
                          onBookPartnerStop(ev, activeDay);
                        }}
                        style={({ pressed }) => [
                          {
                            marginTop: 8,
                            alignSelf: 'flex-start',
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                            paddingHorizontal: 10,
                            paddingVertical: 6,
                            borderRadius: 999,
                            backgroundColor: theme.colors.primaryBg,
                            borderWidth: 1,
                            borderColor: theme.colors.primaryBorder,
                            opacity: pressed ? 0.85 : 1,
                          },
                        ]}
                      >
                        <AppIcon
                          name="shield-check"
                          size={12}
                          color={theme.colors.primary}
                        />
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: '700',
                            color: theme.colors.primary,
                          }}
                        >
                          Check Availability & Book
                        </Text>
                      </Pressable>
                    ) : null}
                  </Pressable>
                </Animated.View>
              );
            })}

            {/* Bottom Quick-Add Event Row */}
            {onAddEvent ? (
              <Pressable
                onPress={() => {
                  haptics.light();
                  onAddEvent(activeIndex);
                }}
                style={({ pressed }) => [
                  styles.bottomAddEventRow,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <AppIcon name="plus" size={14} color={theme.colors.accent} />
                <Text
                  style={[
                    styles.bottomAddEventText,
                    { color: theme.colors.accent },
                  ]}
                >
                  Add another event to Day {activeIndex + 1}
                </Text>
              </Pressable>
            ) : null}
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
      padding: 28,
      borderRadius: 16,
      borderWidth: 1,
      gap: 8,
    },
    emptyIconBox: {
      width: 52,
      height: 52,
      borderRadius: 26,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 4,
    },
    emptyTitle: {
      fontSize: 17,
      fontWeight: '800',
    },
    emptySubtitle: {
      fontSize: 13,
      textAlign: 'center',
      lineHeight: 19,
      marginBottom: 8,
    },
    primaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 18,
      paddingVertical: 11,
      borderRadius: 12,
    },
    primaryBtnText: {
      fontSize: 13.5,
      fontWeight: '700',
    },
    dayPillsRow: {
      gap: 8,
      paddingVertical: 2,
    },
    dayPill: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 12,
      borderWidth: 1,
      justifyContent: 'center',
      minWidth: 74,
    },
    dayPillTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    dayPillText: {
      fontSize: 13,
      fontWeight: '800',
    },
    dayPillDate: {
      fontSize: 10.5,
      fontWeight: '600',
      marginTop: 2,
    },
    addDayPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderStyle: 'dashed',
    },
    dayCountBadge: {
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 999,
    },
    dayCountText: {
      fontSize: 10.5,
      fontWeight: '800',
    },
    dayCard: {
      borderRadius: 16,
      borderWidth: 1,
      overflow: 'hidden',
    },
    dayHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      padding: 15,
      borderBottomWidth: 1,
      gap: 10,
    },
    eyebrowRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    eyebrowText: {
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 0.6,
    },
    eyebrowDate: {
      fontSize: 11,
      fontWeight: '600',
    },
    destRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    destText: {
      fontSize: 16.5,
      fontWeight: '800',
      flex: 1,
      letterSpacing: -0.2,
    },
    summaryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 1,
    },
    summaryText: {
      fontSize: 12,
      fontWeight: '600',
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
      fontWeight: '800',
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
      paddingHorizontal: 15,
      paddingVertical: 11,
      borderBottomWidth: 1,
      gap: 6,
    },
    metaPillsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    metaPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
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
      paddingHorizontal: 15,
      paddingTop: 12,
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
    bookingIconBox: {
      width: 30,
      height: 30,
      borderRadius: 9,
      alignItems: 'center',
      justifyContent: 'center',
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
      padding: 26,
      gap: 6,
    },
    noEventsIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 4,
    },
    noEventsTitle: {
      fontSize: 14.5,
      fontWeight: '700',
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
      paddingVertical: 9,
      borderRadius: 10,
      borderWidth: 1,
    },
    secondaryAddBtnText: {
      fontSize: 12.5,
      fontWeight: '700',
    },
    timelineList: {
      padding: 15,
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
      fontWeight: '800',
    },
    seqText: {
      fontSize: 10,
      fontWeight: '600',
      marginTop: 2,
    },
    trackCol: {
      width: 30,
      alignItems: 'center',
    },
    nodeCircle: {
      width: 30,
      height: 30,
      borderRadius: 15,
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
      borderLeftWidth: 3,
      padding: 12,
      marginBottom: 12,
      gap: 6,
    },
    eventTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    categoryPill: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    categoryText: {
      fontSize: 10.5,
      fontWeight: '800',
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
      fontSize: 14.5,
      fontWeight: '800',
      lineHeight: 20,
    },
    eventMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 1,
    },
    eventMetaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      flexShrink: 1,
    },
    eventMetaText: {
      fontSize: 12,
      fontWeight: '600',
    },
    costPill: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
      borderWidth: 1,
    },
    costText: {
      fontSize: 11,
      fontWeight: '700',
    },
    eventNotes: {
      fontSize: 12,
      lineHeight: 17,
      marginTop: 1,
    },
    bottomAddEventRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 11,
      borderRadius: 12,
      borderWidth: 1,
      borderStyle: 'dashed',
      marginTop: 4,
    },
    bottomAddEventText: {
      fontSize: 12.5,
      fontWeight: '700',
    },
  });
