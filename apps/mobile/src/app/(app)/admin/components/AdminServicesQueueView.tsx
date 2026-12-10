import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import {
  useAdminServicesQueue,
  useReviewAdminService,
} from '../../../../hooks/useLocal';
import {
  Button,
  Card,
  EmptyState,
  RetryErrorState,
  StatusChip,
} from '../../../../components/ui';
import { Typography } from '../../../../components/ui/Typography';
import { appAlert } from '../../../../utils/dialog';
import { normalizeApiError } from '../../../../utils/error';
import { formatAmount } from '../../../../utils/formatters';
import { haptics } from '../../../../utils/haptics';
import { showToast } from '../../../../utils/toast';
import type { AdminServiceQueueItem } from '../../../../types/local.types';

export function AdminServicesQueueView({
  onInspectBusiness,
}: {
  onInspectBusiness?: (bizId: string) => void;
}) {
  const theme = useTheme();
  const [rejectReasonMap, setRejectReasonMap] = useState<
    Record<string, string>
  >({});
  const { data, isLoading, error, refetch } = useAdminServicesQueue({
    status: 'pending_review',
    page: 1,
    limit: 30,
  });
  const reviewMutation = useReviewAdminService();

  const services: AdminServiceQueueItem[] = data?.items || [];

  const handleReview = async (
    svc: AdminServiceQueueItem,
    action: 'approve' | 'reject',
  ) => {
    try {
      haptics.selection();
      const reason = (rejectReasonMap[svc.id] || '').trim();
      if (action === 'reject' && reason.length < 3) {
        appAlert(
          'Reason Required',
          'Enter a short rejection note so the vendor knows what to fix.',
        );
        return;
      }
      await reviewMutation.mutateAsync({
        serviceId: svc.id,
        action,
        reason: action === 'reject' ? reason : undefined,
      });
      showToast.success(
        action === 'approve'
          ? 'Service approved & published'
          : 'Service changes requested',
      );
    } catch (err) {
      appAlert('Review Failed', normalizeApiError(err).message);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <RetryErrorState
        title="Could not load pending services"
        message={normalizeApiError(error).message}
        onRetry={() => refetch()}
      />
    );
  }

  if (services.length === 0) {
    return (
      <EmptyState
        icon="check-circle"
        title="No pending services"
        description="All vendor service submissions have been reviewed."
      />
    );
  }

  return (
    <View style={styles.list}>
      {services.map(svc => (
        <Card key={svc.id} variant="outlined" padding={14}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Typography
                variant="body"
                weight="bold"
                style={{ color: theme.colors.textPrimary }}
              >
                {svc.serviceName}
              </Typography>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary, marginTop: 2 }}
              >
                {svc.business?.businessName || 'Business'} ·{' '}
                {svc.serviceType.toUpperCase()} ·{' '}
                {formatAmount(
                  (svc.basePriceMinor || 0) / 100,
                  svc.currency || 'INR',
                )}{' '}
                / {svc.priceUnit}
              </Typography>
            </View>
            <StatusChip label="PENDING REVIEW" variant="under_review" />
          </View>

          {svc.description ? (
            <Text
              style={[styles.desc, { color: theme.colors.textSecondary }]}
              numberOfLines={3}
            >
              {svc.description}
            </Text>
          ) : null}

          <TextInput
            style={[
              styles.input,
              {
                color: theme.colors.textPrimary,
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.surface,
              },
            ]}
            placeholder="Optional change note (required if rejecting)"
            placeholderTextColor={theme.colors.textTertiary}
            value={rejectReasonMap[svc.id] || ''}
            onChangeText={val =>
              setRejectReasonMap(prev => ({ ...prev, [svc.id]: val }))
            }
          />

          <View style={styles.actions}>
            {onInspectBusiness && svc.business?.id ? (
              <Button
                title="Inspect Biz"
                variant="outline"
                size="sm"
                onPress={() => onInspectBusiness(svc.business!.id)}
              />
            ) : null}
            <Button
              title="Reject"
              variant="danger"
              size="sm"
              loading={reviewMutation.isPending}
              onPress={() => handleReview(svc, 'reject')}
              style={{ flex: 1 }}
            />
            <Button
              title="Approve Live"
              variant="primary"
              size="sm"
              loading={reviewMutation.isPending}
              onPress={() => handleReview(svc, 'approve')}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { padding: 28, alignItems: 'center' },
  list: { gap: 10 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  desc: { fontSize: 12.5, lineHeight: 18, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12.5,
    marginTop: 10,
  },
  actions: { flexDirection: 'row', gap: 8, marginTop: 10 },
});
