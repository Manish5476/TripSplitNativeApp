import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import { Dialog } from '../ui/Dialog';
import { Input } from '../ui/Input';
import AppIcon from '../common/AppIcon';
import { haptics } from '../../utils/haptics';

export const BOOKING_REJECTION_PRESETS = [
  'Fully booked / No availability for requested dates',
  'Service or room undergoing scheduled maintenance',
  'Unable to accommodate requested check-in time',
  'Party size or guest capacity requirements not met',
  'Seasonal rate adjustment or minimum stay rule applies',
  'Service temporarily suspended or private event booked',
];

export interface RejectBookingModalProps {
  visible: boolean;
  onClose: () => void;
  bookingReference?: string;
  guestName?: string;
  onConfirm: (reason: string) => Promise<void> | void;
  isLoading?: boolean;
}

export function RejectBookingModal({
  visible,
  onClose,
  bookingReference,
  guestName,
  onConfirm,
  isLoading = false,
}: RejectBookingModalProps) {
  const theme = useTheme();
  const [selectedPreset, setSelectedPreset] = useState<string>('');
  const [customReason, setCustomReason] = useState<string>('');

  useEffect(() => {
    if (visible) {
      setSelectedPreset('');
      setCustomReason('');
    }
  }, [visible]);

  const effectiveReason =
    customReason.trim() ||
    selectedPreset.trim() ||
    'No availability for requested dates';

  const handleSelectPreset = (preset: string) => {
    haptics.selection();
    if (selectedPreset === preset) {
      setSelectedPreset('');
    } else {
      setSelectedPreset(preset);
      if (!customReason.trim()) {
        setCustomReason(preset);
      }
    }
  };

  const handleSubmit = () => {
    haptics.medium();
    onConfirm(effectiveReason);
  };

  const bookingRefDisplay = bookingReference
    ? `#${bookingReference}`
    : 'this booking';

  return (
    <Dialog
      visible={visible}
      onClose={onClose}
      title="Decline Booking Request"
      description={`Decline reservation ${bookingRefDisplay}${guestName ? ` for ${guestName}` : ''}. The traveler will be notified with your explanation.`}
      primaryAction={{
        label: isLoading ? 'Declining...' : 'Confirm Decline',
        variant: 'danger',
        loading: isLoading,
        onPress: handleSubmit,
      }}
      secondaryAction={{
        label: 'Keep Reservation',
        onPress: onClose,
      }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scrollBody}
      >
        {/* Notice Banner */}
        <View
          style={[
            styles.noticeBox,
            {
              backgroundColor: theme.colors.warningBg,
              borderColor: theme.colors.warningLight,
            },
          ]}
        >
          <AppIcon
            name="alert-triangle"
            size={15}
            color={theme.colors.warning}
          />
          <Typography
            variant="caption"
            style={{
              color: theme.colors.warning,
              flex: 1,
              fontSize: 11,
              lineHeight: 15,
            }}
          >
            Declining releases the locked rate and immediately frees up calendar
            inventory for new inquiries.
          </Typography>
        </View>

        {/* Quick Audit Presets */}
        <Typography
          variant="caption"
          weight="bold"
          style={{
            color: theme.colors.textSecondary,
            marginBottom: 8,
            marginTop: 4,
          }}
        >
          Select Reason Preset
        </Typography>

        <View style={styles.presetChipsWrap}>
          {BOOKING_REJECTION_PRESETS.map(preset => {
            const isSelected = selectedPreset === preset;
            return (
              <TouchableOpacity
                key={preset}
                activeOpacity={0.8}
                onPress={() => handleSelectPreset(preset)}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: isSelected
                      ? 'rgba(239, 68, 68, 0.12)'
                      : theme.colors.surface,
                    borderColor: isSelected
                      ? theme.colors.danger
                      : theme.colors.borderLight,
                  },
                ]}
              >
                <AppIcon
                  name={isSelected ? 'check-circle' : 'circle'}
                  size={12}
                  color={
                    isSelected ? theme.colors.danger : theme.colors.textTertiary
                  }
                />
                <Typography
                  variant="caption"
                  weight={isSelected ? 'bold' : 'normal'}
                  style={{
                    color: isSelected
                      ? theme.colors.danger
                      : theme.colors.textSecondary,
                    fontSize: 11,
                    flex: 1,
                  }}
                >
                  {preset}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Custom / Detailed Reason Input */}
        <View style={styles.inputWrap}>
          <Input
            label="Explanation for Traveler"
            placeholder="Add specific details or rescheduling suggestions..."
            value={customReason}
            onChangeText={setCustomReason}
            multiline
            numberOfLines={3}
          />
        </View>
      </ScrollView>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  scrollBody: {
    maxHeight: 380,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
  },
  presetChipsWrap: {
    gap: 6,
    marginBottom: 12,
  },
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  inputWrap: {
    marginTop: 2,
    marginBottom: 4,
  },
});
