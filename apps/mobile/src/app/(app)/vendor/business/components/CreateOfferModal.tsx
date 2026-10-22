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

export interface CreateOfferModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  setTitle: (text: string) => void;
  discountType: 'PERCENTAGE' | 'FIXED' | 'SPECIAL';
  setDiscountType: (type: 'PERCENTAGE' | 'FIXED' | 'SPECIAL') => void;
  discountValue: string;
  setDiscountValue: (val: string) => void;
  validityDays: number | null;
  setValidityDays: (days: number | null) => void;
  terms: string;
  setTerms: (terms: string) => void;
  onSubmit: () => void;
  loading: boolean;
}

export const CreateOfferModal: React.FC<CreateOfferModalProps> = ({
  visible,
  onClose,
  title,
  setTitle,
  discountType,
  setDiscountType,
  discountValue,
  setDiscountValue,
  validityDays,
  setValidityDays,
  terms,
  setTerms,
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
              Create Promotional Offer
            </Typography>
            <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
              <AppIcon name="x" size={20} color={theme.colors.textTertiary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Offer Title */}
            <Typography
              variant="caption"
              weight="bold"
              style={[styles.modalLabel, { color: theme.colors.textSecondary }]}
            >
              OFFER / DEAL TITLE *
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
              placeholder="e.g. 20% Off Weekend Special, Free Breakfast Deal"
              placeholderTextColor={theme.colors.textTertiary}
              value={title}
              onChangeText={setTitle}
            />

            {/* Discount Type Selector */}
            <Typography
              variant="caption"
              weight="bold"
              style={[
                styles.modalLabel,
                { color: theme.colors.textSecondary, marginTop: 14 },
              ]}
            >
              DISCOUNT TYPE
            </Typography>
            <View style={styles.chipGrid}>
              {(
                [
                  { key: 'PERCENTAGE', label: '% Percentage Off' },
                  { key: 'FIXED', label: '₹ Flat Amount Off' },
                  { key: 'SPECIAL', label: '🎁 Special Perk / Freebie' },
                ] as const
              ).map(t => {
                const isSelected = discountType === t.key;
                return (
                  <TouchableOpacity
                    key={t.key}
                    onPress={() => setDiscountType(t.key)}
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
                      {t.label}
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Discount Value (if not SPECIAL perk) */}
            {discountType !== 'SPECIAL' && (
              <View style={{ marginTop: 14 }}>
                <Typography
                  variant="caption"
                  weight="bold"
                  style={[
                    styles.modalLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {discountType === 'PERCENTAGE'
                    ? 'DISCOUNT PERCENTAGE (%) *'
                    : 'DISCOUNT AMOUNT (₹) *'}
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
                  placeholder={
                    discountType === 'PERCENTAGE' ? 'e.g. 20' : 'e.g. 500'
                  }
                  placeholderTextColor={theme.colors.textTertiary}
                  value={discountValue}
                  onChangeText={setDiscountValue}
                  keyboardType="numeric"
                />
              </View>
            )}

            {/* Validity Period */}
            <Typography
              variant="caption"
              weight="bold"
              style={[
                styles.modalLabel,
                { color: theme.colors.textSecondary, marginTop: 14 },
              ]}
            >
              DEAL VALIDITY
            </Typography>
            <View style={styles.chipGrid}>
              {[
                { label: '7 Days', days: 7 },
                { label: '15 Days', days: 15 },
                { label: '30 Days', days: 30 },
                { label: '90 Days', days: 90 },
                { label: 'Ongoing', days: null },
              ].map(v => {
                const isSelected = validityDays === v.days;
                return (
                  <TouchableOpacity
                    key={v.label}
                    onPress={() => setValidityDays(v.days)}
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
                      {v.label}
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Terms / Redemption Details */}
            <Typography
              variant="caption"
              weight="bold"
              style={[
                styles.modalLabel,
                { color: theme.colors.textSecondary, marginTop: 14 },
              ]}
            >
              TERMS & REDEMPTION DETAILS (OPTIONAL)
            </Typography>
            <TextInput
              style={[
                styles.modalInput,
                {
                  color: theme.colors.textPrimary,
                  borderColor: theme.colors.borderDefault,
                  backgroundColor: theme.colors.surface,
                  height: 80,
                  textAlignVertical: 'top',
                },
              ]}
              placeholder="e.g. Valid on stays of 2+ nights. Show offer voucher upon arrival."
              placeholderTextColor={theme.colors.textTertiary}
              value={terms}
              onChangeText={setTerms}
              multiline
            />

            {/* Modal Buttons */}
            <View
              style={{
                flexDirection: 'row',
                gap: 12,
                marginTop: 20,
                marginBottom: 10,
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
                title={loading ? 'Publishing...' : 'Publish Offer'}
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
