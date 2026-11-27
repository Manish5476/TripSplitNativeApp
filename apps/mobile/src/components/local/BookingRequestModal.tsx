import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import AppIcon from '../common/AppIcon';
import { Business, BusinessService } from '../../types/local.types';
import {
  useCreateBookingRequest,
  useServiceAvailability,
} from '../../hooks/useLocal';
import { useMyTrips } from '../../hooks/useTrips';
import { useQueryClient } from '@tanstack/react-query';
import { formatAmount } from '../../utils/formatters';
import { showToast } from '../../utils/toast';
import { normalizeApiError } from '../../utils/error';
import { appLogger } from '../../services/logger/appLogger';
import { localNotificationService } from '../../services/notifications/localNotificationService';

interface BookingRequestModalProps {
  visible: boolean;
  onClose: () => void;
  business: Business;
  services?: BusinessService[];
  initialTripId?: string;
  initialServiceId?: string;
  isOwnListing?: boolean;
}

export function BookingRequestModal({
  visible,
  onClose,
  business,
  services = [],
  initialTripId,
  initialServiceId,
  isOwnListing = false,
}: BookingRequestModalProps) {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const createBookingMutation = useCreateBookingRequest();
  const { data: myTripsData } = useMyTrips();

  const userTrips = useMemo(() => {
    return (
      myTripsData?.pages?.flatMap((p: any) => p?.trips || []) ||
      (myTripsData as any)?.trips ||
      []
    );
  }, [myTripsData]);

  const [selectedTripId, setSelectedTripId] = useState<string | undefined>(
    initialTripId,
  );

  const isStayCategory = [
    'stay',
    'hotel',
    'resort',
    'homestay',
    'hostel',
  ].includes((business.category || '').toLowerCase());

  const [selectedServiceId, setSelectedServiceId] = useState<
    string | undefined
  >(initialServiceId || services[0]?.id);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [selectedCheckOutDate, setSelectedCheckOutDate] = useState<Date>(
    new Date(Date.now() + 24 * 60 * 60 * 1000),
  );
  const [showCheckOutPicker, setShowCheckOutPicker] = useState<boolean>(false);
  const [guestCount, setGuestCount] = useState<string>('2');
  const [notes, setNotes] = useState<string>('');

  React.useEffect(() => {
    if (initialServiceId) {
      setSelectedServiceId(initialServiceId);
    } else if (services.length > 0 && !selectedServiceId) {
      setSelectedServiceId(services[0].id);
    }
  }, [initialServiceId, services, selectedServiceId]);

  const stayNights = useMemo(() => {
    if (!isStayCategory) return 1;
    const diff = Math.ceil(
      (selectedCheckOutDate.getTime() - selectedDate.getTime()) /
        (1000 * 60 * 60 * 24),
    );
    return Math.max(1, diff);
  }, [isStayCategory, selectedDate, selectedCheckOutDate]);

  const selectedService = services.find(s => s.id === selectedServiceId);
  const basePriceMinor = selectedService
    ? (selectedService.priceMinor ??
      (selectedService as any).basePriceMinor ??
      0)
    : business.priceMinor || 0;
  const estimatedPriceMinor = isStayCategory
    ? basePriceMinor * stayNights
    : basePriceMinor;

  const checkInStr = format(selectedDate, 'yyyy-MM-dd');
  const checkOutStr = isStayCategory
    ? format(selectedCheckOutDate, 'yyyy-MM-dd')
    : undefined;

  const idempotencyKeyRef = React.useRef<string>(
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    }),
  );

  React.useEffect(() => {
    idempotencyKeyRef.current = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
      /[xy]/g,
      c => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      },
    );
  }, [visible, selectedServiceId, checkInStr, checkOutStr, guestCount]);

  const { data: availability } = useServiceAvailability(
    visible ? business.id : undefined,
    {
      serviceId: selectedServiceId,
      checkIn: checkInStr,
      checkOut: checkOutStr,
      unitsNeeded: 1,
    },
  );
  const isDatesUnavailable = Boolean(
    availability && availability.available === false,
  );

  const handleSubmit = async () => {
    if (isOwnListing || business.isOwnedByCurrentUser) {
      appLogger.warn(
        'BOOKING',
        `Blocked UI self-booking attempt on ${business.businessName}`,
        {
          businessId: business.id,
        },
      );
      Alert.alert(
        'Self-Booking Not Allowed',
        'You cannot create a booking request on your own business.',
      );
      return;
    }

    if (isDatesUnavailable) {
      Alert.alert(
        'Dates Unavailable',
        'No units remain for the selected dates. Please pick different dates.',
      );
      return;
    }

    const stayNotes = isStayCategory
      ? `Stay: ${format(selectedDate, 'MMM d')} → ${format(selectedCheckOutDate, 'MMM d, yyyy')} (${stayNights} Night${stayNights > 1 ? 's' : ''}). ${notes.trim()}`
      : notes.trim();

    try {
      const res = await createBookingMutation.mutateAsync({
        businessId: business.id,
        payload: {
          serviceId: selectedServiceId,
          tripId: selectedTripId,
          bookingDate: checkInStr,
          checkInDate: checkInStr,
          checkOutDate: checkOutStr,
          guestCount: parseInt(guestCount, 10) || 1,
          unitsCount: 1,
          idempotencyKey: idempotencyKeyRef.current,
          notes: stayNotes || undefined,
        },
      });

      if (selectedTripId) {
        queryClient.invalidateQueries({
          queryKey: ['trips', selectedTripId, 'plan'],
        });
      }

      showToast.success('Booking request sent! Awaiting host confirmation.');

      const bookingRef =
        (res as any)?.bookingReference ||
        (res as any)?.data?.bookingReference ||
        (res as any)?.reference ||
        `BK-${Date.now().toString().slice(-4)}`;
      const bookingId = (res as any)?.id || (res as any)?.data?.id;

      localNotificationService.notifyBookingCreated(
        business.businessName,
        bookingRef,
        bookingId,
      );

      onClose();
    } catch (err: any) {
      const normalized = normalizeApiError(err);
      appLogger.error(
        'BOOKING',
        `Booking request failed [${normalized.code}]: ${normalized.message}`,
        {
          businessId: business.id,
        },
      );
      if (normalized.code === 'SELF_BOOKING_NOT_ALLOWED') {
        Alert.alert('Self-Booking Not Allowed', normalized.message);
        return;
      }
      if (normalized.code === 'DATES_UNAVAILABLE') {
        Alert.alert('Dates Unavailable', normalized.message);
        return;
      }
      const detailedErr = Array.isArray(err.details)
        ? err.details
            .map((d: any) => `${d.path?.join('.') || 'field'}: ${d.message}`)
            .join('\n')
        : err.response?.data?.details
          ? Array.isArray(err.response.data.details)
            ? err.response.data.details
                .map(
                  (d: any) => `${d.path?.join('.') || 'field'}: ${d.message}`,
                )
                .join('\n')
            : JSON.stringify(err.response.data.details)
          : normalized.message || 'Failed to submit booking request.';
      Alert.alert('Booking Error', detailedErr);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.container,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          {/* Drag Handle Indicator */}
          <View style={styles.dragHandleWrapper}>
            <View
              style={[
                styles.dragHandle,
                {
                  backgroundColor: theme.isDark
                    ? 'rgba(255,255,255,0.2)'
                    : 'rgba(0,0,0,0.15)',
                },
              ]}
            />
          </View>

          <View style={styles.header}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Typography
                variant="h3"
                weight="bold"
                style={{ color: theme.colors.textPrimary, fontSize: 18 }}
              >
                {selectedService?.name || business.businessName}
              </Typography>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary, marginTop: 2 }}
              >
                📍 {business.address ? `${business.address}, ` : ''}
                {business.city || 'Local Area'}
              </Typography>
            </View>

            {/* Floating White Price Pill */}
            <View style={styles.modalPricePill}>
              <Text style={styles.modalPricePillText}>
                {formatAmount(basePriceMinor / 100, business.currency || 'INR')}
              </Text>
            </View>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <AppIcon name="x" size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Image 4 4-Column Facility Specs */}
          <View
            style={[
              styles.modalSpecsRow,
              {
                backgroundColor: theme.isDark
                  ? 'rgba(255,255,255,0.04)'
                  : '#F8FAFC',
                borderColor: theme.isDark
                  ? 'rgba(255,255,255,0.08)'
                  : '#E2E8F0',
              },
            ]}
          >
            <View style={styles.modalSpecCol}>
              <Text
                style={[
                  styles.modalSpecLabel,
                  { color: theme.colors.textTertiary },
                ]}
              >
                Size
              </Text>
              <Text
                style={[
                  styles.modalSpecValue,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {selectedService?.attributes?.floorArea ||
                  selectedService?.attributes?.roomType ||
                  (isStayCategory ? 'Suite' : 'Standard')}
              </Text>
            </View>
            <View style={styles.modalSpecDivider} />
            <View style={styles.modalSpecCol}>
              <Text
                style={[
                  styles.modalSpecLabel,
                  { color: theme.colors.textTertiary },
                ]}
              >
                Price
              </Text>
              <Text
                style={[
                  styles.modalSpecValue,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {formatAmount(basePriceMinor / 100, business.currency || 'INR')}
              </Text>
            </View>
            <View style={styles.modalSpecDivider} />
            <View style={styles.modalSpecCol}>
              <Text
                style={[
                  styles.modalSpecLabel,
                  { color: theme.colors.textTertiary },
                ]}
              >
                Capacity
              </Text>
              <Text
                style={[
                  styles.modalSpecValue,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {guestCount} Guests
              </Text>
            </View>
            <View style={styles.modalSpecDivider} />
            <View style={styles.modalSpecCol}>
              <Text
                style={[
                  styles.modalSpecLabel,
                  { color: theme.colors.textTertiary },
                ]}
              >
                Design
              </Text>
              <Text
                style={[
                  styles.modalSpecValue,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {selectedService?.attributes?.design || 'Luxury'}
              </Text>
            </View>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Service Selection */}
            {services.length > 0 && (
              <View style={styles.section}>
                <Typography
                  variant="body"
                  weight="semibold"
                  style={{ color: theme.colors.textPrimary, marginBottom: 8 }}
                >
                  Select Service
                </Typography>
                <View style={styles.serviceList}>
                  {services.map(svc => {
                    const isSelected = selectedServiceId === svc.id;
                    return (
                      <TouchableOpacity
                        key={svc.id}
                        onPress={() => setSelectedServiceId(svc.id)}
                        style={[
                          styles.serviceOption,
                          {
                            backgroundColor: isSelected
                              ? theme.colors.surfaceElevated
                              : theme.colors.surface,
                            borderColor: isSelected
                              ? theme.colors.accent
                              : theme.colors.border,
                          },
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Typography
                            variant="body"
                            weight={isSelected ? 'bold' : 'medium'}
                            style={{ color: theme.colors.textPrimary }}
                          >
                            {svc.name}
                          </Typography>
                          {svc.description && (
                            <Typography
                              variant="caption"
                              numberOfLines={1}
                              style={{ color: theme.colors.textSecondary }}
                            >
                              {svc.description}
                            </Typography>
                          )}
                        </View>
                        <Typography
                          variant="caption"
                          weight="bold"
                          style={{ color: theme.colors.accent }}
                        >
                          {formatAmount(svc.priceMinor / 100, svc.currency)}
                        </Typography>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Interactive Date Picker (Check-In & Check-Out for Stays) */}
            {isStayCategory ? (
              <View style={styles.section}>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  {/* Check-In */}
                  <View style={{ flex: 1 }}>
                    <Typography
                      variant="body"
                      weight="semibold"
                      style={{
                        color: theme.colors.textPrimary,
                        marginBottom: 6,
                      }}
                    >
                      Check-In Date
                    </Typography>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => setShowDatePicker(true)}
                      style={[
                        styles.input,
                        {
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          borderColor: theme.colors.border,
                          backgroundColor: theme.colors.surface,
                          paddingHorizontal: 10,
                        },
                      ]}
                    >
                      <View
                        style={{ flexDirection: 'row', alignItems: 'center' }}
                      >
                        <AppIcon
                          name="calendar"
                          size={14}
                          color={theme.colors.accent}
                        />
                        <Typography
                          variant="caption"
                          weight="medium"
                          style={{
                            color: theme.colors.textPrimary,
                            marginLeft: 6,
                          }}
                        >
                          {format(selectedDate, 'MMM d, yyyy')}
                        </Typography>
                      </View>
                    </TouchableOpacity>

                    {showDatePicker && (
                      <DateTimePicker
                        value={selectedDate}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        minimumDate={new Date()}
                        onChange={(_, date) => {
                          setShowDatePicker(Platform.OS === 'ios');
                          if (date) {
                            setSelectedDate(date);
                            if (date >= selectedCheckOutDate) {
                              setSelectedCheckOutDate(
                                new Date(date.getTime() + 24 * 60 * 60 * 1000),
                              );
                            }
                          }
                        }}
                      />
                    )}
                  </View>

                  {/* Check-Out */}
                  <View style={{ flex: 1 }}>
                    <Typography
                      variant="body"
                      weight="semibold"
                      style={{
                        color: theme.colors.textPrimary,
                        marginBottom: 6,
                      }}
                    >
                      Check-Out Date
                    </Typography>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => setShowCheckOutPicker(true)}
                      style={[
                        styles.input,
                        {
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          borderColor: theme.colors.border,
                          backgroundColor: theme.colors.surface,
                          paddingHorizontal: 10,
                        },
                      ]}
                    >
                      <View
                        style={{ flexDirection: 'row', alignItems: 'center' }}
                      >
                        <AppIcon
                          name="calendar"
                          size={14}
                          color={theme.colors.accent}
                        />
                        <Typography
                          variant="caption"
                          weight="medium"
                          style={{
                            color: theme.colors.textPrimary,
                            marginLeft: 6,
                          }}
                        >
                          {format(selectedCheckOutDate, 'MMM d, yyyy')}
                        </Typography>
                      </View>
                    </TouchableOpacity>

                    {showCheckOutPicker && (
                      <DateTimePicker
                        value={selectedCheckOutDate}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        minimumDate={
                          new Date(selectedDate.getTime() + 24 * 60 * 60 * 1000)
                        }
                        onChange={(_, date) => {
                          setShowCheckOutPicker(Platform.OS === 'ios');
                          if (date) {
                            setSelectedCheckOutDate(date);
                          }
                        }}
                      />
                    )}
                  </View>
                </View>

                {/* Stay Duration Pill */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: theme.colors.surfaceElevated,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    paddingVertical: 7,
                    paddingHorizontal: 12,
                    borderRadius: 10,
                    marginTop: 8,
                  }}
                >
                  <AppIcon name="clock" size={13} color={theme.colors.accent} />
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{ color: theme.colors.accent, marginLeft: 6 }}
                  >
                    {stayNights} Night{stayNights > 1 ? 's' : ''} Stay (
                    {format(selectedDate, 'MMM d')} →{' '}
                    {format(selectedCheckOutDate, 'MMM d')})
                  </Typography>
                </View>
              </View>
            ) : (
              <View style={styles.section}>
                <Typography
                  variant="body"
                  weight="semibold"
                  style={{
                    color: theme.colors.textPrimary,
                    marginBottom: 6,
                  }}
                >
                  Booking Date
                </Typography>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setShowDatePicker(true)}
                  style={[
                    styles.input,
                    {
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderColor: theme.colors.border,
                      backgroundColor: theme.colors.surface,
                    },
                  ]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <AppIcon
                      name="calendar"
                      size={16}
                      color={theme.colors.accent}
                    />
                    <Typography
                      variant="body"
                      weight="medium"
                      style={{
                        color: theme.colors.textPrimary,
                        marginLeft: 8,
                      }}
                    >
                      {format(selectedDate, 'EEEE, MMM d, yyyy')}
                    </Typography>
                  </View>
                  <AppIcon
                    name="chevron-down"
                    size={16}
                    color={theme.colors.textTertiary}
                  />
                </TouchableOpacity>

                {showDatePicker && (
                  <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    minimumDate={new Date()}
                    onChange={(_, date) => {
                      setShowDatePicker(Platform.OS === 'ios');
                      if (date) {
                        setSelectedDate(date);
                      }
                    }}
                  />
                )}
              </View>
            )}

            {/* Guests Stepper (Image 4 Style) */}
            <View style={styles.section}>
              <Typography
                variant="body"
                weight="semibold"
                style={{ color: theme.colors.textPrimary, marginBottom: 8 }}
              >
                Guests / Travelers
              </Typography>
              <View style={styles.stepperRow}>
                <TouchableOpacity
                  onPress={() => {
                    const current = parseInt(guestCount, 10) || 1;
                    if (current > 1) setGuestCount(String(current - 1));
                  }}
                  style={[
                    styles.stepperBtn,
                    {
                      borderColor: theme.colors.border,
                      backgroundColor: theme.colors.surface,
                    },
                  ]}
                >
                  <AppIcon
                    name="minus"
                    size={16}
                    color={theme.colors.textPrimary}
                  />
                </TouchableOpacity>

                <View style={styles.stepperValueContainer}>
                  <Typography
                    variant="body"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary, fontSize: 16 }}
                  >
                    {guestCount}{' '}
                    {parseInt(guestCount, 10) === 1 ? 'Guest' : 'Guests'}
                  </Typography>
                </View>

                <TouchableOpacity
                  onPress={() => {
                    const current = parseInt(guestCount, 10) || 1;
                    setGuestCount(String(current + 1));
                  }}
                  style={[
                    styles.stepperBtn,
                    {
                      borderColor: theme.colors.border,
                      backgroundColor: theme.colors.surface,
                    },
                  ]}
                >
                  <AppIcon
                    name="plus"
                    size={16}
                    color={theme.colors.textPrimary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Notes */}
            <View style={styles.section}>
              <Typography
                variant="body"
                weight="semibold"
                style={{ color: theme.colors.textPrimary, marginBottom: 6 }}
              >
                Special Requests or Notes (Optional)
              </Typography>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
                placeholder="E.g., early check-in, dietary preferences"
                placeholderTextColor={theme.colors.textTertiary}
                style={[
                  styles.textArea,
                  {
                    color: theme.colors.textPrimary,
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.surface,
                  },
                ]}
              />
            </View>

            {/* Link to Trip Itinerary */}
            {userTrips.length > 0 && (
              <View style={styles.section}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 6,
                  }}
                >
                  <Typography
                    variant="body"
                    weight="semibold"
                    style={{ color: theme.colors.textPrimary }}
                  >
                    📍 Link to Trip Itinerary
                  </Typography>
                  <Badge label="Auto-Sync Stop" variant="success" />
                </View>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary, marginBottom: 8 }}
                >
                  When the business confirms your booking, it will be
                  automatically pinned as a stop in your chosen trip!
                </Typography>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
                >
                  <TouchableOpacity
                    onPress={() => setSelectedTripId(undefined)}
                    style={[
                      styles.tripChip,
                      {
                        backgroundColor: !selectedTripId
                          ? theme.colors.accent
                          : theme.isDark
                            ? 'rgba(255,255,255,0.06)'
                            : '#F1F5F9',
                        borderColor: !selectedTripId
                          ? theme.colors.accent
                          : theme.colors.border,
                      },
                    ]}
                  >
                    <Typography
                      variant="caption"
                      weight={!selectedTripId ? 'bold' : 'normal'}
                      style={{
                        color: !selectedTripId
                          ? theme.colors.accentOn
                          : theme.colors.textSecondary,
                      }}
                    >
                      No Specific Trip
                    </Typography>
                  </TouchableOpacity>
                  {userTrips.map((t: any) => {
                    const tripId = t._id || t.id;
                    const isSelected = selectedTripId === tripId;
                    return (
                      <TouchableOpacity
                        key={tripId}
                        onPress={() => setSelectedTripId(tripId)}
                        style={[
                          styles.tripChip,
                          {
                            backgroundColor: isSelected
                              ? theme.colors.accent
                              : theme.isDark
                                ? 'rgba(255,255,255,0.06)'
                                : '#F1F5F9',
                            borderColor: isSelected
                              ? theme.colors.accent
                              : theme.colors.border,
                          },
                        ]}
                      >
                        <Typography
                          variant="caption"
                          weight={isSelected ? 'bold' : 'normal'}
                          style={{
                            color: isSelected
                              ? theme.colors.accentOn
                              : theme.colors.textSecondary,
                          }}
                        >
                          ✈️ {t.title || 'Trip'}
                        </Typography>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {/* Availability Status Banner */}
            {availability ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 12,
                  borderRadius: 12,
                  borderWidth: 1,
                  marginBottom: 12,
                  backgroundColor: isDatesUnavailable
                    ? theme.colors.dangerBg
                    : theme.colors.successBg,
                  borderColor: isDatesUnavailable
                    ? theme.colors.dangerLight
                    : theme.colors.successBorder,
                }}
              >
                <AppIcon
                  name={isDatesUnavailable ? 'alert-circle' : 'check-circle'}
                  size={16}
                  color={
                    isDatesUnavailable
                      ? theme.colors.danger
                      : theme.colors.success
                  }
                />
                <Typography
                  variant="caption"
                  weight="semibold"
                  style={{
                    marginLeft: 8,
                    flex: 1,
                    color: isDatesUnavailable
                      ? theme.colors.danger
                      : theme.colors.success,
                  }}
                >
                  {isDatesUnavailable
                    ? 'Selected dates are unavailable for this option. Pick different dates.'
                    : `Available (${availability.availableUnits} spot${availability.availableUnits === 1 ? '' : 's'} left)`}
                </Typography>
              </View>
            ) : null}

            {/* Itemized Price Breakdown */}
            <Card variant="outlined" padding={16} style={styles.disclaimerCard}>
              <View style={[styles.priceRow, { marginBottom: 6 }]}>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {formatAmount(
                    basePriceMinor / 100,
                    business.currency || 'INR',
                  )}{' '}
                  × {stayNights}{' '}
                  {isStayCategory
                    ? stayNights === 1
                      ? 'night'
                      : 'nights'
                    : 'booking'}
                </Typography>
                <Typography
                  variant="caption"
                  weight="semibold"
                  style={{ color: theme.colors.textPrimary }}
                >
                  {formatAmount(
                    estimatedPriceMinor / 100,
                    business.currency || 'INR',
                  )}
                </Typography>
              </View>

              <View style={[styles.priceRow, { marginBottom: 10 }]}>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary }}
                >
                  Taxes & Platform Fees
                </Typography>
                <Typography
                  variant="caption"
                  weight="semibold"
                  style={{ color: theme.colors.success }}
                >
                  {formatAmount(0, business.currency || 'INR')}
                </Typography>
              </View>

              <View
                style={{
                  height: StyleSheet.hairlineWidth,
                  backgroundColor: theme.colors.border,
                  marginBottom: 10,
                }}
              />

              <View style={styles.priceRow}>
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary }}
                >
                  Total Price Snapshot
                </Typography>
                <Typography
                  variant="h3"
                  weight="bold"
                  style={{ color: theme.colors.accent }}
                >
                  {formatAmount(
                    estimatedPriceMinor / 100,
                    business.currency || 'INR',
                  )}
                </Typography>
              </View>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textTertiary, marginTop: 6 }}
              >
                No payment is charged now. Your host reviews availability and
                responds within 24 hours.
              </Typography>
            </Card>
          </ScrollView>

          {/* Action buttons */}
          <View style={styles.footerRow}>
            <Button
              title={
                isDatesUnavailable
                  ? 'Dates Unavailable'
                  : 'Send Booking Request'
              }
              variant="primary"
              size="lg"
              disabled={isDatesUnavailable}
              loading={createBookingMutation.isPending}
              onPress={handleSubmit}
              style={{ flex: 1 }}
            />
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setShowDatePicker(true)}
              style={[
                styles.calendarIconBtn,
                {
                  borderColor: theme.colors.border,
                  backgroundColor: theme.isDark
                    ? 'rgba(255,255,255,0.06)'
                    : '#FFFFFF',
                },
              ]}
            >
              <AppIcon
                name="calendar"
                size={18}
                color={theme.colors.textPrimary}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderWidth: 1,
    maxHeight: '90%',
    paddingBottom: 24,
  },
  dragHandleWrapper: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  dragHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  modalPricePill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
    marginRight: 8,
  },
  modalPricePillText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '800',
  },
  modalSpecsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginHorizontal: 18,
    marginTop: 2,
    marginBottom: 8,
  },
  modalSpecCol: {
    flex: 1,
    alignItems: 'center',
  },
  modalSpecLabel: {
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    fontWeight: '600',
    marginBottom: 2,
  },
  modalSpecValue: {
    fontSize: 12,
    fontWeight: '700',
  },
  modalSpecDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(150,150,150,0.2)',
  },
  closeBtn: {
    padding: 6,
  },
  body: {
    padding: 18,
  },
  section: {
    marginBottom: 16,
  },
  serviceList: {
    gap: 8,
  },
  serviceOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(150,150,150,0.2)',
    padding: 6,
  },
  stepperBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValueContainer: {
    flex: 1,
    alignItems: 'center',
  },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  textArea: {
    height: 80,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    textAlignVertical: 'top',
  },
  disclaimerCard: {
    borderRadius: 14,
    marginBottom: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingTop: 8,
  },
  calendarIconBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
});
