import React from 'react';
import { View, StyleSheet } from 'react-native';
import { VendorBookingsContent } from '../../../../../components/vendor/VendorBookingsContent';
import type { VendorSheetAction } from '../../../../../components/local/BookingRequestSheet';

interface BookingsTabProps {
  businessId?: string;
  bookingRequests?: any[];
  onAccept?: (bookingId: string) => void;
  onDecline?: (bookingId: string, reason?: string) => void;
  onAction?: (
    bookingId: string,
    status: VendorSheetAction,
    reason?: string,
  ) => Promise<void> | void;
  isUpdatingStatus?: boolean;
}

/**
 * Business Detail -> Bookings tab now embeds the unified Phase 4 Booking Inbox
 * filtered to the current business, retiring duplicate request/reservation splits.
 */
export function BookingsTab({ businessId }: BookingsTabProps) {
  return (
    <View style={styles.container}>
      <VendorBookingsContent embedded businessId={businessId} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
