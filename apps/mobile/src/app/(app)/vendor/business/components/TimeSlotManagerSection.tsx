import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import {
  useUpsertVendorTimeSlots,
  useVendorServiceTimeSlots,
} from '../../../../../hooks/useLocal';
import {
  Card,
  EmptyState,
  SectionHeader,
  StatusChip,
} from '../../../../../components/ui';
import AppIcon from '../../../../../components/common/AppIcon';
import { appAlert } from '../../../../../utils/dialog';
import { normalizeApiError } from '../../../../../utils/error';
import { haptics } from '../../../../../utils/haptics';
import { showToast } from '../../../../../utils/toast';
import type {
  BusinessService,
  ServiceTimeSlot,
} from '../../../../../types/local.types';

interface TimeSlotManagerSectionProps {
  selectedService?: BusinessService;
  selectedDateYmd: string;
}

const SLOT_PRESETS = [
  { label: '09:00 – 12:00', startTime: '09:00', endTime: '12:00' },
  { label: '14:00 – 17:00', startTime: '14:00', endTime: '17:00' },
  { label: '18:00 – 21:00', startTime: '18:00', endTime: '21:00' },
];

export function TimeSlotManagerSection({
  selectedService,
  selectedDateYmd,
}: TimeSlotManagerSectionProps) {
  const theme = useTheme();
  const serviceId = selectedService?.id;

  const { data: rawSlots = [], isLoading } = useVendorServiceTimeSlots(
    serviceId,
    { from: selectedDateYmd },
  );
  const upsertMutation = useUpsertVendorTimeSlots();

  const [slotDate, setSlotDate] = useState(selectedDateYmd);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('12:00');
  const [totalSeats, setTotalSeats] = useState('10');

  React.useEffect(() => {
    setSlotDate(selectedDateYmd);
  }, [selectedDateYmd]);

  const slots: ServiceTimeSlot[] = useMemo(
    () => (Array.isArray(rawSlots) ? rawSlots : []),
    [rawSlots],
  );

  const handleSaveSlot = async () => {
    if (!serviceId) {
      appAlert(
        'Select a Service',
        'Pick a specific service pill above to configure departure or appointment time slots.',
      );
      return;
    }

    const cleanDate = slotDate.trim();
    const cleanStart = startTime.trim();
    const cleanEnd = endTime.trim();
    const seats = parseInt(totalSeats, 10);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      appAlert(
        'Invalid Date',
        'Enter slot date as YYYY-MM-DD (or tap a date on the calendar).',
      );
      return;
    }
    if (!/^\d{2}:\d{2}$/.test(cleanStart)) {
      appAlert(
        'Invalid Start Time',
        'Enter time in 24h HH:mm format (e.g. 09:00).',
      );
      return;
    }
    if (cleanEnd && !/^\d{2}:\d{2}$/.test(cleanEnd)) {
      appAlert(
        'Invalid End Time',
        'Enter end time in 24h HH:mm format (e.g. 12:00).',
      );
      return;
    }
    if (!Number.isFinite(seats) || seats < 1) {
      appAlert('Invalid Seat Capacity', 'Enter total seats of 1 or more.');
      return;
    }

    haptics.medium();
    try {
      await upsertMutation.mutateAsync({
        serviceId,
        slots: [
          {
            slotDate: cleanDate,
            startTime: cleanStart,
            endTime: cleanEnd || undefined,
            totalSeats: seats,
            isBlocked: false,
          },
        ],
      });
      haptics.success();
      showToast.success('Time slot saved');
    } catch (err: any) {
      appAlert('Could Not Save Slot', normalizeApiError(err).message);
    }
  };

  const handleToggleBlockSlot = async (slot: ServiceTimeSlot) => {
    if (!serviceId) return;
    const ymd = String(slot.slotDate).slice(0, 10);
    haptics.selection();
    try {
      await upsertMutation.mutateAsync({
        serviceId,
        slots: [
          {
            slotDate: ymd,
            startTime: slot.startTime,
            endTime: slot.endTime || undefined,
            totalSeats: slot.totalSeats,
            isBlocked: !slot.isBlocked,
          },
        ],
      });
      showToast.success(slot.isBlocked ? 'Slot reopened' : 'Slot blocked');
    } catch (err: any) {
      appAlert('Update Failed', normalizeApiError(err).message);
    }
  };

  const inputStyle = [
    styles.input,
    {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      color: theme.colors.textPrimary,
    },
  ];

  return (
    <Card variant="outlined" padding={16}>
      <SectionHeader
        title="Time Slots & Seat Capacity"
        subtitle={
          selectedService
            ? `Timed slots for ${selectedService.serviceName}`
            : 'Select a specific service pill above to manage time slots'
        }
      />

      {!selectedService ? (
        <EmptyState
          icon="clock"
          title="Pick a service above"
          description="Tap any service chip (Tour, Activity, Cab, or Table) to publish departure times and seat limits."
        />
      ) : (
        <>
          <View style={styles.presetsRow}>
            {SLOT_PRESETS.map(p => (
              <Pressable
                key={p.label}
                onPress={() => {
                  haptics.selection();
                  setStartTime(p.startTime);
                  setEndTime(p.endTime);
                }}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor:
                      startTime === p.startTime
                        ? `${theme.colors.businessAccent}20`
                        : theme.colors.surface,
                    borderColor:
                      startTime === p.startTime
                        ? theme.colors.businessAccent
                        : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.presetText,
                    {
                      color:
                        startTime === p.startTime
                          ? theme.colors.businessAccent
                          : theme.colors.textSecondary,
                    },
                  ]}
                >
                  {p.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.twoCol}>
            <View style={styles.fieldCol}>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                DATE (YYYY-MM-DD)
              </Text>
              <TextInput
                style={inputStyle}
                value={slotDate}
                onChangeText={setSlotDate}
                placeholder="2026-12-10"
                placeholderTextColor={theme.colors.textTertiary}
              />
            </View>
            <View style={styles.fieldCol}>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                TOTAL SEATS
              </Text>
              <TextInput
                style={inputStyle}
                value={totalSeats}
                onChangeText={setTotalSeats}
                keyboardType="number-pad"
                placeholder="10"
                placeholderTextColor={theme.colors.textTertiary}
              />
            </View>
          </View>

          <View style={styles.twoCol}>
            <View style={styles.fieldCol}>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                START (HH:MM)
              </Text>
              <TextInput
                style={inputStyle}
                value={startTime}
                onChangeText={setStartTime}
                placeholder="09:00"
                placeholderTextColor={theme.colors.textTertiary}
              />
            </View>
            <View style={styles.fieldCol}>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                END (HH:MM)
              </Text>
              <TextInput
                style={inputStyle}
                value={endTime}
                onChangeText={setEndTime}
                placeholder="12:00"
                placeholderTextColor={theme.colors.textTertiary}
              />
            </View>
          </View>

          <Pressable
            onPress={handleSaveSlot}
            disabled={upsertMutation.isPending}
            style={({ pressed }) => [
              styles.saveSlotBtn,
              { backgroundColor: theme.colors.businessAccent },
              pressed && { opacity: 0.85 },
            ]}
          >
            {upsertMutation.isPending ? (
              <ActivityIndicator
                size="small"
                color={theme.colors.businessAccentOn}
              />
            ) : (
              <Text
                style={[
                  styles.saveSlotText,
                  { color: theme.colors.businessAccentOn },
                ]}
              >
                Save / Publish Time Slot
              </Text>
            )}
          </Pressable>

          <View style={styles.slotsList}>
            {isLoading ? (
              <ActivityIndicator
                size="small"
                color={theme.colors.businessAccent}
                style={{ marginTop: 8 }}
              />
            ) : slots.length === 0 ? (
              <Text
                style={[
                  styles.emptyHint,
                  { color: theme.colors.textSecondary },
                ]}
              >
                No published time slots from {selectedDateYmd}.
              </Text>
            ) : (
              slots.map(slot => (
                <View
                  key={slot.id}
                  style={[
                    styles.slotRow,
                    { borderTopColor: theme.colors.border },
                  ]}
                >
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={styles.slotTop}>
                      <Text
                        style={[
                          styles.slotTime,
                          { color: theme.colors.textPrimary },
                        ]}
                      >
                        {String(slot.slotDate).slice(0, 10)} · {slot.startTime}
                        {slot.endTime ? `–${slot.endTime}` : ''}
                      </Text>
                      <StatusChip
                        variant={slot.isBlocked ? 'needs_updates' : 'verified'}
                        label={slot.isBlocked ? 'Blocked' : 'Open'}
                      />
                    </View>
                    <Text
                      style={[
                        styles.slotSub,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      {slot.availableSeats} open · {slot.bookedSeats} booked ·{' '}
                      {slot.heldSeats} held / {slot.totalSeats} seats
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => handleToggleBlockSlot(slot)}
                    disabled={upsertMutation.isPending}
                    style={[
                      styles.blockBtn,
                      {
                        borderColor: slot.isBlocked
                          ? theme.colors.success
                          : theme.colors.negative,
                        backgroundColor: slot.isBlocked
                          ? theme.colors.successBg
                          : theme.colors.dangerBg,
                      },
                    ]}
                  >
                    <AppIcon
                      name={slot.isBlocked ? 'check' : 'slash'}
                      size={13}
                      color={
                        slot.isBlocked
                          ? theme.colors.success
                          : theme.colors.negative
                      }
                    />
                    <Text
                      style={[
                        styles.blockBtnText,
                        {
                          color: slot.isBlocked
                            ? theme.colors.success
                            : theme.colors.negative,
                        },
                      ]}
                    >
                      {slot.isBlocked ? 'Unblock' : 'Block'}
                    </Text>
                  </Pressable>
                </View>
              ))
            )}
          </View>
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '700',
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  fieldCol: {
    flex: 1,
    gap: 6,
    marginBottom: 10,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  saveSlotBtn: {
    minHeight: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  saveSlotText: {
    fontSize: 14,
    fontWeight: '700',
  },
  slotsList: {
    marginTop: 12,
  },
  emptyHint: {
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 8,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  slotTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  slotTime: {
    fontSize: 13,
    fontWeight: '700',
  },
  slotSub: {
    fontSize: 12,
  },
  blockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  blockBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
