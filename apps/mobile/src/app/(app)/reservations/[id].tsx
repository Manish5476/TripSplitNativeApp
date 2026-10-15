import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Linking,
  Share,
  Alert,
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
import { VoucherQRCode } from '../../../components/local/VoucherQRCode';
import { VenueLocationMapCard } from '../../../components/local/VenueLocationMapCard';
import { useTravelerReservationDetail } from '../../../hooks/useLocal';
import { useMyTrips } from '../../../hooks';
import { tripsApi } from '../../../services/api/trips.api';
import { offlineVoucherVault } from '../../../services/local/offlineVoucherVault';
import { networkStateService } from '../../../services/network/networkState';
import { formatAmount } from '../../../utils/formatters';
import { haptics } from '../../../utils/haptics';
import { showToast } from '../../../utils/toast';

export default function ReservationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const { data: reservation, isLoading } = useTravelerReservationDetail(id);
  const { data: myTripsData } = useMyTrips();
  const trips =
    myTripsData?.pages?.flatMap((p: any) => p?.trips || []) ||
    (myTripsData as any)?.trips ||
    (Array.isArray(myTripsData) ? myTripsData : []);

  const [showPinModal, setShowPinModal] = useState(false);
  const [isPinning, setIsPinning] = useState(false);
  const [isOnline, setIsOnline] = useState(
    () => networkStateService.getStatus().isOnline,
  );
  const [isSavedOffline, setIsSavedOffline] = useState(() =>
    offlineVoucherVault.isVoucherSaved(id),
  );

  useEffect(() => {
    const unsub = networkStateService.subscribe(s => {
      setIsOnline(s.isOnline);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (reservation) {
      offlineVoucherVault.saveVoucher(reservation);
      setIsSavedOffline(true);
    }
  }, [reservation]);

  const handleManualSaveOffline = () => {
    if (reservation) {
      offlineVoucherVault.saveVoucher(reservation);
      setIsSavedOffline(true);
      haptics.success();
      showToast.success(
        'Saved to Offline Vault! 📱',
        'Available anytime in remote areas with zero network.',
      );
    }
  };

  if (!reservation) {
    if (isLoading) {
      return <GlobalLoader message="Loading reservation voucher..." />;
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
              Voucher Not Available Offline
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
              This reservation has not yet been cached on this phone. Connect to
              the internet once to store your digital check-in pass.
            </Typography>
            <Button
              title="Go Back to Bookings"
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

  const biz = reservation.business as any;
  const bookingRef =
    reservation.bookingReference || reservation.id?.slice(0, 8)?.toUpperCase();
  const phone =
    biz?.phone || biz?.contactInfo?.phone || (reservation as any).businessPhone;
  const address =
    biz?.address ||
    biz?.location?.address ||
    (reservation as any).businessAddress ||
    (reservation as any).businessLocation;

  // Directions handler
  const handleOpenDirections = () => {
    haptics.light();
    const lat =
      biz?.latitude ??
      biz?.location?.coordinates?.[1] ??
      (reservation as any).businessLatitude;
    const lng =
      biz?.longitude ??
      biz?.location?.coordinates?.[0] ??
      (reservation as any).businessLongitude;
    const venueName =
      biz?.businessName || biz?.name || reservation.businessName || 'Venue';
    const label = encodeURIComponent(venueName);

    let url: string | undefined;
    if (typeof lat === 'number' && typeof lng === 'number') {
      url = Platform.select({
        ios: `maps:0,0?q=${label}@${lat},${lng}`,
        android: `geo:0,0?q=${lat},${lng}(${label})`,
        default: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
      });
    } else if (address) {
      const q = encodeURIComponent(address);
      url = Platform.select({
        ios: `maps:0,0?q=${q}`,
        android: `geo:0,0?q=${q}`,
        default: `https://www.google.com/maps/search/?api=1&query=${q}`,
      });
    }

    if (url) {
      Linking.openURL(url).catch(() => {
        Linking.openURL(
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueName)}`,
        );
      });
    } else {
      Alert.alert(
        'Location Unavailable',
        'No exact coordinates or address found for this venue.',
      );
    }
  };

  // Call venue handler
  const handleCallVenue = () => {
    if (phone) {
      haptics.light();
      Linking.openURL(`tel:${phone}`);
    }
  };

  // Share voucher handler
  const handleShareVoucher = async () => {
    try {
      haptics.light();
      await Share.share({
        title: `Voucher: ${reservation.businessName}`,
        message: `🎟️ Confirmed Digital Check-in Voucher\n\nVenue: ${reservation.businessName || 'Verified Experience'}\nBooking Ref: #${bookingRef}\nDate: ${reservation.bookingDate}\nService: ${reservation.serviceName || 'General Service'}\nStatus: Confirmed & Guaranteed\n\nPresent this code upon arrival for express check-in.`,
      });
    } catch {}
  };

  // Pin to Trip Planner handler
  const handlePinPress = () => {
    haptics.light();
    if (!trips || trips.length === 0) {
      Alert.alert(
        'No Trips Available',
        'Create a trip first to sync this reservation to your itinerary or accommodations.',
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
      executePin(trips[0]._id || trips[0].id);
      return;
    }

    setShowPinModal(true);
  };

  const executePin = async (targetTripId: string) => {
    setIsPinning(true);
    try {
      const bookingType = (
        reservation.bookingType ||
        (reservation as any).businessCategory ||
        ''
      ).toLowerCase();
      const isStay = [
        'stay',
        'hotel',
        'resort',
        'homestay',
        'hostel',
        'villa',
      ].some(k => bookingType.includes(k));

      // 1. Add as Itinerary Stop
      try {
        const emoji = isStay
          ? '🏨'
          : bookingType.includes('dine') || bookingType.includes('food')
            ? '🍽️'
            : bookingType.includes('rent')
              ? '🚗'
              : '🎒';
        await tripsApi.addStop(targetTripId, {
          name: `${reservation.businessName || 'Venue'} - ${reservation.serviceName || 'Booking'}`.substring(
            0,
            100,
          ),
          emoji,
          country: (biz?.country || 'IND').substring(0, 3).toUpperCase(),
          location: {
            lat: biz?.latitude ?? (reservation as any).businessLatitude,
            lng: biz?.longitude ?? (reservation as any).businessLongitude,
            formattedAddress: address || '',
          },
          currency: reservation.currency || 'INR',
          startDate: reservation.startAt || undefined,
          endDate: reservation.endAt || undefined,
          budget: reservation.priceSnapshotMinor
            ? reservation.priceSnapshotMinor / 100
            : undefined,
          notes: `Confirmed Reservation #${bookingRef}`,
          clientOperationId: `booking_${reservation.id || bookingRef}`,
        });
      } catch (stopErr: any) {
        console.warn('Could not auto-add stop subdocument:', stopErr);
      }

      // 2. Also register in Accommodations or Itinerary
      if (isStay) {
        await tripsApi.addAccommodation(targetTripId, {
          hotelName: reservation.businessName || 'Booked Accommodation',
          address: address || '',
          checkIn: reservation.startAt
            ? new Date(reservation.startAt).toISOString().split('T')[0]
            : reservation.bookingDate || '',
          checkOut: reservation.endAt
            ? new Date(reservation.endAt).toISOString().split('T')[0]
            : reservation.bookingDate || '',
          confirmationNo: bookingRef,
          contact: phone || '',
          cost: (reservation.priceSnapshotMinor || 0) / 100,
          status: 'confirmed',
          notes: `Wakeru Local reservation #${bookingRef}`,
        });
      } else {
        await tripsApi.addItineraryDay(targetTripId, {
          date:
            reservation.bookingDate || new Date().toISOString().split('T')[0],
          day: 'Scheduled Reservation',
          destination: reservation.businessName || 'Local Activity',
          transport: '',
          accommodation: '',
          notes: `Reserved: ${reservation.serviceName || reservation.businessName} (Ref: #${bookingRef})`,
          location: address || '',
        });
      }

      showToast.success(
        'Synced to Trip Itinerary! 📍',
        'Reservation added to stops & itinerary plan.',
      );

      setShowPinModal(false);
    } catch (err: any) {
      Alert.alert(
        'Sync Error',
        err?.message || 'Could not pin reservation to trip planner.',
      );
    } finally {
      setIsPinning(false);
    }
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
              Confirmed Reservation
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary }}
            >
              Digital Check-in Voucher
            </Typography>
          </View>

          <TouchableOpacity
            onPress={handleShareVoucher}
            style={styles.shareBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <AppIcon name="share-2" size={18} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={[
            styles.scrollBody,
            { paddingBottom: insets.bottom + 40 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Confirmed Banner */}
          <GlassCard variant="prominent" padding="md" style={styles.bannerCard}>
            <View style={styles.badgeRow}>
              <Badge label="✓ CONFIRMED & GUARANTEED" variant="verified" />
              <Typography
                variant="caption"
                weight="bold"
                style={{ color: theme.colors.primary }}
              >
                Ref #{bookingRef}
              </Typography>
            </View>
            <Typography
              variant="h3"
              weight="bold"
              style={{ color: theme.colors.textPrimary, marginTop: 10 }}
            >
              {reservation.businessName || 'Verified Experience'}
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginTop: 2 }}
            >
              Present this digital voucher upon arrival for guaranteed check-in.
            </Typography>
          </GlassCard>

          {/* Offline Status & Quick Vault Save Strip */}
          <View style={styles.offlineStatusRow}>
            <View style={styles.offlineStatusPill}>
              <AppIcon
                name={
                  !isOnline
                    ? 'wifi-off'
                    : isSavedOffline
                      ? 'check-circle'
                      : 'cloud'
                }
                size={14}
                color={!isOnline ? '#F59E0B' : '#10B981'}
              />
              <Typography
                variant="caption"
                weight="bold"
                style={{
                  color: !isOnline ? '#F59E0B' : '#10B981',
                  marginLeft: 6,
                  fontSize: 11,
                }}
              >
                {!isOnline
                  ? 'OFFLINE PASS ACTIVE'
                  : isSavedOffline
                    ? 'SAVED OFFLINE ON PHONE'
                    : 'READY TO CACHE'}
              </Typography>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleManualSaveOffline}
              style={[
                styles.saveOfflineBtn,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <AppIcon
                name={isSavedOffline ? 'check' : 'download'}
                size={13}
                color={theme.colors.primary}
              />
              <Typography
                variant="caption"
                weight="bold"
                style={{
                  color: theme.colors.primary,
                  marginLeft: 4,
                  fontSize: 11,
                }}
              >
                {isSavedOffline ? 'Saved Offline' : 'Save Offline'}
              </Typography>
            </TouchableOpacity>
          </View>

          {!isOnline && (
            <GlassCard
              variant="subtle"
              padding="sm"
              style={[
                styles.offlineNoticeCard,
                {
                  backgroundColor: 'rgba(245, 158, 11, 0.08)',
                  borderColor: 'rgba(245, 158, 11, 0.3)',
                },
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <AppIcon name="shield-check" size={16} color="#F59E0B" />
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: '#F59E0B', marginLeft: 6 }}
                >
                  Remote Check-in Pass Verified
                </Typography>
              </View>
              <Typography
                variant="caption"
                style={{
                  color: theme.colors.textSecondary,
                  marginTop: 4,
                  lineHeight: 16,
                }}
              >
                You are offline. This official pass is secured on your device.
                Show the QR code below or state Reference #{bookingRef} for
                instant check-in.
              </Typography>
            </GlassCard>
          )}

          {/* Interactive QR Check-in Pass */}
          <GlassCard variant="subtle" padding="md" style={styles.card}>
            <VoucherQRCode code={bookingRef} size={170} />
          </GlassCard>

          {/* Quick Actions Row */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleOpenDirections}
              style={[
                styles.actionPill,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <AppIcon
                name="navigation"
                size={15}
                color={theme.colors.primary}
              />
              <Typography
                variant="caption"
                weight="bold"
                numberOfLines={1}
                style={{
                  color: theme.colors.textPrimary,
                  marginLeft: 5,
                  fontSize: 12,
                }}
              >
                Directions
              </Typography>
            </TouchableOpacity>

            {phone && (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleCallVenue}
                style={[
                  styles.actionPill,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.borderLight,
                  },
                ]}
              >
                <AppIcon name="phone" size={15} color={theme.colors.primary} />
                <Typography
                  variant="caption"
                  weight="bold"
                  numberOfLines={1}
                  style={{
                    color: theme.colors.textPrimary,
                    marginLeft: 5,
                    fontSize: 12,
                  }}
                >
                  Call Venue
                </Typography>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handlePinPress}
              style={[
                styles.actionPill,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <AppIcon
                name="calendar-plus"
                size={15}
                color={theme.colors.primary}
              />
              <Typography
                variant="caption"
                weight="bold"
                numberOfLines={1}
                style={{
                  color: theme.colors.textPrimary,
                  marginLeft: 5,
                  fontSize: 12,
                }}
              >
                Pin to Plan
              </Typography>
            </TouchableOpacity>
          </View>

          {/* Reservation Details */}
          <GlassCard variant="subtle" padding="md" style={styles.card}>
            <Typography
              variant="body"
              weight="bold"
              style={{ color: theme.colors.textPrimary, marginBottom: 12 }}
            >
              Reservation Details
            </Typography>

            <View
              style={[
                styles.row,
                { borderBottomColor: theme.colors.borderLight },
              ]}
            >
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary }}
              >
                Date of Booking:
              </Typography>
              <Typography
                variant="caption"
                weight="bold"
                style={{ color: theme.colors.textPrimary }}
              >
                {reservation.bookingDate}
              </Typography>
            </View>

            {reservation.serviceName && (
              <View
                style={[
                  styles.row,
                  { borderBottomColor: theme.colors.borderLight },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary }}
                >
                  Service / Plan:
                </Typography>
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary }}
                >
                  {reservation.serviceName}
                </Typography>
              </View>
            )}

            <View
              style={[
                styles.row,
                { borderBottomColor: theme.colors.borderLight },
              ]}
            >
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary }}
              >
                Confirmed By Vendor:
              </Typography>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textPrimary }}
              >
                {reservation.vendorConfirmedAt
                  ? new Date(reservation.vendorConfirmedAt).toLocaleDateString()
                  : 'Yes'}
              </Typography>
            </View>

            <View
              style={[
                styles.row,
                { borderBottomColor: theme.colors.borderLight },
              ]}
            >
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary }}
              >
                Amount Snapshot:
              </Typography>
              <Typography
                variant="body"
                weight="bold"
                style={{ color: theme.colors.primary }}
              >
                {formatAmount(
                  reservation.priceSnapshotMinor / 100,
                  reservation.currency,
                )}
              </Typography>
            </View>

            {address && (
              <View style={[styles.row, { borderBottomWidth: 0 }]}>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary }}
                >
                  Venue Address:
                </Typography>
                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textPrimary,
                    flex: 1,
                    textAlign: 'right',
                    marginLeft: 12,
                  }}
                  numberOfLines={2}
                >
                  {address}
                </Typography>
              </View>
            )}
          </GlassCard>

          {/* Live Interactive Venue Arrival & Navigation Map */}
          <VenueLocationMapCard
            venueName={reservation.businessName || 'Booked Venue'}
            category={
              reservation.bookingType ||
              (reservation as any).businessCategory ||
              'stay'
            }
            address={address}
            city={biz?.location?.city || (reservation as any).businessCity}
            country={
              biz?.location?.country ||
              biz?.country ||
              (reservation as any).businessCountry
            }
            latitude={
              biz?.latitude ??
              biz?.location?.coordinates?.[1] ??
              (reservation as any).businessLatitude
            }
            longitude={
              biz?.longitude ??
              biz?.location?.coordinates?.[0] ??
              (reservation as any).businessLongitude
            }
            googleMapsUrl={biz?.googleMapsUrl}
            phone={phone}
            rating={biz?.rating ?? (reservation as any)?.rating}
            cardTitle="Arrival & Location Map"
            isConfirmedBooking={true}
            bookingRef={bookingRef}
          />

          {/* Business Storefront & Review Actions */}
          <View style={{ gap: 8, marginTop: 4 }}>
            {reservation.businessId && (
              <Button
                title="View Business Storefront"
                variant="outline"
                size="md"
                onPress={() =>
                  router.push(
                    `/(app)/explore/business/${reservation.businessId}` as any,
                  )
                }
              />
            )}

            {reservation.status === 'COMPLETED' && (
              <Button
                title="Leave Verified Review"
                variant="primary"
                size="lg"
                onPress={() =>
                  router.push(
                    `/(app)/explore/business/${reservation.businessId}` as any,
                  )
                }
              />
            )}
          </View>
        </ScrollView>
      </View>

      {/* Pin to Trip Modal */}
      <Modal
        visible={showPinModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPinModal(false)}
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
                Pin to Trip Planner
              </Typography>
              <TouchableOpacity
                onPress={() => setShowPinModal(false)}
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
              Select which trip to sync this booking to. Stays will be added to
              Accommodations and activities will be pinned to Itinerary.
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
                    onPress={() => executePin(tripId)}
                    disabled={isPinning}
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
  shareBtn: {
    padding: 6,
  },
  content: {
    flex: 1,
  },
  scrollBody: {
    paddingHorizontal: 16,
  },
  bannerCard: {
    borderRadius: 20,
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  card: {
    borderRadius: 16,
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  actionPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  offlineStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8,
  },
  offlineStatusPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  saveOfflineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  offlineNoticeCard: {
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
  },
});
