import React from 'react';
import {
  Modal,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { Typography } from '../../../../../components/ui/Typography';
import { Button } from '../../../../../components/ui/Button';
import AppIcon from '../../../../../components/common/AppIcon';

export interface AddPhotoModalProps {
  visible: boolean;
  onClose: () => void;
  mediaUrl: string;
  setMediaUrl: (v: string) => void;
  mediaType: 'image' | 'cover' | 'logo';
  setMediaType: (v: 'image' | 'cover' | 'logo') => void;
  onPickImage: () => void;
  isUploadingFile: boolean;
  onSubmit: () => void;
  loading: boolean;
}

export const AddPhotoModal: React.FC<AddPhotoModalProps> = ({
  visible,
  onClose,
  mediaUrl,
  setMediaUrl,
  mediaType,
  setMediaType,
  onPickImage,
  isUploadingFile,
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
              Add Business Photo
            </Typography>
            <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
              <AppIcon name="x" size={20} color={theme.colors.textTertiary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Pick from Gallery Button */}
            <TouchableOpacity
              onPress={onPickImage}
              disabled={isUploadingFile}
              style={[
                styles.pickButton,
                {
                  borderColor: theme.colors.primary,
                  backgroundColor: theme.colors.surface,
                },
              ]}
            >
              <AppIcon name="image" size={20} color={theme.colors.primary} />
              <Typography
                variant="body"
                weight="semibold"
                style={{ color: theme.colors.primary }}
              >
                {isUploadingFile
                  ? 'Processing Image...'
                  : 'Choose Photo from Gallery'}
              </Typography>
            </TouchableOpacity>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                marginBottom: 12,
              }}
            >
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: theme.colors.borderLight,
                }}
              />
              <Typography
                variant="caption"
                style={{ color: theme.colors.textTertiary }}
              >
                OR ENTER URL
              </Typography>
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: theme.colors.borderLight,
                }}
              />
            </View>

            {/* Photo URL Input */}
            <Typography
              variant="caption"
              weight="bold"
              style={[styles.modalLabel, { color: theme.colors.textSecondary }]}
            >
              IMAGE URL *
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
              placeholder="https://images.unsplash.com/... or cloud URL"
              placeholderTextColor={theme.colors.textTertiary}
              value={mediaUrl}
              onChangeText={setMediaUrl}
              autoCapitalize="none"
              keyboardType="url"
            />

            {/* Live Image Preview */}
            {mediaUrl.trim().length > 0 && (
              <View style={{ marginTop: 12, marginBottom: 8 }}>
                <Typography
                  variant="caption"
                  weight="bold"
                  style={{
                    color: theme.colors.textSecondary,
                    marginBottom: 6,
                  }}
                >
                  PREVIEW
                </Typography>
                <View
                  style={{
                    height: 140,
                    borderRadius: 12,
                    overflow: 'hidden',
                    borderWidth: 1,
                    borderColor: theme.colors.borderLight,
                  }}
                >
                  <Image
                    source={{ uri: mediaUrl.trim() }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                  />
                </View>
              </View>
            )}

            {/* Photo Type Selector */}
            <Typography
              variant="caption"
              weight="bold"
              style={[
                styles.modalLabel,
                { color: theme.colors.textSecondary, marginTop: 12 },
              ]}
            >
              PHOTO ROLE
            </Typography>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
              {(
                [
                  { key: 'image', label: 'Business / General' },
                  { key: 'cover', label: 'Cover Banner' },
                  { key: 'logo', label: 'Logo / Signage' },
                ] as const
              ).map(t => {
                const isSelected = mediaType === t.key;
                return (
                  <TouchableOpacity
                    key={t.key}
                    onPress={() => setMediaType(t.key)}
                    style={{
                      flex: 1,
                      paddingVertical: 10,
                      borderRadius: 10,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: 1,
                      borderColor: isSelected
                        ? theme.colors.primary
                        : theme.colors.borderLight,
                      backgroundColor: isSelected
                        ? theme.colors.primary
                        : theme.colors.surface,
                    }}
                  >
                    <Typography
                      variant="caption"
                      weight={isSelected ? 'bold' : 'normal'}
                      style={{
                        color: isSelected
                          ? theme.colors.textInverse
                          : theme.colors.textSecondary,
                        fontSize: 11,
                        textAlign: 'center',
                      }}
                    >
                      {t.label}
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Submit Actions */}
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
                title={loading ? 'Uploading...' : 'Save Photo'}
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
  pickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginTop: 8,
    marginBottom: 14,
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
