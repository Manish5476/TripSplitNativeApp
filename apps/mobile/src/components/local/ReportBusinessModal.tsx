import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { BottomSheet } from '../ui/BottomSheet';
import { Typography } from '../ui/Typography';
import { Button } from '../ui/Button';
import AppIcon from '../common/AppIcon';
import { useReportBusiness } from '../../hooks/useLocal';
import { appAlert } from '../../utils/dialog';
import { showToast } from '../../utils/toast';

interface ReportBusinessModalProps {
  visible: boolean;
  onClose: () => void;
  businessId: string;
}

type BusinessIssueType = 'fake_info' | 'closed' | 'inappropriate' | 'other';

const REASONS: Array<{ issueType: BusinessIssueType; label: string }> = [
  { issueType: 'fake_info', label: 'Wrong price or deceptive rates' },
  { issueType: 'closed', label: 'Wrong address or permanently closed' },
  { issueType: 'fake_info', label: 'Misleading amenities or fake photos' },
  { issueType: 'inappropriate', label: 'Unresponsive or safety concern' },
  { issueType: 'other', label: 'Other violation' },
];

export function ReportBusinessModal({
  visible,
  onClose,
  businessId,
}: ReportBusinessModalProps) {
  const theme = useTheme();
  const reportMutation = useReportBusiness();

  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [details, setDetails] = useState<string>('');

  const handleSubmit = async () => {
    try {
      const selected = REASONS[selectedIndex] || REASONS[0];
      const note = details.trim();
      const combinedDetails = note
        ? `${selected.label}: ${note}`
        : selected.label;
      await reportMutation.mutateAsync({
        id: businessId,
        issueType: selected.issueType,
        details: combinedDetails,
      });

      showToast.success(
        'Report received. Our moderation team will investigate.',
      );
      onClose();
    } catch (err: any) {
      appAlert('Error', err.message || 'Failed to submit report.');
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Report Business"
      subtitle="Help keep the Wakeru Local marketplace honest, verified, and safe for all travelers."
      snapPoints={['70%', '88%']}
      scrollable
      testID="report-business-sheet"
    >
      <View style={{ paddingBottom: 16 }}>
        <View style={styles.reasonList}>
          {REASONS.map((r, index) => {
            const isSelected = selectedIndex === index;
            return (
              <TouchableOpacity
                key={`${r.issueType}-${index}`}
                onPress={() => setSelectedIndex(index)}
                style={[
                  styles.reasonItem,
                  {
                    borderColor: isSelected
                      ? theme.colors.danger
                      : theme.colors.border,
                    backgroundColor: isSelected
                      ? `${theme.colors.danger}10`
                      : theme.colors.borderLight,
                  },
                ]}
              >
                <AppIcon
                  name={isSelected ? 'check-circle' : 'circle'}
                  size={16}
                  color={
                    isSelected ? theme.colors.danger : theme.colors.textTertiary
                  }
                />
                <Typography
                  variant="body"
                  weight={isSelected ? 'bold' : 'normal'}
                  style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
                >
                  {r.label}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        <TextInput
          value={details}
          onChangeText={setDetails}
          multiline
          numberOfLines={3}
          placeholder="Additional context or evidence..."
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

        <Button
          title="Submit Report"
          variant="danger"
          size="lg"
          loading={reportMutation.isPending}
          onPress={handleSubmit}
          style={{ marginTop: 16 }}
        />
      </View>
    </BottomSheet>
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
    marginBottom: 8,
  },
  reasonList: {
    gap: 8,
    marginBottom: 14,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  textArea: {
    height: 70,
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    fontSize: 14,
    textAlignVertical: 'top',
  },
});
