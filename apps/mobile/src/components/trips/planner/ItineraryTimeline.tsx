// src/components/trips/planner/ItineraryTimeline.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Image,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeIn,
  LinearTransition,
} from 'react-native-reanimated';
import { format, isValid } from 'date-fns';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../../providers/ThemeProvider';
import { IItineraryDay } from '../../../types/travelPlan.types';
import AppIcon from '../../common/AppIcon';
import { haptics } from '../../../utils/haptics';
import type { Theme } from '../../../theme';

interface DayCardProps {
  day: IItineraryDay;
  index: number;
  isLast: boolean;
  vendorBookings?: any[];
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
              <AppIcon name="map-pin" size={12} color={theme.colors.accent} />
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
                  style={[
                    styles.markerDot,
                    { backgroundColor: theme.colors.accent },
                  ]}
                />
                <View style={styles.markerLine} />
              </View>
              <View style={styles.eventCard}>
                <View style={styles.eventCardHeader}>
                  <View
                    style={[
                      styles.eventBadge,
                      {
                        backgroundColor: theme.colors.surfaceElevated,
                        borderWidth: 1,
                        borderColor: theme.colors.border,
                      },
                    ]}
                  >
                    <AppIcon
                      name="home"
                      size={11}
                      color={theme.colors.accent}
                    />
                    <Text
                      style={[
                        styles.eventBadgeLabel,
                        { color: theme.colors.accent },
                      ]}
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
              <AppIcon name="plus" size={13} color={theme.colors.accent} />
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

interface ParsedSchedule {
  morning: string;
  afternoon: string;
  sunset: string;
  evening: string;
  transitNotes: string;
  general: string;
}

function parseDaySchedule(day?: IItineraryDay | null): ParsedSchedule {
  if (!day) {
    return {
      morning: '',
      afternoon: '',
      sunset: '',
      evening: '',
      transitNotes: '',
      general: '',
    };
  }

  let res: ParsedSchedule = {
    morning: day.morningActivity || '',
    afternoon: day.afternoonActivity || '',
    sunset: day.sunsetActivity || '',
    evening: day.eveningActivity || (day.meals as any)?.dinner || '',
    transitNotes: day.transitNotes || '',
    general: day.notes || '',
  };

  if (day.notes) {
    const raw = day.notes.trim();
    if (raw.startsWith('{') && raw.endsWith('}')) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          res = {
            morning: parsed.morning || res.morning,
            afternoon: parsed.afternoon || res.afternoon,
            sunset: parsed.sunset || res.sunset,
            evening: parsed.evening || res.evening,
            transitNotes: parsed.transitNotes || res.transitNotes,
            general: parsed.general || '',
          };
        }
      } catch {}
    } else {
      // Backward compatibility: If plain text (e.g. "Manish"), treat as afternoon activity
      if (!res.afternoon) res.afternoon = raw;
      res.general = raw;
    }
  }

  return res;
}

export function ItineraryTimeline({
  days,
  vendorBookings = [],
  onEdit,
  onDelete,
  onAddDay,
}: {
  days: IItineraryDay[];
  vendorBookings?: any[];
  onEdit: (i: number) => void;
  onDelete: (i: number) => void;
  onAddDay?: () => void;
}) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  if (!days || days.length === 0) {
    return (
      <View style={styles.emptyFeedContainer}>
        <View style={styles.emptyIconAura}>
          <AppIcon name="calendar" size={20} color={theme.colors.accent} />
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

  const activeIndex = Math.min(selectedDayIndex, days.length - 1);
  const activeDay = days[activeIndex] || days[0];
  const schedule = useMemo(() => parseDaySchedule(activeDay), [activeDay]);

  return (
    <View style={styles.travoContainer}>
      {/* ── IMAGE 1: TRAVO HEADER ── */}
      <View style={styles.travoHeader}>
        <View>
          <Text
            style={[
              styles.travoHeaderTitle,
              { color: theme.colors.textPrimary },
            ]}
          >
            Your Itinerary
          </Text>
          <Text
            style={[
              styles.travoHeaderSubtitle,
              { color: theme.colors.textSecondary },
            ]}
          >
            A perfect {days.length}-day curated escape
          </Text>
        </View>
        <View
          style={[
            styles.travoCalendarCircle,
            {
              backgroundColor: theme.isDark ? '#1F242D' : '#F1F5F9',
              borderColor: theme.isDark
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(0,0,0,0.06)',
            },
          ]}
        >
          <AppIcon name="calendar" size={17} color={theme.colors.textPrimary} />
        </View>
      </View>

      {/* ── IMAGE 1: HORIZONTAL DAY PILLS ROW ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.travoDayPillsList}
      >
        {days.map((d, idx) => {
          const isSelected = activeIndex === idx;
          const rawDay = String(d.day || idx + 1);
          const dayNum = rawDay.replace(/[^0-9]/g, '') || String(idx + 1);

          return (
            <TouchableOpacity
              key={d._id || `day-tab-${idx}`}
              activeOpacity={0.8}
              onPress={() => {
                haptics.selection();
                setSelectedDayIndex(idx);
              }}
              style={[
                styles.travoDayPill,
                isSelected
                  ? styles.travoDayPillActive
                  : [
                      styles.travoDayPillInactive,
                      {
                        backgroundColor: theme.isDark ? '#1F242D' : '#F1F5F9',
                        borderColor: theme.isDark
                          ? 'rgba(255,255,255,0.08)'
                          : 'rgba(0,0,0,0.06)',
                      },
                    ],
              ]}
            >
              <Text
                style={[
                  styles.travoDayPillText,
                  isSelected
                    ? styles.travoDayPillTextActive
                    : { color: theme.colors.textSecondary },
                ]}
              >
                Day {dayNum}
              </Text>
            </TouchableOpacity>
          );
        })}

        {onAddDay && (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              haptics.light();
              onAddDay();
            }}
            style={[
              styles.travoDayPill,
              styles.travoDayPillInactive,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.accent,
                borderStyle: 'dashed',
              },
            ]}
          >
            <Text
              style={[
                styles.travoDayPillText,
                { color: theme.colors.accent, fontWeight: '700' },
              ]}
            >
              + Day
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* ── IMAGE 1: VERTICAL TIMELINE FOR SELECTED DAY ── */}
      <View
        style={[
          styles.travoTimelineSection,
          {
            backgroundColor: theme.isDark ? '#14181F' : '#FFFFFF',
            borderColor: theme.isDark
              ? 'rgba(255,255,255,0.08)'
              : 'rgba(0,0,0,0.06)',
          },
        ]}
      >
        {/* Selected Day Header Bar */}
        <View style={styles.travoSelectedDayInfo}>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.travoSelectedDayDest,
                { color: theme.colors.textPrimary },
              ]}
            >
              📍 {activeDay.destination || 'Destination to be planned'}
            </Text>
            {activeDay.date && (
              <Text
                style={[
                  styles.travoSelectedDayDate,
                  { color: theme.colors.textTertiary },
                ]}
              >
                {String(activeDay.date)}
              </Text>
            )}
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TouchableOpacity
              onPress={() => onEdit(activeIndex)}
              style={styles.travoMiniBtn}
            >
              <AppIcon
                name="edit-2"
                size={13}
                color={theme.colors.textSecondary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onDelete(activeIndex)}
              style={[
                styles.travoMiniBtn,
                { backgroundColor: 'rgba(239, 68, 68, 0.1)' },
              ]}
            >
              <AppIcon name="trash-2" size={13} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Timeline Events Track: Spatial Golden-Hour Day Canvas */}
        <View style={{ marginTop: 8 }}>
          {/* Confirmed Vendor Stays & Experience Passes for this Day */}
          {(() => {
            const activeDayDateStr = activeDay.date
              ? format(new Date(activeDay.date), 'yyyy-MM-dd')
              : undefined;
            const dayBookings = (vendorBookings || []).filter((b: any) => {
              if (!b) return false;
              const bDate =
                b.bookingDate ||
                b.checkInDate ||
                (b.createdAt ? b.createdAt.slice(0, 10) : undefined);
              if (activeDayDateStr && bDate) {
                if (bDate === activeDayDateStr) return true;
                if (
                  b.checkOutDate &&
                  activeDayDateStr >= bDate &&
                  activeDayDateStr <= b.checkOutDate
                )
                  return true;
              }
              return false;
            });

            if (dayBookings.length === 0) return null;

            return (
              <View style={{ marginBottom: 12 }}>
                {dayBookings.map((b: any, bIdx: number) => (
                  <TouchableOpacity
                    key={b.id || bIdx}
                    activeOpacity={0.88}
                    onPress={() => {
                      haptics.light();
                      router.push(`/(app)/bookings/${b.id}`);
                    }}
                    style={[
                      styles.itineraryBookingCard,
                      {
                        borderColor: theme.isDark
                          ? 'rgba(139, 92, 246, 0.3)'
                          : 'rgba(139, 92, 246, 0.18)',
                        backgroundColor: theme.isDark ? '#1A1829' : '#F5F3FF',
                      },
                    ]}
                  >
                    <View style={styles.itineraryBookingHeader}>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <View style={styles.itineraryKeyIconAura}>
                          <AppIcon name="key" size={12} color="#8B5CF6" />
                        </View>
                        <Text
                          style={[
                            styles.itineraryBookingBadgeText,
                            { color: '#8B5CF6' },
                          ]}
                        >
                          VERIFIED {b.businessCategory?.toUpperCase() || 'STAY'}{' '}
                          PASS
                        </Text>
                      </View>
                      {(() => {
                        const statusStr = (
                          b.status || 'CONFIRMED'
                        ).toUpperCase();
                        const isAccepted =
                          statusStr === 'ACCEPTED' || statusStr === 'CONFIRMED';
                        const isCompleted = statusStr === 'COMPLETED';
                        const isPending =
                          statusStr === 'PENDING' || statusStr === 'REQUESTED';
                        const color =
                          isAccepted || isCompleted
                            ? '#10B981'
                            : isPending
                              ? '#F59E0B'
                              : '#EF4444';
                        const bg =
                          isAccepted || isCompleted
                            ? 'rgba(16, 185, 129, 0.12)'
                            : isPending
                              ? 'rgba(245, 158, 11, 0.12)'
                              : 'rgba(239, 68, 68, 0.12)';

                        return (
                          <View
                            style={[
                              styles.itineraryBookingStatusBadge,
                              { backgroundColor: bg },
                            ]}
                          >
                            <View
                              style={[
                                styles.statusDot,
                                { backgroundColor: color },
                              ]}
                            />
                            <Text
                              style={[
                                styles.itineraryBookingStatusText,
                                { color },
                              ]}
                            >
                              {statusStr}
                            </Text>
                          </View>
                        );
                      })()}
                    </View>

                    <Text
                      style={[
                        styles.itineraryBookingTitle,
                        { color: theme.colors.textPrimary },
                      ]}
                      numberOfLines={1}
                    >
                      {b.businessName || b.serviceName || 'Confirmed Booking'}
                    </Text>
                    <Text
                      style={[
                        styles.itineraryBookingSub,
                        { color: theme.colors.textSecondary },
                      ]}
                      numberOfLines={1}
                    >
                      {b.notes
                        ? b.notes.split('.')[0]
                        : 'Reservation confirmed on file'}{' '}
                      · {b.guestCount || 2} Guests
                    </Text>

                    <View style={styles.itineraryBookingActionRow}>
                      <Text style={styles.itineraryBookingActionText}>
                        🔑 Tap to view 3D Keycard & Wi-Fi PIN →
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            );
          })()}

          {/* Milestone 1: 🌅 Morning Awakening (08:00 - 12:00) */}
          <View style={styles.travoTimelineItem}>
            <View style={styles.travoTimeCol}>
              <Text
                style={[
                  styles.travoTimeText,
                  { color: theme.colors.textTertiary },
                ]}
              >
                08:30 AM
              </Text>
              <Text style={[styles.travoSlotTag, { color: '#D97706' }]}>
                MORNING
              </Text>
            </View>
            <View style={styles.travoTrackCol}>
              <View
                style={[styles.travoThumbnailNode, { borderColor: '#F59E0B' }]}
              >
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=300&auto=format&fit=crop&q=80',
                  }}
                  style={styles.travoThumbnailImg}
                  resizeMode="cover"
                />
              </View>
              <View
                style={[
                  styles.travoVerticalLine,
                  { backgroundColor: theme.isDark ? '#262D38' : '#E2E8F0' },
                ]}
              />
            </View>
            <View style={styles.travoEventContent}>
              <View style={styles.eventSlotBadgeRow}>
                <Text style={{ fontSize: 13 }}>☕</Text>
                <Text
                  style={[styles.eventSlotBadgeLabel, { color: '#D97706' }]}
                >
                  RISE & LEISURE
                </Text>
              </View>
              <Text
                style={[
                  styles.travoEventTitle,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {schedule.morning ||
                  (activeDay.accommodation
                    ? `Morning at ${activeDay.accommodation}`
                    : 'Coastal Café & Morning Stroll')}
              </Text>
              <Text
                style={[
                  styles.travoEventSubtitle,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {activeDay.transport
                  ? `Transit note: ${activeDay.transport}`
                  : activeDay.accommodation
                    ? `Stay: ${activeDay.accommodation}`
                    : 'Leisurely coffee, local breakfast, and morning gear preparation'}
              </Text>
            </View>
          </View>

          {/* Transit Ribbon 1 */}
          <View style={styles.transitRibbonRow}>
            <View style={styles.travoTimeCol} />
            <View style={styles.transitRibbonTrack}>
              <View style={styles.transitRibbonPill}>
                <Text style={{ fontSize: 11 }}>🛵</Text>
                <Text style={styles.transitRibbonText}>
                  {schedule.transitNotes ||
                    (activeDay.transport
                      ? `Transit: ${activeDay.transport}`
                      : 'Morning commute & route to activity')}
                </Text>
              </View>
            </View>
          </View>

          {/* Milestone 2: ☀️ Afternoon Energy (12:00 - 16:30) */}
          <View style={styles.travoTimelineItem}>
            <View style={styles.travoTimeCol}>
              <Text
                style={[
                  styles.travoTimeText,
                  { color: theme.colors.textTertiary },
                ]}
              >
                01:00 PM
              </Text>
              <Text style={[styles.travoSlotTag, { color: '#0284C7' }]}>
                AFTERNOON
              </Text>
            </View>
            <View style={styles.travoTrackCol}>
              <View
                style={[styles.travoThumbnailNode, { borderColor: '#38BDF8' }]}
              >
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=300&auto=format&fit=crop&q=80',
                  }}
                  style={styles.travoThumbnailImg}
                  resizeMode="cover"
                />
              </View>
              <View
                style={[
                  styles.travoVerticalLine,
                  { backgroundColor: theme.isDark ? '#262D38' : '#E2E8F0' },
                ]}
              />
            </View>
            <View style={styles.travoEventContent}>
              <View style={styles.eventSlotBadgeRow}>
                <Text style={{ fontSize: 13 }}>🏄</Text>
                <Text
                  style={[styles.eventSlotBadgeLabel, { color: '#0284C7' }]}
                >
                  PEAK ADVENTURE
                </Text>
              </View>
              <Text
                style={[
                  styles.travoEventTitle,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {schedule.afternoon || 'Explore & Local Sights'}
              </Text>
              <Text
                style={[
                  styles.travoEventSubtitle,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {schedule.general && schedule.general !== schedule.afternoon
                  ? schedule.general
                  : `Curated sightseeing and adventure stops in ${activeDay.destination || 'destination'}`}
              </Text>
            </View>
          </View>

          {/* Transit Ribbon 2 */}
          <View style={styles.transitRibbonRow}>
            <View style={styles.travoTimeCol} />
            <View style={styles.transitRibbonTrack}>
              <View style={styles.transitRibbonPill}>
                <Text style={{ fontSize: 11 }}>🚶</Text>
                <Text style={styles.transitRibbonText}>
                  Scenic transition to sunset viewpoint
                </Text>
              </View>
            </View>
          </View>

          {/* Milestone 3: 🌇 Golden Hour & Sunset (16:30 - 19:30) */}
          <View style={styles.travoTimelineItem}>
            <View style={styles.travoTimeCol}>
              <Text style={[styles.travoTimeText, { color: '#F59E0B' }]}>
                05:30 PM
              </Text>
              <Text style={[styles.travoSlotTag, { color: '#E11D48' }]}>
                GOLDEN HR
              </Text>
            </View>
            <View style={styles.travoTrackCol}>
              <View
                style={[styles.travoThumbnailNode, { borderColor: '#F59E0B' }]}
              >
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&auto=format&fit=crop&q=80',
                  }}
                  style={styles.travoThumbnailImg}
                  resizeMode="cover"
                />
              </View>
              <View
                style={[
                  styles.travoVerticalLine,
                  { backgroundColor: theme.isDark ? '#262D38' : '#E2E8F0' },
                ]}
              />
            </View>
            <View style={styles.travoEventContent}>
              <LinearGradient
                colors={['#F59E0B', '#EF4444']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.goldenHourBadge}
              >
                <Text style={{ fontSize: 11 }}>✨</Text>
                <Text style={styles.goldenHourText}>
                  Peak Golden Hour · Sunset View
                </Text>
              </LinearGradient>

              {schedule.sunset ? (
                <>
                  <Text
                    style={[
                      styles.travoEventTitle,
                      { color: theme.colors.textPrimary, marginTop: 6 },
                    ]}
                  >
                    {schedule.sunset}
                  </Text>
                  <Text
                    style={[
                      styles.travoEventSubtitle,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    Unmatched golden hour skyline views, craft cocktails, and
                    group photography
                  </Text>
                </>
              ) : (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => onEdit(activeIndex)}
                  style={[
                    styles.travoEmptySlotCard,
                    {
                      borderColor: theme.isDark
                        ? 'rgba(245, 158, 11, 0.35)'
                        : 'rgba(245, 158, 11, 0.45)',
                      backgroundColor: theme.isDark
                        ? 'rgba(245, 158, 11, 0.06)'
                        : 'rgba(245, 158, 11, 0.04)',
                    },
                  ]}
                >
                  <Text
                    style={[styles.travoEmptySlotTitle, { color: '#F59E0B' }]}
                  >
                    + Plan Sunset or Viewpoint Spot
                  </Text>
                  <Text
                    style={[
                      styles.travoEmptySlotSubtitle,
                      { color: theme.colors.textTertiary },
                    ]}
                  >
                    Tap to add sunset drinks, scenic viewpoint, or golden hour
                    hangout
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Transit Ribbon 3 */}
          <View style={styles.transitRibbonRow}>
            <View style={styles.travoTimeCol} />
            <View style={styles.transitRibbonTrack}>
              <View style={styles.transitRibbonPill}>
                <Text style={{ fontSize: 11 }}>🚗</Text>
                <Text style={styles.transitRibbonText}>
                  Transit to dinner & evening lounge
                </Text>
              </View>
            </View>
          </View>

          {/* Milestone 4: 🌙 Night Vibe & Feast (19:30 - Late) */}
          <View style={styles.travoTimelineItem}>
            <View style={styles.travoTimeCol}>
              <Text
                style={[
                  styles.travoTimeText,
                  { color: theme.colors.textTertiary },
                ]}
              >
                08:00 PM
              </Text>
              <Text style={[styles.travoSlotTag, { color: '#8B5CF6' }]}>
                NIGHT VIBE
              </Text>
            </View>
            <View style={styles.travoTrackCol}>
              <View
                style={[styles.travoThumbnailNode, { borderColor: '#8B5CF6' }]}
              >
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=300&auto=format&fit=crop&q=80',
                  }}
                  style={styles.travoThumbnailImg}
                  resizeMode="cover"
                />
              </View>
            </View>
            <View style={styles.travoEventContent}>
              <View style={styles.eventSlotBadgeRow}>
                <Text style={{ fontSize: 13 }}>🍽️</Text>
                <Text
                  style={[styles.eventSlotBadgeLabel, { color: '#8B5CF6' }]}
                >
                  FEAST & GIGS
                </Text>
              </View>
              {schedule.evening ? (
                <>
                  <Text
                    style={[
                      styles.travoEventTitle,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    {schedule.evening}
                  </Text>
                  <Text
                    style={[
                      styles.travoEventSubtitle,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    Local cuisine tasting, craft beverages, and evening acoustic
                    music
                  </Text>
                </>
              ) : (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => onEdit(activeIndex)}
                  style={[
                    styles.travoEmptySlotCard,
                    {
                      borderColor: theme.isDark
                        ? 'rgba(139, 92, 246, 0.35)'
                        : 'rgba(139, 92, 246, 0.45)',
                      backgroundColor: theme.isDark
                        ? 'rgba(139, 92, 246, 0.06)'
                        : 'rgba(139, 92, 246, 0.04)',
                    },
                  ]}
                >
                  <Text
                    style={[styles.travoEmptySlotTitle, { color: '#8B5CF6' }]}
                  >
                    + Add Dinner or Evening Lounge
                  </Text>
                  <Text
                    style={[
                      styles.travoEmptySlotSubtitle,
                      { color: theme.colors.textTertiary },
                    ]}
                  >
                    Tap to add dinner spot, community feast, or late night music
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* ── IMAGE 1: WARM PEACH FULL-WIDTH CTA BUTTON ── */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => onEdit(activeIndex)}
        style={styles.travoSaveBtn}
      >
        <Text style={styles.travoSaveBtnText}>Save Itinerary</Text>
      </TouchableOpacity>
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
    // TRAVO Image 1 Itinerary Styling
    travoContainer: {
      gap: 16,
      width: '100%',
    },
    travoHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 4,
    },
    travoHeaderTitle: {
      fontSize: 24,
      fontWeight: '800',
      letterSpacing: -0.4,
    },
    travoHeaderSubtitle: {
      fontSize: 13,
      fontWeight: '500',
      marginTop: 2,
    },
    travoCalendarCircle: {
      width: 38,
      height: 38,
      borderRadius: 19,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    travoDayPillsList: {
      gap: 10,
      paddingVertical: 4,
      paddingHorizontal: 4,
    },
    travoDayPill: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 24,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    travoDayPillActive: {
      backgroundColor: '#F9A875',
      borderColor: '#F9A875',
      ...Platform.select({
        ios: {
          shadowColor: '#F9A875',
          shadowOpacity: 0.35,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
        },
        android: {
          elevation: 4,
        },
        default: {},
      }),
    },
    travoDayPillInactive: {},
    travoDayPillText: {
      fontSize: 14,
      fontWeight: '600',
    },
    travoDayPillTextActive: {
      color: '#1A1D24',
      fontWeight: '800',
    },
    travoTimelineSection: {
      borderRadius: 24,
      borderWidth: 1,
      padding: 18,
      gap: 16,
      overflow: 'hidden',
    },
    travoSelectedDayInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.06)'
        : 'rgba(0, 0, 0, 0.05)',
    },
    travoSelectedDayDest: {
      fontSize: 17,
      fontWeight: '700',
      letterSpacing: -0.2,
    },
    travoSelectedDayDate: {
      fontSize: 12,
      fontWeight: '500',
      marginTop: 2,
    },
    travoMiniBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    travoTimelineItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      minHeight: 68,
    },
    travoTimeCol: {
      width: 70,
      paddingTop: 6,
    },
    travoTimeText: {
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 0.2,
    },
    travoTrackCol: {
      width: 44,
      alignItems: 'center',
      position: 'relative',
    },
    travoIconNode: {
      width: 32,
      height: 32,
      borderRadius: 16,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2,
    },
    travoVerticalLine: {
      position: 'absolute',
      top: 32,
      bottom: -12,
      width: 2,
      zIndex: 1,
    },
    travoThumbnailNode: {
      width: 34,
      height: 34,
      borderRadius: 10,
      overflow: 'hidden',
      borderWidth: 1.5,
      borderColor: '#F9A875',
      zIndex: 2,
    },
    travoThumbnailImg: {
      width: '100%',
      height: '100%',
    },
    travoEventContent: {
      flex: 1,
      paddingLeft: 10,
      paddingTop: 4,
    },
    travoEventTitle: {
      fontSize: 14,
      fontWeight: '700',
      letterSpacing: -0.1,
    },
    travoEventSubtitle: {
      fontSize: 12,
      fontWeight: '500',
      marginTop: 3,
      lineHeight: 17,
    },
    travoSlotTag: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 0.8,
      marginTop: 2,
    },
    eventSlotBadgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 3,
      gap: 4,
    },
    eventSlotBadgeLabel: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.8,
    },
    upvoteRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 6,
    },
    upvoteText: {
      fontSize: 11,
      fontStyle: 'italic',
    },
    transitRibbonRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: 4,
    },
    transitRibbonTrack: {
      flex: 1,
      paddingLeft: 22,
    },
    transitRibbonPill: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.05)'
        : 'rgba(0, 0, 0, 0.04)',
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(0, 0, 0, 0.06)',
      alignSelf: 'flex-start',
      gap: 5,
    },
    transitRibbonText: {
      fontSize: 10,
      fontWeight: '600',
      color: theme.colors.textTertiary,
    },
    goldenHourBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 9,
      paddingVertical: 3,
      borderRadius: 10,
      alignSelf: 'flex-start',
      gap: 4,
    },
    goldenHourText: {
      color: '#FFFFFF',
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.4,
    },
    travoEmptySlotCard: {
      borderRadius: 12,
      borderWidth: 1,
      borderStyle: 'dashed',
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginTop: 6,
      gap: 3,
    },
    travoEmptySlotTitle: {
      fontSize: 12,
      fontWeight: '700',
    },
    travoEmptySlotSubtitle: {
      fontSize: 11,
      fontWeight: '500',
      lineHeight: 15,
    },
    travoSaveBtn: {
      backgroundColor: '#F9A875',
      borderRadius: 24,
      paddingVertical: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 4,
      ...Platform.select({
        ios: {
          shadowColor: '#F9A875',
          shadowOpacity: 0.35,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 5 },
        },
        android: {
          elevation: 5,
        },
        default: {},
      }),
    },
    travoSaveBtnText: {
      color: '#1A1D24',
      fontSize: 16,
      fontWeight: '800',
      letterSpacing: 0.3,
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
      backgroundColor: theme.colors.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.colors.border,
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
      backgroundColor: theme.colors.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.colors.border,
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
      backgroundColor: theme.colors.accent,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
      marginTop: 6,
    },
    emptyAddBtnText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.accentOn,
    },
    itineraryBookingCard: {
      padding: 12,
      borderRadius: 14,
      borderWidth: 1,
      marginBottom: 12,
    },
    itineraryBookingHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 6,
    },
    itineraryKeyIconAura: {
      width: 22,
      height: 22,
      borderRadius: 6,
      backgroundColor: 'rgba(139, 92, 246, 0.16)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    itineraryBookingBadgeText: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.5,
    },
    itineraryBookingStatusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 6,
      backgroundColor: 'rgba(16, 185, 129, 0.12)',
    },
    itineraryBookingStatusText: {
      color: '#10B981',
      fontSize: 10,
      fontWeight: '700',
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    itineraryBookingTitle: {
      fontSize: 14,
      fontWeight: '700',
      marginBottom: 2,
    },
    itineraryBookingSub: {
      fontSize: 12,
      marginBottom: 8,
    },
    itineraryBookingActionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingTop: 6,
      borderTopWidth: 1,
      borderTopColor: theme.isDark
        ? 'rgba(255,255,255,0.06)'
        : 'rgba(0,0,0,0.05)',
    },
    itineraryBookingActionText: {
      color: '#8B5CF6',
      fontSize: 11,
      fontWeight: '700',
    },
  });
