import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from '../ui/Typography';
import { Button } from '../ui/Button';
import AppIcon from '../common/AppIcon';
import { useCreateReview } from '../../hooks/useLocal';
import { showToast } from '../../utils/toast';
import { normalizeApiError } from '../../utils/error';

interface CreateReviewModalProps {
  visible: boolean;
  onClose: () => void;
  businessId: string;
  reservationId?: string;
  services?: any[];
  preselectedServiceId?: string;
}

export function CreateReviewModal({
  visible,
  onClose,
  businessId,
  reservationId,
  services,
  preselectedServiceId,
}: CreateReviewModalProps) {
  const theme = useTheme();
  const createReviewMutation = useCreateReview();

  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [selectedServiceId, setSelectedServiceId] = useState<
    string | undefined
  >(preselectedServiceId);

  React.useEffect(() => {
    if (preselectedServiceId) {
      setSelectedServiceId(preselectedServiceId);
    }
  }, [preselectedServiceId, visible]);

  const selectedService = services?.find(
    (s: any) => s.id === selectedServiceId,
  );
  const selectedServiceName =
    selectedService?.serviceName || selectedService?.name;

  const handleSubmit = async () => {
    if (rating < 1 || rating > 5) {
      Alert.alert('Required', 'Please select a star rating.');
      return;
    }

    try {
      await createReviewMutation.mutateAsync({
        businessId,
        payload: {
          rating,
          comment: comment.trim() || undefined,
          serviceId: selectedServiceId || undefined,
          serviceName: selectedServiceName || undefined,
          provenance: reservationId
            ? 'VERIFIED_BOOKING'
            : selectedServiceId
              ? 'VERIFIED_SERVICE'
              : 'DIRECT',
          reservationId,
        },
      });

      showToast.success('Thank you! Your review has been submitted.');
      onClose();
    } catch (err: any) {
      Alert.alert(
        'Cannot Submit Review',
        normalizeApiError(err).message || 'Failed to submit review.',
      );
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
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
            <Typography
              variant="h3"
              weight="bold"
              style={{ color: theme.colors.textPrimary }}
            >
              Write a Review
            </Typography>
            <TouchableOpacity onPress={onClose}>
              <AppIcon name="x" size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Star selector */}
          <View style={styles.starRow}>
            {[1, 2, 3, 4, 5].map(star => (
              <TouchableOpacity
                key={star}
                onPress={() => setRating(star)}
                style={styles.starBtn}
              >
                <AppIcon
                  name="star"
                  size={32}
                  color={star <= rating ? '#F59E0B' : theme.colors.borderStrong}
                />
              </TouchableOpacity>
            ))}
          </View>

          {/* Optional Service Selection */}
          {services && services.length > 0 && (
            <View style={{ marginBottom: 12 }}>
              <Typography
                variant="caption"
                weight="bold"
                style={{
                  color: theme.colors.textSecondary,
                  marginBottom: 6,
                  fontSize: 11,
                }}
              >
                SELECT SERVICE / PACKAGE
              </Typography>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6, paddingVertical: 2 }}
              >
                <TouchableOpacity
                  onPress={() => setSelectedServiceId(undefined)}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: !selectedServiceId
                      ? theme.colors.accent
                      : theme.colors.border,
                    backgroundColor: !selectedServiceId
                      ? theme.colors.accent
                      : 'transparent',
                  }}
                >
                  <Typography
                    variant="caption"
                    weight={!selectedServiceId ? 'bold' : 'normal'}
                    style={{
                      color: !selectedServiceId
                        ? theme.colors.accentOn
                        : theme.colors.textSecondary,
                      fontSize: 11,
                    }}
                  >
                    Entire Store / General
                  </Typography>
                </TouchableOpacity>

                {services.map((svc: any) => {
                  const sName = svc.serviceName || svc.name || 'Service';
                  const isSelected = selectedServiceId === svc.id;
                  return (
                    <TouchableOpacity
                      key={svc.id}
                      onPress={() => setSelectedServiceId(svc.id)}
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 14,
                        borderWidth: 1,
                        borderColor: isSelected
                          ? theme.colors.accent
                          : theme.colors.border,
                        backgroundColor: isSelected
                          ? theme.colors.accent
                          : 'transparent',
                      }}
                    >
                      <Typography
                        variant="caption"
                        weight={isSelected ? 'bold' : 'normal'}
                        style={{
                          color: isSelected
                            ? theme.colors.accentOn
                            : theme.colors.textSecondary,
                          fontSize: 11,
                        }}
                      >
                        {sName}
                      </Typography>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Comment */}
          <TextInput
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={4}
            placeholder="Share your authentic experience with fellow travelers..."
            placeholderTextColor={theme.colors.textTertiary}
            style={[
              styles.textArea,
              {
                color: theme.colors.textPrimary,
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.borderLight,
              },
            ]}
          />

          <View style={styles.provenanceNotice}>
            <AppIcon
              name="shield-check"
              size={14}
              color={theme.colors.success}
            />
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginLeft: 6 }}
            >
              {reservationId
                ? 'Verified Booking: Your review will carry a verified badge.'
                : 'Direct Review: Reviewed based on community guidelines.'}
            </Typography>
          </View>

          <Button
            title="Submit Review"
            variant="primary"
            size="lg"
            loading={createReviewMutation.isPending}
            onPress={handleSubmit}
            style={{ marginTop: 16 }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  container: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  starRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  starBtn: {
    padding: 4,
  },
  textArea: {
    height: 100,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    fontSize: 15,
    textAlignVertical: 'top',
  },
  provenanceNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
});
