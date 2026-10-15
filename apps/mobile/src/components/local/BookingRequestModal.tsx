import React, { useState, useMemo } from 'react';
import {
  View,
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
import { GlassCard } from '../ui/GlassCard';
import AppIcon from '../common/AppIcon';
import { Business, BusinessService } from '../../types/local.types';
import { useCreateBookingRequest } from '../../hooks/useLocal';
import { useMyTrips } from '../../hooks/useTrips';
import { formatAmount } from '../../utils/formatters';
import { showToast } from '../../utils/toast';

interface BookingRequestModalProps {
  visible: boolean;
  onClose: () => void;
  business: Business;
  services?: BusinessService[];
  initialTripId?: string;
}

export function BookingRequestModal({
  visible,
  onClose,
  business,
  services = [],
  initialTripId,
}: BookingRequestModalProps) {
  const theme = useTheme();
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
  >(services[0]?.id);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [selectedCheckOutDate, setSelectedCheckOutDate] = useState<Date>(
    new Date(Date.now() + 24 * 60 * 60 * 1000),
  );
  const [showCheckOutPicker, setShowCheckOutPicker] = useState<boolean>(false);
  const [guestCount, setGuestCount] = useState<string>('2');
  const [notes, setNotes] = useState<string>('');

  React.useEffect(() => {
    if (services.length > 0 && !selectedServiceId) {
      setSelectedServiceId(services[0].id);
    }
  }, [services, selectedServiceId]);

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

  const handleSubmit = async () => {
    const stayNotes = isStayCategory
      ? `Stay: ${format(selectedDate, 'MMM d')} → ${format(selectedCheckOutDate, 'MMM d, yyyy')} (${stayNights} Night${stayNights > 1 ? 's' : ''}). ${notes.trim()}`
      : notes.trim();

    try {
      await createBookingMutation.mutateAsync({
        businessId: business.id,
        payload: {
          serviceId: selectedServiceId,
          tripId: selectedTripId,
          bookingDate: format(selectedDate, 'yyyy-MM-dd'),
          checkInDate: format(selectedDate, 'yyyy-MM-dd'),
          checkOutDate: isStayCategory
            ? format(selectedCheckOutDate, 'yyyy-MM-dd')
            : undefined,
          guestCount: parseInt(guestCount, 10) || 1,
          notes: stayNotes || undefined,
        },
      });

      showToast.success('Booking request submitted to vendor!');
      onClose();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to submit booking request.');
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
          <View style={styles.header}>
            <View>
              <Typography
                variant="h3"
                weight="bold"
                style={{ color: theme.colors.textPrimary }}
              >
                Request Booking
              </Typography>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary, marginTop: 2 }}
              >
                {business.businessName}
              </Typography>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <AppIcon name="x" size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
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
                              ? `${theme.colors.primary}15`
                              : theme.colors.borderLight,
                            borderColor: isSelected
                              ? theme.colors.primary
                              : 'transparent',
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
                          style={{ color: theme.colors.primary }}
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
                          color={theme.colors.primary}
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
                          color={theme.colors.primary}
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
                    backgroundColor: `${theme.colors.primary}12`,
                    borderWidth: 1,
                    borderColor: `${theme.colors.primary}25`,
                    paddingVertical: 7,
                    paddingHorizontal: 12,
                    borderRadius: 10,
                    marginTop: 8,
                  }}
                >
                  <AppIcon
                    name="clock"
                    size={13}
                    color={theme.colors.primary}
                  />
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{ color: theme.colors.primary, marginLeft: 6 }}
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
                      color={theme.colors.primary}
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

            {/* Guests */}
            <View style={styles.section}>
              <Typography
                variant="body"
                weight="semibold"
                style={{ color: theme.colors.textPrimary, marginBottom: 6 }}
              >
                Guests / Quantity
              </Typography>
              <TextInput
                value={guestCount}
                onChangeText={setGuestCount}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    color: theme.colors.textPrimary,
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.surface,
                  },
                ]}
              />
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
                  When vendor confirms your booking, this venue will be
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
                          ? theme.colors.primary
                          : theme.isDark
                            ? 'rgba(255,255,255,0.06)'
                            : '#F1F5F9',
                        borderColor: !selectedTripId
                          ? theme.colors.primary
                          : theme.colors.border,
                      },
                    ]}
                  >
                    <Typography
                      variant="caption"
                      weight={!selectedTripId ? 'bold' : 'normal'}
                      style={{
                        color: !selectedTripId
                          ? theme.colors.textInverse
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
                              ? theme.colors.primary
                              : theme.isDark
                                ? 'rgba(255,255,255,0.06)'
                                : '#F1F5F9',
                            borderColor: isSelected
                              ? theme.colors.primary
                              : theme.colors.border,
                          },
                        ]}
                      >
                        <Typography
                          variant="caption"
                          weight={isSelected ? 'bold' : 'normal'}
                          style={{
                            color: isSelected
                              ? theme.colors.textInverse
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

            {/* Estimate Disclaimer */}
            <GlassCard
              variant="prominent"
              padding="md"
              style={styles.disclaimerCard}
            >
              <View style={styles.priceRow}>
                <Typography
                  variant="body"
                  style={{ color: theme.colors.textSecondary }}
                >
                  Estimated Total:
                </Typography>
                <Typography
                  variant="h3"
                  weight="bold"
                  style={{ color: theme.colors.primary }}
                >
                  {formatAmount(
                    estimatedPriceMinor / 100,
                    business.currency || 'INR',
                  )}
                </Typography>
              </View>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textTertiary, marginTop: 4 }}
              >
                * Final authoritative price snapshot will be created by the
                backend upon vendor acceptance. No payment is taken now.
              </Typography>
            </GlassCard>
          </ScrollView>

          {/* Action buttons */}
          <View style={styles.footer}>
            <Button
              title="Submit Request"
              variant="primary"
              size="lg"
              loading={createBookingMutation.isPending}
              onPress={handleSubmit}
              style={{ width: '100%' }}
            />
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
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
  footer: {
    paddingHorizontal: 18,
    paddingTop: 8,
  },
  tripChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
});
