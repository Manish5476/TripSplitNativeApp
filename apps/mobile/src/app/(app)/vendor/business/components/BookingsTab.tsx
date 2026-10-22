import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { BookingCard } from '../../../../../components/local';
import { RejectBookingModal } from '../../../../../components/local/RejectBookingModal';
import { EmptyState } from '../../../../../components/ui/EmptyState';
import { haptics } from '../../../../../utils/haptics';

interface BookingsTabProps {
  bookingRequests: any[];
  onAccept: (bookingId: string) => void;
  onDecline: (bookingId: string, reason?: string) => void;
  isUpdatingStatus: boolean;
}

type BookingFilter = 'ALL' | 'PENDING' | 'ACCEPTED' | 'COMPLETED' | 'DECLINED';

export function BookingsTab({
  bookingRequests,
  onAccept,
  onDecline,
  isUpdatingStatus,
}: BookingsTabProps) {
  const theme = useTheme();
  const [filter, setFilter] = useState<BookingFilter>('ALL');
  const [rejectTargetBooking, setRejectTargetBooking] = useState<any | null>(
    null,
  );

  const safeRequests: any[] = useMemo(() => {
    if (Array.isArray(bookingRequests)) return bookingRequests;
    const raw = bookingRequests as any;
    if (Array.isArray(raw?.requests)) return raw.requests;
    if (Array.isArray(raw?.bookings)) return raw.bookings;
    if (Array.isArray(raw?.data)) return raw.data;
    return [];
  }, [bookingRequests]);

  const counts = useMemo(() => {
    return {
      all: safeRequests.length,
      pending: safeRequests.filter(r => {
        const s = (r?.status || '').toUpperCase();
        return s === 'REQUESTED' || s === 'PENDING';
      }).length,
      accepted: safeRequests.filter(r => {
        const s = (r?.status || '').toUpperCase();
        return s === 'ACCEPTED' || s === 'CONFIRMED';
      }).length,
      completed: safeRequests.filter(r => {
        const s = (r?.status || '').toUpperCase();
        return s === 'COMPLETED';
      }).length,
      declined: safeRequests.filter(r => {
        const s = (r?.status || '').toUpperCase();
        return (
          s === 'DECLINED' ||
          s === 'REJECTED' ||
          s === 'CANCELLED' ||
          s === 'EXPIRED'
        );
      }).length,
    };
  }, [safeRequests]);

  const filteredRequests = useMemo(() => {
    return safeRequests.filter(r => {
      if (!r) return false;
      const s = (r?.status || '').toUpperCase();
      if (filter === 'ALL') return true;
      if (filter === 'PENDING') return s === 'REQUESTED' || s === 'PENDING';
      if (filter === 'ACCEPTED') return s === 'ACCEPTED' || s === 'CONFIRMED';
      if (filter === 'COMPLETED') return s === 'COMPLETED';
      if (filter === 'DECLINED') {
        return (
          s === 'DECLINED' ||
          s === 'REJECTED' ||
          s === 'CANCELLED' ||
          s === 'EXPIRED'
        );
      }
      return true;
    });
  }, [safeRequests, filter]);

  const handleConfirmDecline = (reason: string) => {
    if (!rejectTargetBooking) return;
    const bookingId = rejectTargetBooking.id || rejectTargetBooking._id;
    if (bookingId) {
      onDecline(bookingId, reason);
    }
    setRejectTargetBooking(null);
  };

  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Direct Booking Requests ({safeRequests.length})
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Traveler reservation inquiries pending your confirmation
        </Text>
      </View>

      {/* Filter Tabs Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterStrip}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.selection();
            setFilter('ALL');
          }}
          style={[
            styles.filterTab,
            {
              backgroundColor:
                filter === 'ALL' ? theme.colors.primary : theme.colors.surface,
              borderColor:
                filter === 'ALL'
                  ? theme.colors.primary
                  : theme.colors.borderLight,
            },
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              {
                color:
                  filter === 'ALL'
                    ? theme.colors.textInverse
                    : theme.colors.textPrimary,
              },
            ]}
          >
            All ({counts.all})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.selection();
            setFilter('PENDING');
          }}
          style={[
            styles.filterTab,
            {
              backgroundColor:
                filter === 'PENDING'
                  ? theme.colors.primary
                  : theme.colors.surface,
              borderColor:
                filter === 'PENDING'
                  ? theme.colors.primary
                  : theme.colors.borderLight,
            },
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              {
                color:
                  filter === 'PENDING'
                    ? theme.colors.textInverse
                    : theme.colors.textPrimary,
              },
            ]}
          >
            Pending ({counts.pending})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.selection();
            setFilter('ACCEPTED');
          }}
          style={[
            styles.filterTab,
            {
              backgroundColor:
                filter === 'ACCEPTED'
                  ? theme.colors.primary
                  : theme.colors.surface,
              borderColor:
                filter === 'ACCEPTED'
                  ? theme.colors.primary
                  : theme.colors.borderLight,
            },
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              {
                color:
                  filter === 'ACCEPTED'
                    ? theme.colors.textInverse
                    : theme.colors.textPrimary,
              },
            ]}
          >
            Accepted ({counts.accepted})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.selection();
            setFilter('COMPLETED');
          }}
          style={[
            styles.filterTab,
            {
              backgroundColor:
                filter === 'COMPLETED'
                  ? theme.colors.primary
                  : theme.colors.surface,
              borderColor:
                filter === 'COMPLETED'
                  ? theme.colors.primary
                  : theme.colors.borderLight,
            },
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              {
                color:
                  filter === 'COMPLETED'
                    ? theme.colors.textInverse
                    : theme.colors.textPrimary,
              },
            ]}
          >
            Completed ({counts.completed})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.selection();
            setFilter('DECLINED');
          }}
          style={[
            styles.filterTab,
            {
              backgroundColor:
                filter === 'DECLINED'
                  ? theme.colors.primary
                  : theme.colors.surface,
              borderColor:
                filter === 'DECLINED'
                  ? theme.colors.primary
                  : theme.colors.borderLight,
            },
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              {
                color:
                  filter === 'DECLINED'
                    ? theme.colors.textInverse
                    : theme.colors.textPrimary,
              },
            ]}
          >
            Declined ({counts.declined})
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Bookings Feed */}
      {filteredRequests.length === 0 ? (
        <EmptyState
          icon="calendar"
          title={`No ${filter !== 'ALL' ? filter.toLowerCase() : ''} requests`}
          description={
            filter === 'ALL'
              ? 'Inbound reservation inquiries from travelers will appear here in real time.'
              : `There are currently no booking requests matching the "${filter.toLowerCase()}" filter.`
          }
          actionLabel={filter !== 'ALL' ? 'Show All Requests' : undefined}
          onAction={filter !== 'ALL' ? () => setFilter('ALL') : undefined}
        />
      ) : (
        filteredRequests.map((req, idx) => {
          const reqId = req?.id || req?._id;
          return (
            <BookingCard
              key={reqId || req?.bookingReference || String(idx)}
              booking={req}
              isVendor={true}
              onAccept={() => onAccept?.(reqId)}
              onCancel={() => setRejectTargetBooking(req)}
              onPress={() => {
                if (reqId) {
                  haptics.light();
                  router.push(`/(app)/bookings/${reqId}` as any);
                }
              }}
            />
          );
        })
      )}

      {/* Reject Booking Modal */}
      <RejectBookingModal
        visible={!!rejectTargetBooking}
        onClose={() => setRejectTargetBooking(null)}
        bookingReference={rejectTargetBooking?.bookingReference}
        guestName={rejectTargetBooking?.travelerName}
        onConfirm={handleConfirmDecline}
        isLoading={isUpdatingStatus}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  headerRow: {
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  filterStrip: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
    marginBottom: 6,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
