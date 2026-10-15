import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '../../../providers/ThemeProvider';
import { Typography } from '../../../components/ui/Typography';
import { GlassCard } from '../../../components/ui/GlassCard';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { GlobalBackground } from '../../../components/ui/GlobalBackground';
import GlobalLoader from '../../../components/common/GlobalLoader';
import AppIcon from '../../../components/common/AppIcon';
import {
  useTravelerBookingDetail,
  useCancelBookingRequest,
  useBusinessDetail,
} from '../../../hooks/useLocal';
import { VenueLocationMapCard } from '../../../components/local';
import { useMyTrips } from '../../../hooks';
import { networkStateService } from '../../../services/network/networkState';
import { formatAmount } from '../../../utils/formatters';
import { haptics } from '../../../utils/haptics';

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const cancelMutation = useCancelBookingRequest();

  const [showTripPicker, setShowTripPicker] = useState(false);
  const [isOnline, setIsOnline] = useState(
    () => networkStateService.getStatus().isOnline,
  );
  const { data: myTripsData } = useMyTrips();
  const trips =
    (myTripsData as any)?.trips ||
    (Array.isArray(myTripsData) ? myTripsData : []);

  useEffect(() => {
    return networkStateService.subscribe(s => setIsOnline(s.isOnline));
  }, []);

  const { data: booking, isLoading } = useTravelerBookingDetail(id);
  const { data: business } = useBusinessDetail(booking?.businessId);

  if (!booking) {
    if (isLoading) {
      return <GlobalLoader message="Loading booking details..." />;
    }
    return (
      <GlobalBackground>
        <View
          style={[
            styles.container,
            { paddingTop: insets.top + 16, paddingHorizontal: 16 },
          ]}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <AppIcon
              name="arrow-left"
              size={20}
              color={theme.colors.textPrimary}
            />
          </TouchableOpacity>
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              padding: 24,
            }}
          >
            <AppIcon
              name="wifi-off"
              size={48}
              color={theme.colors.textSecondary}
            />
            <Typography
              variant="h3"
              weight="bold"
              style={{
                color: theme.colors.textPrimary,
                marginTop: 16,
                textAlign: 'center',
              }}
            >
              Booking Not Cached Offline
            </Typography>
            <Typography
              variant="body"
              style={{
                color: theme.colors.textSecondary,
                marginTop: 8,
                textAlign: 'center',
                lineHeight: 20,
              }}
            >
              Connect to the internet to load this booking request details.
            </Typography>
            <Button
              title="Back to My Bookings"
              variant="outline"
              size="md"
              style={{ marginTop: 24 }}
              onPress={() => router.back()}
            />
          </View>
        </View>
      </GlobalBackground>
    );
  }

  const handleCancel = () => {
    Alert.alert(
      'Cancel Request',
      'Are you sure you want to cancel this booking request?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelMutation.mutateAsync(booking.id);
              router.back();
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Failed to cancel.');
            }
          },
        },
      ],
    );
  };

  const handleSplitWithGroup = () => {
    haptics.light();
    if (!trips || trips.length === 0) {
      Alert.alert(
        'No Trips Found',
        'Create a trip first to split this booking cost with your travel group.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Create Trip',
            onPress: () => router.push('/(app)/create-trip' as any),
          },
        ],
      );
      return;
    }

    if (trips.length === 1) {
      navigateToSplit(trips[0]._id || trips[0].id);
      return;
    }

    setShowTripPicker(true);
  };

  const navigateToSplit = (targetTripId: string) => {
    setShowTripPicker(false);
    haptics.medium();

    let category = 'other';
    const cat = (booking.businessCategory || '').toLowerCase();
    if (['stay', 'hotel', 'resort', 'homestay', 'hostel'].includes(cat)) {
      category = 'stay';
    } else if (['dining', 'restaurant', 'cafe', 'bakery'].includes(cat)) {
      category = 'food';
    } else if (
      ['rental', 'cab', 'taxi', 'bike_rental', 'car_rental'].includes(cat)
    ) {
      category = 'transport';
    } else if (['activity', 'tour_guide', 'tour_operator'].includes(cat)) {
      category = 'activity';
    }

    router.push({
      pathname: `/(app)/trips/${targetTripId}/add-expense`,
      params: {
        presetTitle: `${booking.businessName || 'Local Booking'} (#${booking.bookingReference})`,
        presetAmount: (booking.priceSnapshotMinor / 100).toString(),
        presetCategory: category,
        presetNotes: `Booking Ref: #${booking.bookingReference}. Reserved at ${booking.businessName}.`,
      },
    } as any);
  };

  const bizFromBooking =
    (booking as any)?.business || (booking as any)?.reservation?.business;
  const venueLatitude =
    business?.latitude ??
    bizFromBooking?.latitude ??
    bizFromBooking?.location?.coordinates?.[1] ??
    (booking as any)?.latitude;
  const venueLongitude =
    business?.longitude ??
    bizFromBooking?.longitude ??
    bizFromBooking?.location?.coordinates?.[0] ??
    (booking as any)?.longitude;
  const venueAddress =
    business?.address ??
    bizFromBooking?.address ??
    bizFromBooking?.location?.address ??
    (booking as any)?.address;
  const venueCity =
    business?.city ??
    bizFromBooking?.city ??
    bizFromBooking?.location?.city ??
    (booking as any)?.city;
  const venueCountry =
    business?.country ??
    bizFromBooking?.country ??
    bizFromBooking?.location?.country ??
    (booking as any)?.country;
  const venuePhone =
    business?.phone ??
    bizFromBooking?.phone ??
    bizFromBooking?.contactInfo?.phone ??
    (booking as any)?.phone;
  const venueGoogleMapsUrl =
    business?.googleMapsUrl ?? bizFromBooking?.googleMapsUrl;

  return (
    <GlobalBackground>
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + (Platform.OS === 'web' ? 16 : 8) },
        ]}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <AppIcon
              name="arrow-left"
              size={20}
              color={theme.colors.textPrimary}
            />
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Typography
              variant="h2"
              weight="bold"
              style={{ color: theme.colors.textPrimary }}
            >
              Booking Request
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary }}
            >
              Ref: #{booking.bookingReference}
            </Typography>
          </View>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={[
            styles.scrollBody,
            { paddingBottom: insets.bottom + 40 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {!isOnline && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 10,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: 'rgba(245, 158, 11, 0.3)',
              }}
            >
              <AppIcon name="wifi-off" size={14} color="#F59E0B" />
              <Typography
                variant="caption"
                weight="bold"
                style={{ color: '#F59E0B', marginLeft: 6 }}
              >
                Offline Mode • Showing on-device cached booking
              </Typography>
            </View>
          )}

          {/* Status Card */}
          <GlassCard variant="subtle" padding="md" style={styles.card}>
            <View style={styles.rowBetween}>
              <Typography
                variant="body"
                weight="bold"
                style={{ color: theme.colors.textPrimary }}
              >
                Current Status
              </Typography>
              <Badge
                label={booking.status}
                variant={
                  booking.status === 'ACCEPTED'
                    ? 'success'
                    : booking.status === 'REQUESTED'
                      ? 'warning'
                      : 'danger'
                }
              />
            </View>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textTertiary, marginTop: 6 }}
            >
              {booking.status === 'REQUESTED'
                ? 'Your request is with the vendor. You will be notified once accepted.'
                : booking.status === 'ACCEPTED'
                  ? 'Your booking is accepted! You may check in on the reserved date.'
                  : 'This booking request is no longer active.'}
            </Typography>
          </GlassCard>

          {/* Details */}
          <GlassCard variant="subtle" padding="md" style={styles.card}>
            <Typography
              variant="body"
              weight="bold"
              style={{ color: theme.colors.textPrimary, marginBottom: 12 }}
            >
              Booking Overview
            </Typography>

            <View
              style={[
                styles.detailRow,
                { borderBottomColor: theme.colors.borderLight },
              ]}
            >
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary }}
              >
                Business:
              </Typography>
              <Typography
                variant="caption"
                weight="bold"
                style={{ color: theme.colors.textPrimary }}
              >
                {booking.businessName || 'Local Business'}
              </Typography>
            </View>

            <View
              style={[
                styles.detailRow,
                { borderBottomColor: theme.colors.borderLight },
              ]}
            >
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary }}
              >
                Date:
              </Typography>
              <Typography
                variant="caption"
                weight="bold"
                style={{ color: theme.colors.textPrimary }}
              >
                {booking.bookingDate}
              </Typography>
            </View>

            {booking.serviceName && (
              <View
                style={[
                  styles.detailRow,
                  { borderBottomColor: theme.colors.borderLight },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary }}
                >
                  Service / Unit:
                </Typography>
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary }}
                >
                  {booking.serviceName}
                </Typography>
              </View>
            )}

            {booking.guestCount && (
              <View
                style={[
                  styles.detailRow,
                  { borderBottomColor: theme.colors.borderLight },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary }}
                >
                  Guests:
                </Typography>
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary }}
                >
                  {booking.guestCount}
                </Typography>
              </View>
            )}

            {booking.notes && (
              <View
                style={[
                  styles.detailRow,
                  {
                    alignItems: 'flex-start',
                    borderBottomColor: theme.colors.borderLight,
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary }}
                >
                  Notes:
                </Typography>
                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textPrimary,
                    flex: 1,
                    textAlign: 'right',
                  }}
                >
                  {booking.notes}
                </Typography>
              </View>
            )}
          </GlassCard>

          {/* Price Snapshot */}
          <GlassCard variant="prominent" padding="md" style={styles.card}>
            <View style={styles.rowBetween}>
              <Typography
                variant="body"
                style={{ color: theme.colors.textSecondary }}
              >
                Immutable Price Snapshot:
              </Typography>
              <Typography
                variant="h3"
                weight="bold"
                style={{ color: theme.colors.primary }}
              >
                {formatAmount(
                  booking.priceSnapshotMinor / 100,
                  booking.currency,
                )}
              </Typography>
            </View>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textTertiary, marginTop: 4 }}
            >
              * Fixed rate confirmed during request generation.
            </Typography>
          </GlassCard>

          {/* Live Interactive Venue Arrival & Navigation Map */}
          <VenueLocationMapCard
            venueName={
              booking.businessName || business?.businessName || 'Booked Venue'
            }
            category={booking.businessCategory || business?.category || 'venue'}
            address={venueAddress}
            city={venueCity}
            country={venueCountry}
            latitude={venueLatitude}
            longitude={venueLongitude}
            googleMapsUrl={venueGoogleMapsUrl}
            phone={venuePhone}
            rating={business?.rating}
            reviewCount={business?.reviewCount}
            cardTitle="Arrival & Venue Location"
            isConfirmedBooking={booking.status === 'ACCEPTED'}
            bookingRef={booking.bookingReference}
          />

          {/* Actions depending on booking status */}
          <View style={{ gap: 8, marginTop: 8 }}>
            {booking.status === 'ACCEPTED' && (
              <>
                <Button
                  title="View Check-in Voucher"
                  variant="primary"
                  size="lg"
                  onPress={() =>
                    router.push(
                      `/(app)/reservations/${booking.reservation?.id || booking.id}` as any,
                    )
                  }
                />
                <Button
                  title="Split Booking Cost with Group"
                  variant="outline"
                  size="lg"
                  onPress={handleSplitWithGroup}
                />
              </>
            )}

            {booking.businessId && (
              <Button
                title="View Business Storefront & Directions"
                variant="outline"
                size="md"
                onPress={() =>
                  router.push(
                    `/(app)/explore/business/${booking.businessId}` as any,
                  )
                }
              />
            )}

            {booking.status === 'REQUESTED' && (
              <Button
                title="Cancel Booking Request"
                variant="danger"
                size="lg"
                loading={cancelMutation.isPending}
                onPress={handleCancel}
              />
            )}
          </View>
        </ScrollView>
      </View>

      {/* Trip Picker Modal */}
      <Modal
        visible={showTripPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTripPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Typography
                variant="h3"
                weight="bold"
                style={{ color: theme.colors.textPrimary }}
              >
                Select Trip to Split
              </Typography>
              <TouchableOpacity
                onPress={() => setShowTripPicker(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <AppIcon
                  name="x"
                  size={20}
                  color={theme.colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <Typography
              variant="caption"
              style={{
                color: theme.colors.textSecondary,
                marginBottom: 16,
              }}
            >
              Choose the trip where this expense will be added and divided among
              members.
            </Typography>

            <ScrollView style={{ maxHeight: 300 }}>
              {trips.map((t: any) => {
                const tripId = t._id || t.id;
                return (
                  <TouchableOpacity
                    key={tripId}
                    style={[
                      styles.tripItem,
                      { borderBottomColor: theme.colors.borderLight },
                    ]}
                    onPress={() => navigateToSplit(tripId)}
                  >
                    <View
                      style={[
                        styles.tripIcon,
                        { backgroundColor: theme.colors.primary + '15' },
                      ]}
                    >
                      <AppIcon
                        name="compass"
                        size={18}
                        color={theme.colors.primary}
                      />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Typography
                        variant="body"
                        weight="semibold"
                        style={{ color: theme.colors.textPrimary }}
                        numberOfLines={1}
                      >
                        {t.title || t.name}
                      </Typography>
                      {t.destination && (
                        <Typography
                          variant="caption"
                          style={{ color: theme.colors.textSecondary }}
                          numberOfLines={1}
                        >
                          {t.destination}
                        </Typography>
                      )}
                    </View>
                    <AppIcon
                      name="chevron-right"
                      size={18}
                      color={theme.colors.textTertiary}
                    />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </GlobalBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  backBtn: {
    padding: 6,
  },
  content: {
    flex: 1,
  },
  scrollBody: {
    paddingHorizontal: 16,
  },
  card: {
    borderRadius: 16,
    marginBottom: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tripItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tripIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
