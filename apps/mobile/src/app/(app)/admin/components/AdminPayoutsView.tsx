import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import {
  useAdminPayoutAccounts,
  useAdminPayoutBatches,
  useGenerateAdminBatchInvoice,
  useReviewAdminPayoutAccountKyc,
  useUpdateAdminPayoutBatchStatus,
} from '../../../../hooks/useLocal';
import {
  Button,
  Card,
  EmptyState,
  RetryErrorState,
  StatusChip,
} from '../../../../components/ui';
import { appAlert } from '../../../../utils/dialog';
import { normalizeApiError } from '../../../../utils/error';
import {
  formatAmount,
  formatDate,
  minorStringToMajor,
} from '../../../../utils/formatters';
import { haptics } from '../../../../utils/haptics';
import { showToast } from '../../../../utils/toast';
import type {
  AdminPayoutAccountRecord,
  AdminPayoutBatchRecord,
} from '../../../../types/local.types';

export function AdminPayoutsView() {
  const theme = useTheme();
  const [section, setSection] = useState<'ACCOUNTS' | 'BATCHES'>('ACCOUNTS');

  const accountsQuery = useAdminPayoutAccounts({ page: 1, limit: 30 });
  const batchesQuery = useAdminPayoutBatches({ page: 1, limit: 30 });
  const reviewKycMutation = useReviewAdminPayoutAccountKyc();
  const updateBatchMutation = useUpdateAdminPayoutBatchStatus();
  const generateInvoiceMutation = useGenerateAdminBatchInvoice();

  const accounts: AdminPayoutAccountRecord[] = accountsQuery.data?.items || [];
  const batches: AdminPayoutBatchRecord[] = batchesQuery.data?.items || [];

  const handleReviewKyc = async (
    acc: AdminPayoutAccountRecord,
    status: 'VERIFIED' | 'REJECTED',
  ) => {
    try {
      haptics.selection();
      await reviewKycMutation.mutateAsync({
        accountId: acc.id,
        status,
        payoutsEnabled: status === 'VERIFIED',
      });
      showToast.success(`Payout KYC marked ${status}`);
    } catch (err) {
      appAlert('KYC Review Failed', normalizeApiError(err).message);
    }
  };

  const handleUpdateBatch = async (
    batch: AdminPayoutBatchRecord,
    status: 'PROCESSING' | 'PAID_OUT' | 'FAILED',
  ) => {
    try {
      haptics.selection();
      await updateBatchMutation.mutateAsync({ batchId: batch.id, status });
      showToast.success(`Batch updated to ${status}`);
    } catch (err) {
      appAlert('Batch Update Failed', normalizeApiError(err).message);
    }
  };

  const handleGenerateInvoice = async (batch: AdminPayoutBatchRecord) => {
    try {
      haptics.selection();
      await generateInvoiceMutation.mutateAsync(batch.id);
      showToast.success('GST settlement invoice issued');
    } catch (err) {
      appAlert('Invoice Error', normalizeApiError(err).message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.toggleRow}>
        {(
          [
            { key: 'ACCOUNTS', label: `Payout KYC (${accounts.length})` },
            { key: 'BATCHES', label: `Payout Batches (${batches.length})` },
          ] as const
        ).map(tab => {
          const active = section === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setSection(tab.key)}
              style={[
                styles.toggleBtn,
                {
                  backgroundColor: active
                    ? theme.colors.primary
                    : theme.colors.surface,
                  borderColor: active
                    ? theme.colors.primary
                    : theme.colors.borderLight,
                },
              ]}
            >
              <Text
                style={{
                  color: active
                    ? theme.colors.textInverse
                    : theme.colors.textSecondary,
                  fontSize: 12,
                  fontWeight: '700',
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {section === 'ACCOUNTS' ? (
        accountsQuery.isLoading ? (
          <ActivityIndicator size="small" color={theme.colors.primary} />
        ) : accountsQuery.error ? (
          <RetryErrorState
            title="Could not load payout accounts"
            message={normalizeApiError(accountsQuery.error).message}
            onRetry={() => accountsQuery.refetch()}
          />
        ) : accounts.length === 0 ? (
          <EmptyState
            icon="credit-card"
            title="No payout accounts"
            description="Merchant bank/UPI payout accounts will appear here."
          />
        ) : (
          <View style={styles.list}>
            {accounts.map(acc => (
              <Card key={acc.id} variant="outlined" padding={14}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.title,
                        { color: theme.colors.textPrimary },
                      ]}
                    >
                      {acc.accountHolderName ||
                        acc.vendorAccount?.name ||
                        'Merchant'}
                    </Text>
                    <Text
                      style={[
                        styles.sub,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      {acc.vendorAccount?.email ||
                        acc.upiId ||
                        'Bank / UPI payout rail'}
                    </Text>
                    <Text
                      style={[styles.sub, { color: theme.colors.textTertiary }]}
                    >
                      {acc.bankName
                        ? `${acc.bankName} ••••${acc.accountNumberLast4 || ''}`
                        : ''}
                      {acc.ifscCode ? ` · IFSC ${acc.ifscCode}` : ''}
                    </Text>
                  </View>
                  <StatusChip
                    label={acc.kycStatus}
                    variant={
                      acc.kycStatus === 'VERIFIED'
                        ? 'verified'
                        : acc.kycStatus === 'REJECTED'
                          ? 'suspended'
                          : 'under_review'
                    }
                  />
                </View>

                <View style={styles.actions}>
                  <Button
                    title="Reject KYC"
                    variant="danger"
                    size="sm"
                    onPress={() => handleReviewKyc(acc, 'REJECTED')}
                    loading={reviewKycMutation.isPending}
                    style={{ flex: 1 }}
                  />
                  <Button
                    title="Approve Payout KYC"
                    variant="primary"
                    size="sm"
                    onPress={() => handleReviewKyc(acc, 'VERIFIED')}
                    loading={reviewKycMutation.isPending}
                    style={{ flex: 1 }}
                  />
                </View>
              </Card>
            ))}
          </View>
        )
      ) : batchesQuery.isLoading ? (
        <ActivityIndicator size="small" color={theme.colors.primary} />
      ) : batchesQuery.error ? (
        <RetryErrorState
          title="Could not load payout batches"
          message={normalizeApiError(batchesQuery.error).message}
          onRetry={() => batchesQuery.refetch()}
        />
      ) : batches.length === 0 ? (
        <EmptyState
          icon="banknote"
          title="No payout batches"
          description="Settlement withdrawal batches will appear here."
        />
      ) : (
        <View style={styles.list}>
          {batches.map(batch => (
            <Card key={batch.id} variant="outlined" padding={14}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.title, { color: theme.colors.textPrimary }]}
                  >
                    {formatAmount(
                      minorStringToMajor(batch.amountMinor),
                      batch.currency || 'INR',
                    )}
                  </Text>
                  <Text
                    style={[styles.sub, { color: theme.colors.textSecondary }]}
                  >
                    {batch.vendorAccount?.name ||
                      batch.vendorAccount?.email ||
                      'Vendor'}{' '}
                    · {formatDate(batch.createdAt)}
                  </Text>
                </View>
                <StatusChip
                  label={batch.status}
                  variant={
                    batch.status === 'PAID_OUT'
                      ? 'verified'
                      : batch.status === 'FAILED'
                        ? 'suspended'
                        : 'under_review'
                  }
                />
              </View>

              <View style={styles.actions}>
                {batch.status === 'PENDING' ? (
                  <Button
                    title="Mark Processing"
                    variant="outline"
                    size="sm"
                    onPress={() => handleUpdateBatch(batch, 'PROCESSING')}
                    style={{ flex: 1 }}
                  />
                ) : null}
                {batch.status !== 'PAID_OUT' ? (
                  <Button
                    title="Mark Paid Out"
                    variant="primary"
                    size="sm"
                    onPress={() => handleUpdateBatch(batch, 'PAID_OUT')}
                    style={{ flex: 1 }}
                  />
                ) : null}
                {batch.status === 'PAID_OUT' && !batch.invoice ? (
                  <Button
                    title="Issue GST Invoice"
                    variant="secondary"
                    size="sm"
                    onPress={() => handleGenerateInvoice(batch)}
                    loading={generateInvoiceMutation.isPending}
                    style={{ flex: 1 }}
                  />
                ) : null}
                {batch.invoice ? (
                  <Text
                    style={{
                      color: theme.colors.success,
                      fontSize: 12,
                      fontWeight: '700',
                    }}
                  >
                    Invoice #{batch.invoice.invoiceNumber}
                  </Text>
                ) : null}
              </View>
            </Card>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  toggleRow: { flexDirection: 'row', gap: 8 },
  toggleBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  list: { gap: 10 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: { fontSize: 14, fontWeight: '700' },
  sub: { fontSize: 12, marginTop: 2 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
});
