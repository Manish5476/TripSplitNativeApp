import React, { useState } from 'react';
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
} from '../../../hooks/useLocal';
import { useMyTrips } from '../../../hooks';
import { formatAmount } from '../../../utils/formatters';
import { haptics } from '../../../utils/haptics';

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const cancelMutation = useCancelBookingRequest();

  const [showTripPicker, setShowTripPicker] = useState(false);
  const { data: myTripsData } = useMyTrips();
  const trips =
    (myTripsData as any)?.trips ||
    (Array.isArray(myTripsData) ? myTripsData : []);

  const { data: booking, isLoading } = useTravelerBookingDetail(id);

  if (isLoading || !booking) {
    return <GlobalLoader message="Loading booking details..." />;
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
