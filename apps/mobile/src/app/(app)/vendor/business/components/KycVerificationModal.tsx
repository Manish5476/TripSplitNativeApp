import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../../../../providers/ThemeProvider';
import { BottomSheet } from '../../../../../components/ui/BottomSheet';
import { Button } from '../../../../../components/ui/Button';
import AppIcon from '../../../../../components/common/AppIcon';
import { usersApi } from '../../../../../services/api/users.api';
import { localVendorApi } from '../../../../../services/api/local/vendor.api';
import { appAlert } from '../../../../../utils/dialog';
import { formatDate } from '../../../../../utils/formatters';
import { normalizeApiError } from '../../../../../utils/error';
import { haptics } from '../../../../../utils/haptics';
import { showToast } from '../../../../../utils/toast';
import { useMasterBootstrap } from '../../../../../hooks/useLocal';

export interface KycDocumentDraft {
  documentType: string;
  documentUrl: string;
  expiresAt?: string;
}

interface KycVerificationModalProps {
  visible: boolean;
  businessId?: string;
  businessName?: string;
  category?: string;
  onClose: () => void;
  onSubmit: (documents: KycDocumentDraft[]) => Promise<void> | void;
  isSubmitting?: boolean;
}

export function KycVerificationModal({
  visible,
  businessId,
  businessName,
  category,
  onClose,
  onSubmit,
  isSubmitting = false,
}: KycVerificationModalProps) {
  const theme = useTheme();
  const {
    kycDocTypesForRegion,
    blueprintsBySlug,
    getOptionById,
    resolveLabel,
  } = useMasterBootstrap();

  const docTypeOptions = React.useMemo(() => {
    const bp = category ? blueprintsBySlug[category.toLowerCase()] : undefined;
    const requiredSet = new Set(
      (bp?.requiredKycDocs || []).map(k => k.toLowerCase()),
    );
    const list = kycDocTypesForRegion.map(d => ({
      key: d.key,
      label: resolveLabel(d, undefined, d.label),
      hint: d.hint,
      isRequiredForCategory: requiredSet.has(d.key.toLowerCase()),
      sortOrder: d.sortOrder,
    }));
    // Surface blueprint-required docs first, preserving backend sortOrder otherwise
    return list.sort((a, b) => {
      if (a.isRequiredForCategory !== b.isRequiredForCategory) {
        return a.isRequiredForCategory ? -1 : 1;
      }
      return a.sortOrder - b.sortOrder;
    });
  }, [kycDocTypesForRegion, blueprintsBySlug, category, resolveLabel]);

  const [documentType, setDocumentType] = useState(
    () => docTypeOptions[0]?.key || 'trade_license',
  );
  const [documentUrl, setDocumentUrl] = useState('');
  const [hasExpiry, setHasExpiry] = useState(true);
  const [expiryDate, setExpiryDate] = useState<Date>(
    () => new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  );
  const [showExpiryPicker, setShowExpiryPicker] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [attachedDocs, setAttachedDocs] = useState<KycDocumentDraft[]>([]);

  const handlePickDocument = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.85,
      });
      if (!result.canceled && result.assets?.[0]?.uri) {
        setIsUploading(true);
        const expiryIso = hasExpiry ? expiryDate.toISOString() : undefined;
        let uploadedUrl: string | undefined;
        if (businessId) {
          const res = await localVendorApi.uploadKycDocumentFile(
            businessId,
            result.assets[0].uri,
            { documentType, expiresAt: expiryIso },
          );
          uploadedUrl = res.data?.documentUrl;
        } else {
          const res = await usersApi.uploadProfilePicture(result.assets[0].uri);
          uploadedUrl = res.data?.photoURL || res.data?.url;
        }
        if (!uploadedUrl) {
          throw new Error('Upload succeeded without a document URL.');
        }
        setDocumentUrl(uploadedUrl);
        haptics.success();
        showToast.success('Document uploaded');
      }
    } catch (err: any) {
      appAlert('Upload Failed', normalizeApiError(err).message);
    } finally {
      setIsUploading(false);
    }
  };

  const buildCurrentDoc = (): KycDocumentDraft | null => {
    const url = documentUrl.trim();
    if (!url) return null;
    if (hasExpiry && expiryDate.getTime() <= Date.now()) {
      appAlert(
        'Invalid Expiry Date',
        'Document expiry date must be in the future.',
      );
      return null;
    }
    return {
      documentType,
      documentUrl: url,
      ...(hasExpiry ? { expiresAt: expiryDate.toISOString() } : {}),
    };
  };

  const handleAddDoc = () => {
    if (!documentUrl.trim()) {
      appAlert(
        'Document Required',
        'Upload a document image or enter an HTTPS document URL first.',
      );
      return;
    }
    const doc = buildCurrentDoc();
    if (!doc) return;
    haptics.selection();
    setAttachedDocs(prev => [...prev, doc]);
    setDocumentUrl('');
  };

  const handleFinalSubmit = async () => {
    let payload = [...attachedDocs];
    if (documentUrl.trim()) {
      const current = buildCurrentDoc();
      if (!current) return;
      payload.push(current);
    }
    if (payload.length === 0) {
      appAlert(
        'Attach KYC Document',
        'Attach at least one verification document with its expiry date before submitting.',
      );
      return;
    }
    await onSubmit(payload);
    setAttachedDocs([]);
    setDocumentUrl('');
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
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="KYC & Verification Documents"
      subtitle={
        businessName
          ? `${businessName} · ${(category || 'business').replace(/_/g, ' ')}`
          : 'Upload license, ID proof & expiry date'
      }
      snapPoints={['82%', '95%']}
      scrollable={false}
      testID="kyc-verification-sheet"
      footer={
        <View style={styles.footerRow}>
          <Button
            title="Cancel"
            variant="outline"
            size="lg"
            onPress={onClose}
            style={{ minWidth: 96 }}
          />
          <Button
            title="Submit for Review"
            variant="primary"
            size="lg"
            loading={isSubmitting}
            onPress={handleFinalSubmit}
            style={{ flex: 1 }}
          />
        </View>
      }
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollBody}
      >
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
          DOCUMENT TYPE
        </Text>
        <View style={styles.typeWrap}>
          {docTypeOptions.map(opt => {
            const active = documentType === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => {
                  haptics.selection();
                  setDocumentType(opt.key);
                }}
                style={[
                  styles.typeChip,
                  {
                    backgroundColor: active
                      ? theme.colors.businessAccent
                      : theme.colors.surface,
                    borderColor: active
                      ? theme.colors.businessAccent
                      : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.typeChipText,
                    {
                      color: active
                        ? theme.colors.businessAccentOn
                        : theme.colors.textSecondary,
                    },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.fieldGroup}>
          <View style={styles.urlHeader}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              DOCUMENT FILE / URL *
            </Text>
            <Pressable
              onPress={handlePickDocument}
              disabled={isUploading}
              style={styles.uploadBtn}
            >
              {isUploading ? (
                <ActivityIndicator
                  size="small"
                  color={theme.colors.businessAccent}
                />
              ) : (
                <AppIcon
                  name="upload"
                  size={13}
                  color={theme.colors.businessAccent}
                />
              )}
              <Text
                style={[
                  styles.uploadBtnText,
                  { color: theme.colors.businessAccent },
                ]}
              >
                {isUploading ? 'Uploading...' : 'Upload Photo'}
              </Text>
            </Pressable>
          </View>
          <TextInput
            style={inputStyle}
            value={documentUrl}
            onChangeText={setDocumentUrl}
            autoCapitalize="none"
            placeholder="https://... or tap Upload Photo"
            placeholderTextColor={theme.colors.textTertiary}
          />
        </View>

        <View style={styles.fieldGroup}>
          <View style={styles.urlHeader}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              DOCUMENT EXPIRY DATE (expiresAt)
            </Text>
            <Pressable onPress={() => setHasExpiry(prev => !prev)}>
              <Text
                style={[
                  styles.uploadBtnText,
                  { color: theme.colors.businessAccent },
                ]}
              >
                {hasExpiry ? 'No Expiry' : 'Add Expiry Date'}
              </Text>
            </Pressable>
          </View>

          {hasExpiry ? (
            <>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setShowExpiryPicker(true)}
                style={[
                  styles.dateTrigger,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <AppIcon
                  name="calendar"
                  size={16}
                  color={theme.colors.businessAccent}
                />
                <Text
                  style={[styles.dateText, { color: theme.colors.textPrimary }]}
                >
                  Expires on {formatDate(expiryDate)}
                </Text>
                <AppIcon
                  name="chevron-down"
                  size={15}
                  color={theme.colors.textSecondary}
                />
              </TouchableOpacity>

              {showExpiryPicker && (
                <DateTimePicker
                  value={expiryDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  minimumDate={new Date(Date.now() + 24 * 60 * 60 * 1000)}
                  onChange={(_evt, picked) => {
                    if (Platform.OS !== 'ios') setShowExpiryPicker(false);
                    if (picked) setExpiryDate(picked);
                  }}
                />
              )}
            </>
          ) : (
            <Text
              style={[
                styles.noExpiryNote,
                { color: theme.colors.textSecondary },
              ]}
            >
              Lifetime / non-expiring government credential
            </Text>
          )}
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleAddDoc}
          style={[
            styles.addDocBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.businessAccent,
            },
          ]}
        >
          <AppIcon name="plus" size={15} color={theme.colors.businessAccent} />
          <Text
            style={[
              styles.addDocBtnText,
              { color: theme.colors.businessAccent },
            ]}
          >
            Add Document & Attach Another
          </Text>
        </TouchableOpacity>

        {attachedDocs.length > 0 && (
          <View style={styles.attachedList}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              ATTACHED ({attachedDocs.length})
            </Text>
            {attachedDocs.map((doc, idx) => (
              <View
                key={`${doc.documentType}-${idx}`}
                style={[
                  styles.attachedRow,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.attachedTitle,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    {resolveLabel(
                      getOptionById(doc.documentType, 'kyc'),
                      undefined,
                      doc.documentType.replace(/_/g, ' ').toUpperCase(),
                    )}
                  </Text>
                  <Text
                    style={[
                      styles.attachedSub,
                      { color: theme.colors.textSecondary },
                    ]}
                    numberOfLines={1}
                  >
                    {doc.expiresAt
                      ? `Expires ${formatDate(doc.expiresAt)}`
                      : 'No expiry'}{' '}
                    · {doc.documentUrl}
                  </Text>
                </View>
                <Pressable
                  onPress={() =>
                    setAttachedDocs(prev => prev.filter((_, i) => i !== idx))
                  }
                  hitSlop={8}
                >
                  <AppIcon
                    name="trash-2"
                    size={15}
                    color={theme.colors.negative}
                  />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  scrollBody: {
    paddingBottom: 24,
    gap: 12,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  typeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
  },
  typeChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  fieldGroup: {
    gap: 6,
  },
  urlHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  uploadBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  dateTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  dateText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  noExpiryNote: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  addDocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 11,
  },
  addDocBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  attachedList: {
    gap: 8,
  },
  attachedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  attachedTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  attachedSub: {
    fontSize: 11,
    marginTop: 2,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
