import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BusinessThemeScope } from '@tripsplit/design-system';
import { useTheme } from '../../../providers/ThemeProvider';
import {
  useCreateVendorPayoutBatch,
  useUpdateVendorPayouts,
  useVendorGstStatements,
  useVendorInvoices,
  useVendorLedger,
  useVendorPayouts,
  useVendorWallet,
} from '../../../hooks/useLocal';
import {
  BottomSheet,
  Card,
  EmptyState,
  RetryErrorState,
  SectionHeader,
  Skeleton,
  StatCard,
  StatusChip,
} from '../../../components/ui';
import AppIcon from '../../../components/common/AppIcon';
import { appAlert } from '../../../utils/dialog';
import {
  formatAmount,
  formatDate,
  minorStringToMajor,
} from '../../../utils/formatters';
import { normalizeApiError } from '../../../utils/error';
import {
  extractZodFieldErrors,
  vendorPayoutSettingsSchema,
} from '../../../utils/businessValidation';
import { haptics } from '../../../utils/haptics';
import { showToast } from '../../../utils/toast';
import {
  VendorInvoice,
  VendorPayoutSettlementItem,
  VendorWalletLedgerEntry,
} from '../../../types/local.types';

export { minorStringToMajor };

const SCHEDULES: Array<{ key: 'daily' | 'weekly' | 'monthly'; label: string }> =
  [
    { key: 'daily', label: 'Daily' },
    { key: 'weekly', label: 'Weekly' },
    { key: 'monthly', label: 'Monthly' },
  ];

export default function VendorPayoutsScreen() {
  return (
    <BusinessThemeScope>
      <VendorPayoutsInner />
    </BusinessThemeScope>
  );
}

function VendorPayoutsInner() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {
    data: payoutsData,
    isLoading,
    isRefetching,
    error,
    refetch,
  } = useVendorPayouts();
  const updateMutation = useUpdateVendorPayouts();
  const { data: walletData } = useVendorWallet();
  const { data: ledgerData } = useVendorLedger(1, 15);
  const { data: gstData } = useVendorGstStatements();
  const { data: invoices = [] } = useVendorInvoices();
  const createPayoutBatchMutation = useCreateVendorPayoutBatch();
  const [selectedInvoice, setSelectedInvoice] = useState<VendorInvoice | null>(
    null,
  );

  const existing = payoutsData?.payoutAccount;
  const summary = payoutsData?.summary;
  const walletAvailableMajor = minorStringToMajor(
    walletData?.walletBalanceMinor ?? summary?.walletBalanceMinor ?? '0',
  );
  const escrowPendingMajor = minorStringToMajor(
    walletData?.pendingEscrowMinor ?? summary?.pendingEscrowMinor ?? '0',
  );
  const walletLedgerItems: VendorWalletLedgerEntry[] = Array.isArray(
    ledgerData?.items,
  )
    ? ledgerData.items
    : [];
  const settlements: VendorPayoutSettlementItem[] = Array.isArray(
    payoutsData?.recentSettlements,
  )
    ? payoutsData.recentSettlements
    : [];

  const [accountHolderName, setAccountHolderName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [razorpayLinkedAccountId, setRazorpayLinkedAccountId] = useState('');
  const [stripeConnectedAccountId, setStripeConnectedAccountId] = useState('');
  const [iban, setIban] = useState('');
  const [swiftCode, setSwiftCode] = useState('');
  const [bankCountry, setBankCountry] = useState('');
  const [payoutCurrency, setPayoutCurrency] = useState('INR');
  const [payoutSchedule, setPayoutSchedule] = useState<
    'daily' | 'weekly' | 'monthly'
  >('weekly');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!existing) return;
    setAccountHolderName(existing.accountHolderName || '');
    setUpiId(existing.upiId || '');
    setBankName(existing.bankName || '');
    setIfscCode(existing.ifscCode || '');
    setRazorpayLinkedAccountId(existing.razorpayLinkedAccountId || '');
    setStripeConnectedAccountId(existing.stripeConnectedAccountId || '');
    setSwiftCode(existing.swiftCode || '');
    setBankCountry(existing.bankCountry || '');
    setPayoutCurrency(existing.payoutCurrency || 'INR');
    const sched = existing.payoutSchedule;
    if (sched === 'daily' || sched === 'weekly' || sched === 'monthly') {
      setPayoutSchedule(sched);
    }
  }, [existing]);

  const handleSave = async () => {
    setFieldErrors({});
    haptics.selection();

    const parsed = vendorPayoutSettingsSchema.safeParse({
      accountHolderName,
      upiId: upiId.trim() || undefined,
      bankName: bankName.trim() || undefined,
      accountNumber: accountNumber.trim() || undefined,
      ifscCode: ifscCode.trim() || undefined,
      stripeConnectedAccountId: stripeConnectedAccountId.trim() || undefined,
      iban: iban.trim() ? iban.replace(/\s+/g, '').toUpperCase() : undefined,
      swiftCode: swiftCode.trim() ? swiftCode.trim().toUpperCase() : undefined,
      bankCountry: bankCountry.trim()
        ? bankCountry.trim().toUpperCase()
        : undefined,
      payoutCurrency: payoutCurrency.trim()
        ? payoutCurrency.trim().toUpperCase()
        : undefined,
      payoutSchedule,
    });

    // Allow saving schedule/name/bank edits when a saved last4 or masked IBAN already exists on server
    if (!parsed.success) {
      const errs = extractZodFieldErrors(parsed);
      const onlyMissingNewAcc =
        Object.keys(errs).length === 1 &&
        errs.upiId &&
        Boolean(existing?.accountNumberLast4 || existing?.iban) &&
        !accountNumber.trim() &&
        !iban.trim();
      if (!onlyMissingNewAcc) {
        setFieldErrors(errs);
        return;
      }
    }

    try {
      await updateMutation.mutateAsync({
        accountHolderName: accountHolderName.trim(),
        upiId: upiId.trim() || undefined,
        bankName: bankName.trim() || undefined,
        accountNumber: accountNumber.trim() || undefined,
        ifscCode: ifscCode.trim() ? ifscCode.trim().toUpperCase() : undefined,
        razorpayLinkedAccountId: razorpayLinkedAccountId.trim() || undefined,
        stripeConnectedAccountId: stripeConnectedAccountId.trim() || undefined,
        iban: iban.trim() ? iban.replace(/\s+/g, '').toUpperCase() : undefined,
        swiftCode: swiftCode.trim()
          ? swiftCode.trim().toUpperCase()
          : undefined,
        bankCountry: bankCountry.trim()
          ? bankCountry.trim().toUpperCase()
          : undefined,
        payoutCurrency: payoutCurrency.trim()
          ? payoutCurrency.trim().toUpperCase()
          : undefined,
        payoutSchedule,
      });
      setAccountNumber('');
      setIban('');
      haptics.success();
      showToast.success('Payout settings saved');
    } catch (err: any) {
      appAlert('Could not save payout details', normalizeApiError(err).message);
    }
  };

  const currency = summary?.currency || 'INR';
  const inputStyle = [
    styles.input,
    {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      color: theme.colors.textPrimary,
    },
  ];

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: Math.max(insets.top, 12) + 6,
            borderBottomColor: theme.colors.border,
            backgroundColor: theme.colors.background,
          },
        ]}
      >
        <Pressable
          onPress={() => {
            haptics.light();
            router.back();
          }}
          hitSlop={10}
          style={[
            styles.backBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <AppIcon
            name="arrow-left"
            size={18}
            color={theme.colors.textPrimary}
          />
        </Pressable>

        <View style={styles.headerTextCol}>
          <Text
            style={[styles.headerTitle, { color: theme.colors.textPrimary }]}
          >
            Payouts & Settlement
          </Text>
          <Text
            style={[styles.headerSub, { color: theme.colors.textSecondary }]}
          >
            Bank, UPI & booking earnings
          </Text>
        </View>

        <StatusChip
          variant={
            existing?.isVerified
              ? 'verified'
              : existing
                ? 'under_review'
                : 'neutral'
          }
          label={
            existing?.isVerified
              ? 'Verified'
              : existing
                ? 'Configured'
                : 'Setup Needed'
          }
        />
      </View>

      {isLoading && !payoutsData ? (
        <View style={styles.content}>
          <Skeleton height={110} borderRadius={16} />
          <Skeleton height={240} borderRadius={16} />
        </View>
      ) : error && !payoutsData ? (
        <View style={styles.errorWrap}>
          <RetryErrorState
            title="Could not load payout account"
            message={normalizeApiError(error).message}
            onRetry={() => refetch()}
            isRetrying={isRefetching}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, 24) + 32 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => refetch()}
              tintColor={theme.colors.businessAccent}
              colors={[theme.colors.businessAccent]}
            />
          }
        >
          {/* Earnings KPI Grid */}
          <View style={styles.kpiRow}>
            <StatCard
              icon="wallet"
              title="Available Wallet"
              amount={formatAmount(walletAvailableMajor, currency)}
              subtitle="Ready to withdraw"
              style={{ flex: 1 }}
            />
            <StatCard
              icon="clock"
              title="Pending Escrow"
              amount={formatAmount(escrowPendingMajor, currency)}
              subtitle="Releases T+24h post check-in"
              style={{ flex: 1 }}
            />
          </View>

          <View style={styles.kpiRow}>
            <StatCard
              icon="check-circle"
              title="Completed Payouts"
              amount={formatAmount(
                minorStringToMajor(summary?.completedEarningsMinor ?? 0),
                currency,
              )}
              subtitle={`${summary?.completedCount ?? 0} settled booking(s)`}
              style={{ flex: 1 }}
            />
            <StatCard
              icon="calendar"
              title="Upcoming Confirmed"
              amount={formatAmount(
                minorStringToMajor(summary?.upcomingConfirmedMinor ?? 0),
                currency,
              )}
              subtitle={`${summary?.upcomingCount ?? 0} active stay(s)`}
              style={{ flex: 1 }}
            />
          </View>

          {walletAvailableMajor > 0 ? (
            <Pressable
              onPress={async () => {
                try {
                  haptics.medium();
                  await createPayoutBatchMutation.mutateAsync(undefined);
                  showToast.success(
                    'Payout batch triggered to your linked bank/UPI',
                  );
                } catch (batchErr: any) {
                  appAlert(
                    'Payout Batch Failed',
                    normalizeApiError(batchErr).message,
                  );
                }
              }}
              disabled={createPayoutBatchMutation.isPending}
              style={({ pressed }) => [
                styles.saveBtn,
                { backgroundColor: theme.colors.businessAccent },
                pressed && { opacity: 0.85 },
              ]}
            >
              {createPayoutBatchMutation.isPending ? (
                <ActivityIndicator
                  size="small"
                  color={theme.colors.businessAccentOn}
                />
              ) : (
                <Text
                  style={[
                    styles.saveBtnText,
                    { color: theme.colors.businessAccentOn },
                  ]}
                >
                  Withdraw Available (
                  {formatAmount(walletAvailableMajor, currency)})
                </Text>
              )}
            </Pressable>
          ) : null}

          <Card variant="outlined" padding={16}>
            <SectionHeader
              title="Payout Account Details"
              subtitle="Where completed booking payouts should be settled"
            />

            <View style={styles.fieldGroup}>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                ACCOUNT HOLDER NAME *
              </Text>
              <TextInput
                style={inputStyle}
                value={accountHolderName}
                onChangeText={setAccountHolderName}
                placeholder="Legal name or business name"
                placeholderTextColor={theme.colors.textTertiary}
              />
              {fieldErrors.accountHolderName ? (
                <Text style={[styles.errMsg, { color: theme.colors.negative }]}>
                  {fieldErrors.accountHolderName}
                </Text>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                UPI ID (INSTANT SETTLEMENT)
              </Text>
              <TextInput
                style={inputStyle}
                value={upiId}
                onChangeText={setUpiId}
                autoCapitalize="none"
                placeholder="e.g. royalvilla@okicici"
                placeholderTextColor={theme.colors.textTertiary}
              />
              {fieldErrors.upiId ? (
                <Text style={[styles.errMsg, { color: theme.colors.negative }]}>
                  {fieldErrors.upiId}
                </Text>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                BANK NAME (OPTIONAL)
              </Text>
              <TextInput
                style={inputStyle}
                value={bankName}
                onChangeText={setBankName}
                placeholder="e.g. HDFC Bank"
                placeholderTextColor={theme.colors.textTertiary}
              />
            </View>

            <View style={styles.twoCol}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text
                  style={[styles.label, { color: theme.colors.textSecondary }]}
                >
                  ACCOUNT NUMBER
                </Text>
                <TextInput
                  style={inputStyle}
                  value={accountNumber}
                  onChangeText={setAccountNumber}
                  keyboardType="number-pad"
                  placeholder={
                    existing?.accountNumberLast4
                      ? `****${existing.accountNumberLast4}`
                      : 'Enter digits'
                  }
                  placeholderTextColor={theme.colors.textTertiary}
                />
                {fieldErrors.accountNumber ? (
                  <Text
                    style={[styles.errMsg, { color: theme.colors.negative }]}
                  >
                    {fieldErrors.accountNumber}
                  </Text>
                ) : null}
              </View>

              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text
                  style={[styles.label, { color: theme.colors.textSecondary }]}
                >
                  IFSC CODE
                </Text>
                <TextInput
                  style={inputStyle}
                  value={ifscCode}
                  onChangeText={v => setIfscCode(v.toUpperCase())}
                  autoCapitalize="characters"
                  maxLength={11}
                  placeholder="HDFC0001234"
                  placeholderTextColor={theme.colors.textTertiary}
                />
                {fieldErrors.ifscCode ? (
                  <Text
                    style={[styles.errMsg, { color: theme.colors.negative }]}
                  >
                    {fieldErrors.ifscCode}
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                RAZORPAY ROUTE LINKED ACCOUNT ID (IN / INR)
              </Text>
              <TextInput
                style={inputStyle}
                value={razorpayLinkedAccountId}
                onChangeText={setRazorpayLinkedAccountId}
                autoCapitalize="none"
                placeholder="acc_..."
                placeholderTextColor={theme.colors.textTertiary}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                STRIPE CONNECT ACCOUNT ID (US / EU / SEA)
              </Text>
              <TextInput
                style={inputStyle}
                value={stripeConnectedAccountId}
                onChangeText={setStripeConnectedAccountId}
                autoCapitalize="none"
                placeholder="acct_1..."
                placeholderTextColor={theme.colors.textTertiary}
              />
              {fieldErrors.stripeConnectedAccountId ? (
                <Text style={[styles.errMsg, { color: theme.colors.negative }]}>
                  {fieldErrors.stripeConnectedAccountId}
                </Text>
              ) : null}
            </View>

            <View style={styles.twoCol}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text
                  style={[styles.label, { color: theme.colors.textSecondary }]}
                >
                  IBAN (GLOBAL BANK)
                </Text>
                <TextInput
                  style={inputStyle}
                  value={iban}
                  onChangeText={v => setIban(v.toUpperCase())}
                  autoCapitalize="characters"
                  placeholder={existing?.iban || 'DE89370400440532013000'}
                  placeholderTextColor={theme.colors.textTertiary}
                />
                {fieldErrors.iban ? (
                  <Text
                    style={[styles.errMsg, { color: theme.colors.negative }]}
                  >
                    {fieldErrors.iban}
                  </Text>
                ) : null}
              </View>

              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text
                  style={[styles.label, { color: theme.colors.textSecondary }]}
                >
                  SWIFT / BIC
                </Text>
                <TextInput
                  style={inputStyle}
                  value={swiftCode}
                  onChangeText={v => setSwiftCode(v.toUpperCase())}
                  autoCapitalize="characters"
                  maxLength={11}
                  placeholder="COBADEFFXXX"
                  placeholderTextColor={theme.colors.textTertiary}
                />
                {fieldErrors.swiftCode ? (
                  <Text
                    style={[styles.errMsg, { color: theme.colors.negative }]}
                  >
                    {fieldErrors.swiftCode}
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={styles.twoCol}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text
                  style={[styles.label, { color: theme.colors.textSecondary }]}
                >
                  BANK COUNTRY (ISO-2)
                </Text>
                <TextInput
                  style={inputStyle}
                  value={bankCountry}
                  onChangeText={v => setBankCountry(v.toUpperCase())}
                  autoCapitalize="characters"
                  maxLength={2}
                  placeholder="DE"
                  placeholderTextColor={theme.colors.textTertiary}
                />
              </View>

              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text
                  style={[styles.label, { color: theme.colors.textSecondary }]}
                >
                  PAYOUT CURRENCY (ISO-3)
                </Text>
                <TextInput
                  style={inputStyle}
                  value={payoutCurrency}
                  onChangeText={v => setPayoutCurrency(v.toUpperCase())}
                  autoCapitalize="characters"
                  maxLength={3}
                  placeholder="INR"
                  placeholderTextColor={theme.colors.textTertiary}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text
                style={[styles.label, { color: theme.colors.textSecondary }]}
              >
                SETTLEMENT SCHEDULE
              </Text>
              <View style={styles.scheduleRow}>
                {SCHEDULES.map(s => {
                  const active = payoutSchedule === s.key;
                  return (
                    <Pressable
                      key={s.key}
                      onPress={() => {
                        haptics.selection();
                        setPayoutSchedule(s.key);
                      }}
                      style={[
                        styles.schedulePill,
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
                          styles.schedulePillText,
                          {
                            color: active
                              ? theme.colors.businessAccentOn
                              : theme.colors.textSecondary,
                          },
                        ]}
                      >
                        {s.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Pressable
              onPress={handleSave}
              disabled={updateMutation.isPending}
              style={({ pressed }) => [
                styles.saveBtn,
                { backgroundColor: theme.colors.businessAccent },
                pressed && { opacity: 0.85 },
              ]}
            >
              {updateMutation.isPending ? (
                <ActivityIndicator
                  size="small"
                  color={theme.colors.businessAccentOn}
                />
              ) : (
                <Text
                  style={[
                    styles.saveBtnText,
                    { color: theme.colors.businessAccentOn },
                  ]}
                >
                  Save Payout Settings
                </Text>
              )}
            </Pressable>
          </Card>

          <Card variant="outlined" padding={16}>
            <SectionHeader
              title="Recent Booking Ledger"
              subtitle={`${formatAmount(minorStringToMajor(summary?.monthEarningsMinor ?? 0), currency)} recorded this month`}
            />

            {settlements.length === 0 ? (
              <EmptyState
                icon="wallet"
                title="No settlements yet"
                description="Confirmed and completed guest reservations appear here automatically."
              />
            ) : (
              settlements.map((item, idx) => {
                const isCompleted =
                  String(item.status || '').toLowerCase() === 'completed';
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.ledgerRow,
                      idx < settlements.length - 1 && {
                        borderBottomWidth: 1,
                        borderBottomColor: theme.colors.border,
                      },
                    ]}
                  >
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text
                        style={[
                          styles.ledgerTitle,
                          { color: theme.colors.textPrimary },
                        ]}
                        numberOfLines={1}
                      >
                        #{item.bookingReference} ·{' '}
                        {item.business?.businessName || 'Business'}
                      </Text>
                      <Text
                        style={[
                          styles.ledgerSub,
                          { color: theme.colors.textSecondary },
                        ]}
                        numberOfLines={1}
                      >
                        {item.service?.serviceName || 'Reservation'} ·{' '}
                        {(() => {
                          const ts =
                            item.completedAt ||
                            item.confirmedAt ||
                            item.updatedAt;
                          return ts ? formatDate(ts) : 'Recent';
                        })()}
                      </Text>
                    </View>
                    <View style={styles.ledgerRight}>
                      <Text
                        style={[
                          styles.ledgerAmount,
                          { color: theme.colors.textPrimary },
                        ]}
                      >
                        {formatAmount(
                          minorStringToMajor(item.priceSnapshotMinor),
                          item.currency,
                        )}
                      </Text>
                      <StatusChip
                        variant={isCompleted ? 'verified' : 'under_review'}
                        label={isCompleted ? 'Settled' : 'Confirmed'}
                      />
                    </View>
                  </View>
                );
              })
            )}
          </Card>

          {/* Double-Entry Wallet Ledger */}
          <Card variant="outlined" padding={16}>
            <SectionHeader
              title="Double-Entry Wallet Ledger"
              subtitle="Escrow holds, releases, fees & payouts"
            />
            {walletLedgerItems.length === 0 ? (
              <EmptyState
                icon="file-text"
                title="No ledger entries yet"
                description="Captured escrow payments, releases, and batch withdrawals appear here."
              />
            ) : (
              walletLedgerItems.slice(0, 10).map((entry, idx) => (
                <View
                  key={entry.id}
                  style={[
                    styles.ledgerRow,
                    idx < Math.min(walletLedgerItems.length, 10) - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: theme.colors.border,
                    },
                  ]}
                >
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text
                      style={[
                        styles.ledgerTitle,
                        { color: theme.colors.textPrimary },
                      ]}
                      numberOfLines={1}
                    >
                      {entry.entryType} · {entry.bucket}
                    </Text>
                    <Text
                      style={[
                        styles.ledgerSub,
                        { color: theme.colors.textSecondary },
                      ]}
                      numberOfLines={1}
                    >
                      {formatDate(entry.createdAt)} · Bal:{' '}
                      {formatAmount(
                        minorStringToMajor(entry.balanceAfterMinor),
                        entry.currency || currency,
                      )}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.ledgerAmount,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    {formatAmount(
                      minorStringToMajor(entry.amountMinor),
                      entry.currency || currency,
                    )}
                  </Text>
                </View>
              ))
            )}
          </Card>

          {/* Monthly GST & SAC Tax Statement */}
          {gstData?.totals ? (
            <Card variant="outlined" padding={16}>
              <SectionHeader
                title="GST & SAC Tax Statement"
                subtitle={`${gstData.totals.bookingsCount} captured payment(s)`}
              />
              <View style={styles.kpiRow}>
                <StatCard
                  icon="trending-up"
                  title="Gross Volume"
                  amount={formatAmount(
                    minorStringToMajor(gstData.totals.grossVolumeMinor),
                    gstData.currency || currency,
                  )}
                  subtitle="Captured total"
                  style={{ flex: 1 }}
                />
                <StatCard
                  icon="shield"
                  title="GST / Taxes"
                  amount={formatAmount(
                    minorStringToMajor(gstData.totals.taxTotalMinor),
                    gstData.currency || currency,
                  )}
                  subtitle={`Fee ${formatAmount(minorStringToMajor(gstData.totals.platformFeeTotalMinor), gstData.currency || currency)}`}
                  style={{ flex: 1 }}
                />
              </View>
              {Array.isArray(gstData.sacSummary) &&
              gstData.sacSummary.length > 0
                ? gstData.sacSummary.map((sac: any) => (
                    <View key={sac.sacHsnCode} style={styles.ledgerRow}>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.ledgerTitle,
                            { color: theme.colors.textPrimary },
                          ]}
                        >
                          SAC {sac.sacHsnCode} ({sac.count} bookings)
                        </Text>
                        <Text
                          style={[
                            styles.ledgerSub,
                            { color: theme.colors.textSecondary },
                          ]}
                        >
                          Tax{' '}
                          {formatAmount(
                            minorStringToMajor(sac.taxMinor),
                            gstData.currency || currency,
                          )}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.ledgerAmount,
                          { color: theme.colors.textPrimary },
                        ]}
                      >
                        {formatAmount(
                          minorStringToMajor(sac.hostNetMinor),
                          gstData.currency || currency,
                        )}
                      </Text>
                    </View>
                  ))
                : null}
            </Card>
          ) : null}

          {/* GST Settlement Invoices (Phase 5) */}
          <Card variant="outlined" padding={16}>
            <SectionHeader
              title="GST Settlement Invoices"
              subtitle="Tax breakdown & SAC 998559 statements"
            />
            {invoices.length === 0 ? (
              <EmptyState
                icon="file-text"
                title="No GST invoices issued yet"
                description="Invoices generate when admin settles a payout batch."
              />
            ) : (
              invoices.map((inv: VendorInvoice) => (
                <Pressable
                  key={inv.id}
                  onPress={() => setSelectedInvoice(inv)}
                  style={styles.ledgerRow}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.ledgerTitle,
                        { color: theme.colors.textPrimary },
                      ]}
                    >
                      {inv.invoiceNumber}
                    </Text>
                    <Text
                      style={[
                        styles.ledgerSub,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      SAC {inv.sacCode} · {formatDate(inv.issuedAt)}
                    </Text>
                  </View>
                  <View style={styles.ledgerRight}>
                    <Text
                      style={[
                        styles.ledgerAmount,
                        { color: theme.colors.textPrimary },
                      ]}
                    >
                      {formatAmount(
                        minorStringToMajor(inv.netPayoutMinor),
                        inv.currency || currency,
                      )}
                    </Text>
                    <StatusChip
                      label={inv.status.toUpperCase()}
                      variant={inv.status === 'issued' ? 'verified' : 'neutral'}
                    />
                  </View>
                </Pressable>
              ))
            )}
          </Card>
        </ScrollView>
      )}

      <BottomSheet
        visible={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        title={selectedInvoice?.invoiceNumber || 'Tax Invoice'}
        subtitle={
          selectedInvoice
            ? `SAC ${selectedInvoice.sacCode} · Issued ${formatDate(selectedInvoice.issuedAt)}`
            : undefined
        }
        snapPoints={['65%', '85%']}
        scrollable
        testID="vendor-invoice-detail-sheet"
      >
        {selectedInvoice ? (
          <View style={{ gap: 10, paddingBottom: 24 }}>
            <View style={styles.ledgerRow}>
              <Text
                style={[
                  styles.ledgerSub,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Legal Entity
              </Text>
              <Text
                style={[
                  styles.ledgerTitle,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {selectedInvoice.vendorLegalName || 'Partner Account'}
              </Text>
            </View>
            {selectedInvoice.vendorGstin ? (
              <View style={styles.ledgerRow}>
                <Text
                  style={[
                    styles.ledgerSub,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  GSTIN
                </Text>
                <Text
                  style={[
                    styles.ledgerTitle,
                    { color: theme.colors.textPrimary },
                  ]}
                >
                  {selectedInvoice.vendorGstin}
                </Text>
              </View>
            ) : null}
            <View style={styles.ledgerRow}>
              <Text
                style={[
                  styles.ledgerSub,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Gross Booking Volume
              </Text>
              <Text
                style={[
                  styles.ledgerAmount,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {formatAmount(
                  minorStringToMajor(selectedInvoice.grossBookingMinor),
                  selectedInvoice.currency || currency,
                )}
              </Text>
            </View>
            <View style={styles.ledgerRow}>
              <Text
                style={[
                  styles.ledgerSub,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Platform Commission
              </Text>
              <Text
                style={[
                  styles.ledgerAmount,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {formatAmount(
                  minorStringToMajor(selectedInvoice.commissionFeeMinor),
                  selectedInvoice.currency || currency,
                )}
              </Text>
            </View>
            <View style={styles.ledgerRow}>
              <Text
                style={[
                  styles.ledgerSub,
                  { color: theme.colors.textSecondary },
                ]}
              >
                GST ({(selectedInvoice.gstRateBps / 100).toFixed(2)}%)
              </Text>
              <Text
                style={[
                  styles.ledgerAmount,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {formatAmount(
                  minorStringToMajor(selectedInvoice.gstAmountMinor),
                  selectedInvoice.currency || currency,
                )}
              </Text>
            </View>
            <View style={styles.ledgerRow}>
              <Text
                style={[
                  styles.ledgerTitle,
                  { color: theme.colors.textPrimary },
                ]}
              >
                Net Settlement Payout
              </Text>
              <Text
                style={[styles.ledgerAmount, { color: theme.colors.success }]}
              >
                {formatAmount(
                  minorStringToMajor(selectedInvoice.netPayoutMinor),
                  selectedInvoice.currency || currency,
                )}
              </Text>
            </View>
          </View>
        ) : null}
      </BottomSheet>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextCol: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  headerSub: {
    fontSize: 12,
    marginTop: 1,
  },
  content: {
    padding: 16,
    gap: 14,
  },
  errorWrap: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
  },
  fieldGroup: {
    marginBottom: 12,
    gap: 6,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
  },
  errMsg: {
    fontSize: 12,
    fontWeight: '600',
  },
  scheduleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  schedulePill: {
    flex: 1,
    minHeight: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  schedulePillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  saveBtn: {
    marginTop: 6,
    minHeight: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  ledgerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 12,
  },
  ledgerTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  ledgerSub: {
    fontSize: 12,
  },
  ledgerRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  ledgerAmount: {
    fontSize: 14,
    fontWeight: '700',
  },
});
