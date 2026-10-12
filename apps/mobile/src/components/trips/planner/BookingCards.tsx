// src/components/trips/planner/BookingCards.tsx
import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { format, isValid } from 'date-fns';
import { useTheme } from '../../../providers/ThemeProvider';
import {
  IFlightDetail,
  IAccommodationDetail,
  ITransportDetail,
} from '../../../types/travelPlan.types';
import AppIcon from '../../common/AppIcon';
import { GlassCard } from '../../ui/GlassCard';
import { formatCompactCurrency } from '../../../formatters/currency';
import { haptics } from '../../../utils/haptics';
import type { Theme } from '../../../theme';

// ─── Date / Time Helpers ─────────────────────────────────────
function formatSafeTime(timeStr?: string): string {
  if (!timeStr) return '--:--';
  if (timeStr.includes('T')) {
    try {
      const d = new Date(timeStr);
      if (!isNaN(d.getTime())) return format(d, 'hh:mm a');
    } catch {}
  }
  if (timeStr.match(/^\d{1,2}:\d{2}$/)) {
    const [h, m] = timeStr.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${m < 10 ? '0' + m : m} ${ampm}`;
  }
  return timeStr;
}

function formatSafeDate(dateStr?: string): string {
  if (!dateStr) return '--';
  try {
    const d = new Date(dateStr);
    if (isValid(d)) return format(d, 'EEE, MMM d');
  } catch {}
  return dateStr;
}

// ============================================================
// 1. FLIGHT CARD
// ============================================================
export function FlightCard({
  flight,
  onEdit,
  onDelete,
}: {
  flight: IFlightDetail;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const fromCode = (flight.from || 'DEP').substring(0, 3).toUpperCase();
  const toCode = (flight.to || 'ARR').substring(0, 3).toUpperCase();
  const isConfirmed = flight.status === 'confirmed' || !flight.status;

  return (
    <GlassCard style={styles.bookingCard} intensity={theme.isDark ? 16 : 8}>
      {/* Top Row: Airline, Flight No, Status, Sleek Circular Actions */}
      <View style={styles.cardHeaderRow}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.iconAura,
              {
                backgroundColor: theme.isDark
                  ? 'rgba(59, 130, 246, 0.16)'
                  : 'rgba(37, 99, 235, 0.08)',
              },
            ]}
          >
            <AppIcon name="plane" size={15} color={theme.colors.primary} />
          </View>
          <View style={styles.titleColumn}>
            <Text style={styles.primaryTitle} numberOfLines={1}>
              {flight.airline || 'Flight Reservation'}
            </Text>
            <Text style={styles.secondarySub}>
              {flight.flightNo ? `#${flight.flightNo}` : 'Direct flight'}
            </Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <View
            style={[
              styles.statusBadge,
              isConfirmed
                ? styles.statusBadgeSuccess
                : styles.statusBadgePending,
            ]}
          >
            <View
              style={[
                styles.statusDot,
                isConfirmed ? styles.statusDotSuccess : styles.statusDotPending,
              ]}
            />
            <Text
              style={[
                styles.statusBadgeText,
                isConfirmed
                  ? styles.statusTextSuccess
                  : styles.statusTextPending,
              ]}
            >
              {isConfirmed ? 'Confirmed' : 'Pending'}
            </Text>
          </View>

          <Pressable
            onPress={() => {
              haptics.light();
              onEdit();
            }}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.pressedState,
            ]}
            hitSlop={8}
            accessibilityLabel="Edit flight reservation"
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
              onDelete();
            }}
            style={({ pressed }) => [
              styles.actionButton,
              styles.deleteButton,
              pressed && styles.pressedState,
            ]}
            hitSlop={8}
            accessibilityLabel="Delete flight reservation"
          >
            <AppIcon name="trash-2" size={13} color={theme.colors.danger} />
          </Pressable>
        </View>
      </View>

      {/* Middle Row: Route & Times */}
      <View style={styles.flightRouteStrip}>
        <View style={styles.airportBlock}>
          <Text style={styles.airportCode}>{fromCode}</Text>
          <Text style={styles.airportCity} numberOfLines={1}>
            {flight.from || 'Origin'}
          </Text>
        </View>

        <View style={styles.flightMidTrack}>
          <View style={styles.trackLine} />
          <View
            style={[
              styles.planeIconMid,
              { backgroundColor: theme.colors.surface },
            ]}
          >
            <AppIcon name="plane" size={12} color={theme.colors.primary} />
          </View>
          <View style={styles.trackLine} />
        </View>

        <View style={[styles.airportBlock, { alignItems: 'flex-end' }]}>
          <Text style={styles.airportCode}>{toCode}</Text>
          <Text style={styles.airportCity} numberOfLines={1}>
            {flight.to || 'Destination'}
          </Text>
        </View>
      </View>

      {/* Bottom Row: Date, Time, Cost, PNR */}
      <View style={styles.cardFooterRow}>
        <View style={styles.footerLeftMeta}>
          <View style={styles.metaItem}>
            <AppIcon
              name="calendar"
              size={12}
              color={theme.colors.textTertiary}
            />
            <Text style={styles.metaText}>{formatSafeDate(flight.date)}</Text>
          </View>
          {flight.time ? (
            <View style={styles.metaItem}>
              <AppIcon
                name="clock"
                size={12}
                color={theme.colors.textTertiary}
              />
              <Text style={styles.metaText}>{formatSafeTime(flight.time)}</Text>
            </View>
          ) : null}
          {flight.confirmationNo ? (
            <View style={styles.metaBadge}>
              <AppIcon
                name="file-text"
                size={11}
                color={theme.colors.textSecondary}
              />
              <Text style={styles.metaCodeText}>{flight.confirmationNo}</Text>
            </View>
          ) : null}
        </View>

        {flight.cost != null && flight.cost > 0 ? (
          <Text style={styles.costText}>
            {formatCompactCurrency(flight.cost)}
          </Text>
        ) : null}
      </View>
    </GlassCard>
  );
}

// ============================================================
// 2. HOTEL / ACCOMMODATION CARD
// ============================================================
export function HotelCard({
  hotel,
  onEdit,
  onDelete,
}: {
  hotel: IAccommodationDetail;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isConfirmed = hotel.status === 'confirmed' || !hotel.status;

  return (
    <GlassCard style={styles.bookingCard} intensity={theme.isDark ? 16 : 8}>
      {/* Top Row: Hotel Name, Status, Sleek Circular Actions */}
      <View style={styles.cardHeaderRow}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.iconAura,
              {
                backgroundColor: theme.isDark
                  ? 'rgba(245, 158, 11, 0.16)'
                  : 'rgba(245, 158, 11, 0.08)',
              },
            ]}
          >
            <AppIcon name="home" size={15} color="#F59E0B" />
          </View>
          <View style={styles.titleColumn}>
            <Text style={styles.primaryTitle} numberOfLines={1}>
              {hotel.hotelName || 'Hotel Booking'}
            </Text>
            <Text style={styles.secondarySub} numberOfLines={1}>
              {hotel.address || 'Location on file'}
            </Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <View
            style={[
              styles.statusBadge,
              isConfirmed
                ? styles.statusBadgeSuccess
                : styles.statusBadgePending,
            ]}
          >
            <View
              style={[
                styles.statusDot,
                isConfirmed ? styles.statusDotSuccess : styles.statusDotPending,
              ]}
            />
            <Text
              style={[
                styles.statusBadgeText,
                isConfirmed
                  ? styles.statusTextSuccess
                  : styles.statusTextPending,
              ]}
            >
              {isConfirmed ? 'Confirmed' : 'Pending'}
            </Text>
          </View>

          <Pressable
            onPress={() => {
              haptics.light();
              onEdit();
            }}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.pressedState,
            ]}
            hitSlop={8}
            accessibilityLabel="Edit hotel reservation"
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
              onDelete();
            }}
            style={({ pressed }) => [
              styles.actionButton,
              styles.deleteButton,
              pressed && styles.pressedState,
            ]}
            hitSlop={8}
            accessibilityLabel="Delete hotel reservation"
          >
            <AppIcon name="trash-2" size={13} color={theme.colors.danger} />
          </Pressable>
        </View>
      </View>

      {/* Check-In / Check-Out Strip */}
      <View style={styles.datesSpanRow}>
        <View style={styles.dateBlock}>
          <Text style={styles.dateBlockLabel}>CHECK-IN</Text>
          <Text style={styles.dateBlockValue}>
            {formatSafeDate(hotel.checkIn)}
          </Text>
        </View>
        <View style={styles.dateSpanArrow}>
          <AppIcon
            name="arrow-right"
            size={12}
            color={theme.colors.textTertiary}
          />
        </View>
        <View style={[styles.dateBlock, { alignItems: 'flex-end' }]}>
          <Text style={styles.dateBlockLabel}>CHECK-OUT</Text>
          <Text style={styles.dateBlockValue}>
            {formatSafeDate(hotel.checkOut)}
          </Text>
        </View>
      </View>

      {/* Footer Row */}
      <View style={styles.cardFooterRow}>
        <View style={styles.footerLeftMeta}>
          {hotel.confirmationNo ? (
            <View style={styles.metaBadge}>
              <AppIcon
                name="file-text"
                size={11}
                color={theme.colors.textSecondary}
              />
              <Text style={styles.metaCodeText}>
                Conf: {hotel.confirmationNo}
              </Text>
            </View>
          ) : null}
          {hotel.contact ? (
            <View style={styles.metaItem}>
              <AppIcon
                name="phone"
                size={11}
                color={theme.colors.textTertiary}
              />
              <Text style={styles.metaText}>{hotel.contact}</Text>
            </View>
          ) : null}
        </View>

        {hotel.cost != null && hotel.cost > 0 ? (
          <Text style={styles.costText}>
            {formatCompactCurrency(hotel.cost)}
          </Text>
        ) : null}
      </View>
    </GlassCard>
  );
}

// ============================================================
// 3. TRANSPORT CARD
// ============================================================
export function TransportCard({
  transport,
  onEdit,
  onDelete,
}: {
  transport: ITransportDetail;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isConfirmed = transport.status === 'confirmed' || !transport.status;

  return (
    <GlassCard style={styles.bookingCard} intensity={theme.isDark ? 16 : 8}>
      {/* Top Row: Operator, Type, Status, Sleek Circular Actions */}
      <View style={styles.cardHeaderRow}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.iconAura,
              {
                backgroundColor: theme.isDark
                  ? 'rgba(16, 185, 129, 0.16)'
                  : 'rgba(16, 185, 129, 0.08)',
              },
            ]}
          >
            <AppIcon name="navigation" size={15} color="#10B981" />
          </View>
          <View style={styles.titleColumn}>
            <Text style={styles.primaryTitle} numberOfLines={1}>
              {transport.operator || 'Transit / Transfer'}
            </Text>
            <Text style={styles.secondarySub} numberOfLines={1}>
              {(transport.type || 'Travel').toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <View
            style={[
              styles.statusBadge,
              isConfirmed
                ? styles.statusBadgeSuccess
                : styles.statusBadgePending,
            ]}
          >
            <View
              style={[
                styles.statusDot,
                isConfirmed ? styles.statusDotSuccess : styles.statusDotPending,
              ]}
            />
            <Text
              style={[
                styles.statusBadgeText,
                isConfirmed
                  ? styles.statusTextSuccess
                  : styles.statusTextPending,
              ]}
            >
              {isConfirmed ? 'Confirmed' : 'Pending'}
            </Text>
          </View>

          <Pressable
            onPress={() => {
              haptics.light();
              onEdit();
            }}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.pressedState,
            ]}
            hitSlop={8}
            accessibilityLabel="Edit transport reservation"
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
              onDelete();
            }}
            style={({ pressed }) => [
              styles.actionButton,
              styles.deleteButton,
              pressed && styles.pressedState,
            ]}
            hitSlop={8}
            accessibilityLabel="Delete transport reservation"
          >
            <AppIcon name="trash-2" size={13} color={theme.colors.danger} />
          </Pressable>
        </View>
      </View>

      {/* Route row */}
      {transport.from || transport.to ? (
        <View style={styles.datesSpanRow}>
          <View style={styles.dateBlock}>
            <Text style={styles.dateBlockLabel}>PICKUP</Text>
            <Text style={styles.dateBlockValue}>
              {transport.from || 'Origin'}
            </Text>
          </View>
          <View style={styles.dateSpanArrow}>
            <AppIcon
              name="arrow-right"
              size={12}
              color={theme.colors.textTertiary}
            />
          </View>
          <View style={[styles.dateBlock, { alignItems: 'flex-end' }]}>
            <Text style={styles.dateBlockLabel}>DROPOFF</Text>
            <Text style={styles.dateBlockValue}>
              {transport.to || 'Destination'}
            </Text>
          </View>
        </View>
      ) : null}

      {/* Footer Row */}
      <View style={styles.cardFooterRow}>
        <View style={styles.footerLeftMeta}>
          <View style={styles.metaItem}>
            <AppIcon
              name="calendar"
              size={12}
              color={theme.colors.textTertiary}
            />
            <Text style={styles.metaText}>
              {formatSafeDate(transport.date)}
            </Text>
          </View>
          {transport.time ? (
            <View style={styles.metaItem}>
              <AppIcon
                name="clock"
                size={12}
                color={theme.colors.textTertiary}
              />
              <Text style={styles.metaText}>
                {formatSafeTime(transport.time)}
              </Text>
            </View>
          ) : null}
          {transport.pnr ? (
            <View style={styles.metaBadge}>
              <AppIcon
                name="file-text"
                size={11}
                color={theme.colors.textSecondary}
              />
              <Text style={styles.metaCodeText}>PNR: {transport.pnr}</Text>
            </View>
          ) : null}
        </View>

        {transport.cost != null && transport.cost > 0 ? (
          <Text style={styles.costText}>
            {formatCompactCurrency(transport.cost)}
          </Text>
        ) : null}
      </View>
    </GlassCard>
  );
}

// ─── Styles ───────────────────────────────────────────────────

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    bookingCard: {
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(15, 23, 42, 0.08)',
      padding: 14,
      gap: 12,
      ...Platform.select({
        web: {
          boxShadow: theme.isDark
            ? '0 2px 8px rgba(0,0,0,0.3)'
            : '0 2px 6px rgba(0,0,0,0.04)',
        } as any,
        default: {
          elevation: 1,
        },
      }),
    },
    cardHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
    },
    iconAura: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    titleColumn: {
      flex: 1,
      gap: 2,
    },
    primaryTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      letterSpacing: -0.2,
    },
    secondarySub: {
      fontSize: 11.5,
      fontWeight: '500',
      color: theme.colors.textSecondary,
    },
    headerRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
      borderWidth: 1,
    },
    statusBadgeSuccess: {
      backgroundColor: theme.isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
      borderColor: theme.isDark ? 'rgba(16, 185, 129, 0.3)' : '#A7F3D0',
    },
    statusBadgePending: {
      backgroundColor: theme.isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
      borderColor: theme.isDark ? 'rgba(245, 158, 11, 0.3)' : '#FDE68A',
    },
    statusDot: {
      width: 5,
      height: 5,
      borderRadius: 3,
    },
    statusDotSuccess: {
      backgroundColor: '#10B981',
    },
    statusDotPending: {
      backgroundColor: '#F59E0B',
    },
    statusBadgeText: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.3,
    },
    statusTextSuccess: {
      color: theme.isDark ? '#34D399' : '#059669',
    },
    statusTextPending: {
      color: theme.isDark ? '#FBBF24' : '#D97706',
    },
    actionButton: {
      width: 28,
      height: 28,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.07)'
        : 'rgba(15, 23, 42, 0.05)',
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(15, 23, 42, 0.06)',
    },
    deleteButton: {
      backgroundColor: theme.isDark ? 'rgba(239, 68, 68, 0.12)' : '#FEE2E2',
      borderColor: theme.isDark ? 'rgba(239, 68, 68, 0.25)' : '#FECACA',
    },
    pressedState: {
      opacity: 0.7,
      transform: [{ scale: 0.95 }],
    },

    // Flight Route Strip
    flightRouteStrip: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 12,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.03)'
        : 'rgba(15, 23, 42, 0.03)',
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.06)'
        : 'rgba(15, 23, 42, 0.05)',
    },
    airportBlock: {
      flex: 1,
      gap: 1,
    },
    airportCode: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      letterSpacing: 0.5,
    },
    airportCity: {
      fontSize: 11,
      fontWeight: '500',
      color: theme.colors.textSecondary,
    },
    flightMidTrack: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      flex: 1,
      justifyContent: 'center',
      gap: 4,
    },
    trackLine: {
      flex: 1,
      height: 1,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.12)'
        : 'rgba(15, 23, 42, 0.12)',
    },
    planeIconMid: {
      padding: 4,
      borderRadius: 999,
    },

    // Hotel & Transport Dates Span
    datesSpanRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 12,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.03)'
        : 'rgba(15, 23, 42, 0.03)',
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.06)'
        : 'rgba(15, 23, 42, 0.05)',
    },
    dateBlock: {
      gap: 2,
    },
    dateSpanArrow: {
      paddingHorizontal: 6,
    },
    dateBlockLabel: {
      fontSize: 9,
      fontWeight: '700',
      color: theme.colors.textTertiary,
      letterSpacing: 0.5,
    },
    dateBlockValue: {
      fontSize: 12.5,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },

    // Footer
    cardFooterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderTopWidth: 1,
      borderTopColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.06)'
        : 'rgba(15, 23, 42, 0.05)',
      paddingTop: 10,
    },
    footerLeftMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 10,
    },
    metaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    metaBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 6,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.05)'
        : 'rgba(15, 23, 42, 0.04)',
    },
    metaText: {
      fontSize: 11.5,
      fontWeight: '500',
      color: theme.colors.textSecondary,
    },
    metaCodeText: {
      fontSize: 11,
      fontWeight: '600',
      color: theme.colors.textPrimary,
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    costText: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      letterSpacing: -0.2,
    },
  });
