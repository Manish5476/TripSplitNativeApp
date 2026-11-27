import React from 'react';
import {
  Modal,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { Typography } from '../../../../../components/ui/Typography';
import { Button } from '../../../../../components/ui/Button';
import AppIcon from '../../../../../components/common/AppIcon';
import { ServiceFacilityForm } from '../../../../../components/vendor/ServiceFacilityForm';
import type { ServiceStatus } from '../../../../../types/local.types';

export interface ServiceFormModalProps {
  visible: boolean;
  onClose: () => void;
  isEdit?: boolean;
  serviceName: string;
  setServiceName: (v: string) => void;
  serviceType: string;
  setServiceType: (v: string) => void;
  servicePrice: string;
  setServicePrice: (v: string) => void;
  serviceUnit: string;
  setServiceUnit: (v: string) => void;
  serviceDescription: string;
  setServiceDescription: (v: string) => void;
  serviceAttributes: Record<string, any>;
  setServiceAttributes: (v: Record<string, any>) => void;
  serviceStatus?: ServiceStatus;
  setServiceStatus?: (s: ServiceStatus) => void;
  businessMedia?: any[];
  onSubmit: () => void;
  loading: boolean;
}

const SERVICE_TYPES = [
  {
    label: 'Room / Stay',
    value: 'room',
    defaultUnit: 'per night',
  },
  {
    label: 'Dining / Meal Plan',
    value: 'table',
    defaultUnit: 'per person',
  },
  {
    label: 'Cuisine / Dish',
    value: 'menu_item',
    defaultUnit: 'per plate',
  },
  {
    label: 'Buffet / Package',
    value: 'package',
    defaultUnit: 'per person',
  },
  {
    label: 'Activity',
    value: 'activity',
    defaultUnit: 'per person',
  },
  { label: 'Tour', value: 'tour', defaultUnit: 'per person' },
  {
    label: 'Rental',
    value: 'rental_unit',
    defaultUnit: 'per day',
  },
  { label: 'Other', value: 'other', defaultUnit: 'per item' },
];

export const ServiceFormModal: React.FC<ServiceFormModalProps> = ({
  visible,
  onClose,
  isEdit = false,
  serviceName,
  setServiceName,
  serviceType,
  setServiceType,
  servicePrice,
  setServicePrice,
  serviceUnit,
  setServiceUnit,
  serviceDescription,
  setServiceDescription,
  serviceAttributes,
  setServiceAttributes,
  serviceStatus = 'published',
  setServiceStatus,
  businessMedia = [],
  onSubmit,
  loading,
}) => {
  const theme = useTheme();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View
        style={[styles.modalOverlay, { backgroundColor: theme.colors.overlay }]}
      >
        <View
          style={[
            styles.modalCard,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.borderDefault,
            },
          ]}
        >
          <View style={styles.modalHeader}>
            <Typography
              variant="h3"
              weight="bold"
              style={{ color: theme.colors.textPrimary }}
            >
              {isEdit ? 'Edit Service' : 'Add New Service'}
            </Typography>
            <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
              <AppIcon name="x" size={22} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Service Name */}
            <Typography
              variant="caption"
              weight="bold"
              style={[styles.modalLabel, { color: theme.colors.textSecondary }]}
            >
              SERVICE NAME *
            </Typography>
            <TextInput
              style={[
                styles.modalInput,
                {
                  color: theme.colors.textPrimary,
                  borderColor: theme.colors.borderDefault,
                  backgroundColor: theme.colors.surface,
                },
              ]}
              placeholder="e.g. Deluxe Room, Sunset Tour, Bike Rental"
              placeholderTextColor={theme.colors.textTertiary}
              value={serviceName}
              onChangeText={setServiceName}
            />

            {/* Service Type Chips */}
            <Typography
              variant="caption"
              weight="bold"
              style={[
                styles.modalLabel,
                { color: theme.colors.textSecondary, marginTop: 12 },
              ]}
            >
              SERVICE CATEGORY
            </Typography>
            <View style={styles.chipGrid}>
              {SERVICE_TYPES.map(type => {
                const isSelected = serviceType === type.value;
                return (
                  <TouchableOpacity
                    key={type.value}
                    onPress={() => {
                      setServiceType(type.value);
                      if (
                        !serviceUnit ||
                        serviceUnit === 'per night' ||
                        serviceUnit === 'per person'
                      ) {
                        setServiceUnit(type.defaultUnit);
                      }
                    }}
                    style={[
                      styles.modalChip,
                      {
                        backgroundColor: isSelected
                          ? theme.colors.primary
                          : theme.colors.surface,
                        borderColor: isSelected
                          ? theme.colors.primary
                          : theme.colors.borderLight,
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
                      {type.label}
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Category-Specific Facilities & Configuration (Rooms, Dining, Rentals, Tours) */}
            <ServiceFacilityForm
              serviceType={serviceType}
              attributes={serviceAttributes}
              onChangeAttributes={setServiceAttributes}
              onSelectPresetName={(suggested: string) => {
                if (!serviceName.trim()) setServiceName(suggested);
              }}
              businessMedia={businessMedia}
            />

            {/* Price and Unit Row */}
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
              <View style={{ flex: 1 }}>
                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  PRICE (₹ INR) *
                </Typography>
                <TextInput
                  style={[
                    styles.modalInput,
                    {
                      color: theme.colors.textPrimary,
                      borderColor: theme.colors.borderDefault,
                      backgroundColor: theme.colors.surface,
                    },
                  ]}
                  placeholder="e.g. 1500"
                  placeholderTextColor={theme.colors.textTertiary}
                  value={servicePrice}
                  onChangeText={setServicePrice}
                  keyboardType="numeric"
                />
              </View>

              <View style={{ flex: 1 }}>
                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  UNIT
                </Typography>
                <TextInput
                  style={[
                    styles.modalInput,
                    {
                      color: theme.colors.textPrimary,
                      borderColor: theme.colors.borderDefault,
                      backgroundColor: theme.colors.surface,
                    },
                  ]}
                  placeholder="e.g. per night"
                  placeholderTextColor={theme.colors.textTertiary}
                  value={serviceUnit}
                  onChangeText={setServiceUnit}
                />
              </View>
            </View>

            {/* Description */}
            <Typography
              variant="caption"
              weight="bold"
              style={[
                styles.modalLabel,
                { color: theme.colors.textSecondary, marginTop: 12 },
              ]}
            >
              DESCRIPTION
            </Typography>
            <TextInput
              style={[
                styles.modalInput,
                {
                  height: 80,
                  textAlignVertical: 'top',
                  color: theme.colors.textPrimary,
                  borderColor: theme.colors.borderDefault,
                  backgroundColor: theme.colors.surface,
                },
              ]}
              placeholder="What is included in this service?"
              placeholderTextColor={theme.colors.textTertiary}
              value={serviceDescription}
              onChangeText={setServiceDescription}
              multiline
            />

            {/* Visibility Status Selector (Published | Draft | Paused) */}
            {setServiceStatus && (
              <>
                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary, marginTop: 12 },
                  ]}
                >
                  VISIBILITY STATUS
                </Typography>
                <View style={styles.chipGrid}>
                  {(
                    [
                      { key: 'published', label: 'Published (Live)' },
                      { key: 'draft', label: 'Draft (Hidden)' },
                      { key: 'paused', label: 'Paused' },
                    ] as const
                  ).map(opt => {
                    const isSelected = serviceStatus === opt.key;
                    return (
                      <TouchableOpacity
                        key={opt.key}
                        onPress={() => setServiceStatus(opt.key)}
                        style={[
                          styles.modalChip,
                          {
                            backgroundColor: isSelected
                              ? theme.colors.primary
                              : theme.colors.surface,
                            borderColor: isSelected
                              ? theme.colors.primary
                              : theme.colors.borderLight,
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
                          {opt.label}
                        </Typography>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}

            {/* Modal Buttons */}
            <View
              style={{
                flexDirection: 'row',
                gap: 12,
                marginTop: 20,
                marginBottom: 16,
              }}
            >
              <Button
                title="Cancel"
                variant="secondary"
                size="md"
                onPress={onClose}
                style={{ flex: 1 }}
              />
              <Button
                title={
                  loading
                    ? isEdit
                      ? 'Saving...'
                      : 'Adding...'
                    : isEdit
                      ? 'Save Changes'
                      : 'Create Service'
                }
                variant="primary"
                size="md"
                onPress={onSubmit}
                loading={loading}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    padding: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalLabel: {
    fontSize: 11,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modalChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
});
