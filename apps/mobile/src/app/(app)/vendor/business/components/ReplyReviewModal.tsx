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

export interface ReplyReviewModalProps {
  visible: boolean;
  onClose: () => void;
  selectedReview: {
    id: string;
    rating: number;
    comment?: string | null;
    createdAt: string;
  } | null;
  replyText: string;
  setReplyText: (text: string) => void;
  onSubmit: () => void;
  loading: boolean;
}

export const ReplyReviewModal: React.FC<ReplyReviewModalProps> = ({
  visible,
  onClose,
  selectedReview,
  replyText,
  setReplyText,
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
              Reply to Customer Review
            </Typography>
            <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
              <AppIcon name="x" size={20} color={theme.colors.textTertiary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {selectedReview && (
              <View
                style={[
                  styles.reviewQuoteBox,
                  {
                    backgroundColor: theme.colors.surface,
                    borderLeftColor: theme.colors.primary,
                  },
                ]}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <AppIcon
                      name="star"
                      size={14}
                      color={theme.colors.warning}
                    />
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{
                        color: theme.colors.textPrimary,
                        marginLeft: 4,
                      }}
                    >
                      {selectedReview.rating} / 5
                    </Typography>
                  </View>
                  <Typography
                    variant="caption"
                    style={{
                      color: theme.colors.textTertiary,
                      fontSize: 10,
                    }}
                  >
                    {new Date(selectedReview.createdAt).toLocaleDateString()}
                  </Typography>
                </View>
                {selectedReview.comment ? (
                  <Typography
                    variant="caption"
                    style={{
                      color: theme.colors.textSecondary,
                      marginTop: 6,
                      fontStyle: 'italic',
                      lineHeight: 18,
                    }}
                  >
                    "{selectedReview.comment}"
                  </Typography>
                ) : null}
              </View>
            )}

            <Typography
              variant="caption"
              weight="bold"
              style={[styles.modalLabel, { color: theme.colors.textSecondary }]}
            >
              OFFICIAL OWNER RESPONSE * (Min 5 chars)
            </Typography>
            <TextInput
              style={[
                styles.modalInput,
                {
                  color: theme.colors.textPrimary,
                  borderColor: theme.colors.borderDefault,
                  backgroundColor: theme.colors.surface,
                  height: 110,
                  textAlignVertical: 'top',
                },
              ]}
              placeholder="Thank the traveler for visiting, address any questions, or explain improvements you've made..."
              placeholderTextColor={theme.colors.textTertiary}
              value={replyText}
              onChangeText={setReplyText}
              multiline
            />

            <Typography
              variant="caption"
              style={{
                color: theme.colors.textTertiary,
                marginTop: 6,
                fontSize: 11,
              }}
            >
              Your reply will be displayed publicly beneath this review on your
              verified shop listing.
            </Typography>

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
                title={loading ? 'Posting...' : 'Post Reply'}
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
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  reviewQuoteBox: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 3,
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
});
