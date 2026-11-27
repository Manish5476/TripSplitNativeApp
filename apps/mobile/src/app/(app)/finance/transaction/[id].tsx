import GlobalLoader from '../../../../components/common/GlobalLoader';
import AppIcon from '../../../../components/common/AppIcon';
import React, { useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ScrollView,
  Image,
  Linking,
  useWindowDimensions,
  Pressable,
  TextInput,
  Share,
} from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { Badge } from '../../../../components/ui/Badge';
import { BottomSheet } from '../../../../components/ui/BottomSheet';
import { Card } from '../../../../components/ui/Card';
import { StatusChip } from '../../../../components/ui/StatusChip';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  useTransaction,
  useDeleteTransaction,
  useLendingDetails,
  useRecordRepayment,
} from '../../../../hooks/useFinance';
import { useTheme } from '../../../../providers/ThemeProvider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlobalBackground } from '../../../../components/ui/GlobalBackground';
import { Typography } from '../../../../components/ui/Typography';
import { appAlert, showConfirmDialog } from '../../../../utils/dialog';
import { safeFormatCurrency } from '../../../../utils/formatters';
import { formatDate, formatTime } from '../../../../utils/formatters';
import * as Clipboard from 'expo-clipboard';
import { showToast } from '../../../../utils/toast';
import { haptics } from '../../../../utils/haptics';
import { APP_NAME } from '../../../../config/branding';

const CATEGORY_META: Record<string, { icon: string; color: string }> = {
  food: { icon: 'coffee', color: '#F59E0B' },
  stay: { icon: 'home', color: '#8B5CF6' },
  transport: { icon: 'truck', color: '#3B82F6' },
  activity: { icon: 'activity', color: '#EC4899' },
  shopping: { icon: 'shopping-bag', color: '#F97316' },
  health: { icon: 'heart', color: '#EF4444' },
  other: { icon: 'file-text', color: '#6B7280' },
  Transport: { icon: 'truck', color: '#3B82F6' },
  Food: { icon: 'coffee', color: '#F59E0B' },
  Shopping: { icon: 'shopping-bag', color: '#F97316' },
  Entertainment: { icon: 'film', color: '#EC4899' },
  Bills: { icon: 'file-text', color: '#6366F1' },
  Healthcare: { icon: 'heart', color: '#EF4444' },
  Education: { icon: 'book-open', color: '#14B8A6' },
  Rent: { icon: 'home', color: '#8B5CF6' },
  Travel: { icon: 'map', color: '#10B981' },
  Lending: { icon: 'arrow-up-right', color: '#F59E0B' },
  Borrowing: { icon: 'arrow-down-left', color: '#EC4899' },
  Repayment: { icon: 'check-circle', color: '#10B981' },
  lending: { icon: 'arrow-up-right', color: '#F59E0B' },
  borrowing: { icon: 'arrow-down-left', color: '#EC4899' },
  repayment: { icon: 'check-circle', color: '#10B981' },
};

const getCategoryMeta = (category: string) =>
  CATEGORY_META[category] ||
  CATEGORY_META[category?.toLowerCase()] || {
    icon: 'shopping-bag',
    color: '#6B7280',
  };

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase())
    .join('');

const AVATAR_COLORS = [
  '#6366F1',
  '#EC4899',
  '#10B981',
  '#F59E0B',
  '#3B82F6',
  '#EF4444',
];
const colorForName = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++)
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const REPAYMENT_METHODS = ['UPI', 'Cash', 'Card', 'Net Banking', 'Other'];

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;

  const { data: tx, isLoading, refetch: refetchTx } = useTransaction(id);
  const { mutate: deleteTx, isPending: isDeleting } = useDeleteTransaction();

  // Lending details (if transaction has an associated debt record)
  const relationshipId = tx?.relationshipId;
  const { data: debtData, refetch: refetchDebt } =
    useLendingDetails(relationshipId);
  const debt = debtData?.debt;
  const repayments = debtData?.repayments || [];

  const recordRepaymentMutation = useRecordRepayment();

  // Modal state for recording repayment
  const [repayModalVisible, setRepayModalVisible] = useState(false);
  const [repayAmount, setRepayAmount] = useState('');
  const [repayMethod, setRepayMethod] = useState('UPI');
  const [repayNotes, setRepayNotes] = useState('');

  const isLent = tx?.type === 'lent';
  const isBorrowed = tx?.type === 'borrowed';
  const isRepayment = tx?.type === 'repayment';
  const isLendingTx =
    isLent || isBorrowed || isRepayment || Boolean(relationshipId);

  const isExpense = tx?.type === 'expense' || tx?.type === 'trip_expense';
  const isTripExpense = tx?.type === 'trip_expense';
  const meta = getCategoryMeta(
    tx?.category ||
      (isLent
        ? 'Lending'
        : isBorrowed
          ? 'Borrowing'
          : isRepayment
            ? 'Repayment'
            : 'other'),
  );
  const coverImage = tx?.tripId?.coverImage;

  const shareAmount = tx?.myShare ?? tx?.amount ?? 0;
  const hasDifferentTotal =
    typeof tx?.totalExpenseAmount === 'number' &&
    tx?.totalExpenseAmount !== shareAmount;
  const splitNames: string[] = Array.isArray(tx?.splitWith) ? tx.splitWith : [];
  const perPersonShare =
    hasDifferentTotal && splitNames.length > 0
      ? Math.round(tx.totalExpenseAmount / (splitNames.length + 1))
      : null;

  const handleDelete = () => {
    showConfirmDialog({
      title: 'Delete Transaction',
      message:
        'Are you sure you want to delete this transaction? This cannot be undone.',
      confirmLabel: 'Delete',
      destructive: true,
      onConfirm: () => {
        deleteTx(
          { id: id as string, permanent: true },
          { onSuccess: () => router.back() },
        );
      },
    });
  };

  const handleEdit = () => {
    router.push(`/(app)/finance/transaction/edit/${id}`);
  };

  const handleCopyDetails = async () => {
    try {
      const prefix = isExpense || isBorrowed ? '-' : '+';
      await Clipboard.setStringAsync(
        `${tx?.title || 'Transaction'}: ${prefix}${safeFormatCurrency(shareAmount)} (${formatDate(tx?.date)})`,
      );
      showToast.success('Copied', 'Transaction details copied to clipboard');
    } catch {
      showToast.error('Copy Failed', 'Could not copy to clipboard');
    }
  };

  const handleShareDetails = async () => {
    haptics.light();
    const prefix = isExpense || isBorrowed ? '-' : '+';
    const message = `${tx?.title || 'Transaction'} — ${prefix}${safeFormatCurrency(shareAmount)} on ${formatDate(tx?.date)} via ${APP_NAME}`;
    try {
      await Share.share({ message, title: 'Transaction Details' });
    } catch {
      /* cancelled */
    }
  };

  const openInMaps = (lat: number, lng: number) => {
    const url = Platform.select({
      ios: `maps:0,0?q=${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}`,
      default: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    });
    if (url) Linking.openURL(url).catch(() => {});
  };

  const handleOpenRepayModal = () => {
    haptics.medium();
    const maxRepay = debt ? debt.outstandingAmount : tx?.amount || 0;
    setRepayAmount(String(maxRepay));
    setRepayMethod('UPI');
    setRepayNotes('');
    setRepayModalVisible(true);
  };

  const handleSubmitRepayment = () => {
    const num = Number(repayAmount);
    const maxAllowed = debt ? debt.outstandingAmount : tx?.amount || 0;

    if (!repayAmount || isNaN(num) || num <= 0) {
      haptics.warning();
      appAlert('Invalid Amount', 'Please enter a valid positive amount.');
      return;
    }

    if (num > maxAllowed) {
      haptics.warning();
      appAlert(
        'Amount Exceeds Balance',
        `Maximum outstanding balance is ₹${maxAllowed.toLocaleString('en-IN')}. Please enter an amount up to this limit.`,
      );
      return;
    }

    const targetDebtId = debt?._id || relationshipId;
    if (!targetDebtId) {
      appAlert('Error', 'No associated lending record found.');
      return;
    }

    haptics.success();

    recordRepaymentMutation.mutate(
      {
        id: targetDebtId,
        amount: num,
        paymentMethod: repayMethod,
        notes: repayNotes.trim() || undefined,
      },
      {
        onSuccess: () => {
          setRepayModalVisible(false);
          showToast.success(
            'Repayment Recorded',
            `₹${num.toLocaleString('en-IN')} recorded successfully.`,
          );
          refetchTx();
          refetchDebt();
        },
        onError: (error: any) => {
          appAlert(
            'Repayment Failed',
            error?.message || 'Could not record repayment.',
          );
        },
      },
    );
  };

  const handleRemindContact = async () => {
    haptics.medium();
    const counterparty = tx?.personName || debt?.personName || 'there';
    const outstanding = debt ? debt.outstandingAmount : tx?.amount || 0;
    const msg = `Hi ${counterparty}, gentle reminder regarding the ₹${outstanding.toLocaleString('en-IN')} for "${tx?.title || 'Personal Loan'}". You can UPI me anytime. Thanks!`;

    if (tx?.personPhone || debt?.phone) {
      let phone = (tx?.personPhone || debt?.phone || '').replace(/[^0-9]/g, '');
      if (phone.length === 10) phone = '91' + phone;
      const whatsappUrl = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(msg)}`;
      const canOpen = await Linking.canOpenURL(whatsappUrl).catch(() => false);
      if (canOpen) {
        Linking.openURL(whatsappUrl);
        return;
      }
    }

    Share.share({
      message: msg,
      title: 'Payment Reminder',
    });
  };

  if (isLoading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <GlobalLoader
          variant="inline"
          size="large"
          color={theme.colors.accent}
        />
      </View>
    );
  }

  if (!tx) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <Typography variant="body" color="textSecondary">
          Transaction not found.
        </Typography>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            marginTop: theme.spacing[5],
            minHeight: 44,
            justifyContent: 'center',
          }}
        >
          <Typography variant="body" weight="semibold" color="primary">
            Go Back
          </Typography>
        </TouchableOpacity>
      </View>
    );
  }

  // Sub-components mapped to Theme
  const InfoRow = ({
    label,
    value,
    color = 'textPrimary',
  }: {
    label: string;
    value: string;
    color?: any;
  }) => (
    <View style={styles.infoRow}>
      <Typography variant="bodySm" color="textSecondary">
        {label}
      </Typography>
      <Typography
        variant="body"
        color={color}
        weight="medium"
        style={styles.infoValue}
      >
        {value}
      </Typography>
    </View>
  );

  const SectionHeader = ({ title }: { title: string }) => (
    <Typography
      variant="overline"
      color="textTertiary"
      style={{
        marginLeft: theme.spacing[4],
        marginBottom: theme.spacing[2],
        marginTop: theme.spacing[6],
      }}
    >
      {title}
    </Typography>
  );

  const counterpartyName = tx.personName || debt?.personName;
  const counterpartyPhone = tx.personPhone || debt?.phone;
  const hasFriendLink = Boolean(tx.personUserId || debt?.personUserId);

  // Color logic for hero
  const heroAmountColor = isLent
    ? '#F59E0B'
    : isBorrowed
      ? '#EC4899'
      : isRepayment
        ? '#10B981'
        : isExpense
          ? 'textPrimary'
          : 'success';
  const heroAmountSign = isExpense || isBorrowed ? '−' : '+';

  const dividerStyle = [
    styles.divider,
    { backgroundColor: theme.colors.border },
  ];
  const txStatusLabel = isLendingTx
    ? debt?.status === 'settled'
      ? 'Settled'
      : debt?.status === 'partially_paid'
        ? 'Partial'
        : 'Pending'
    : tx.status === 'failed'
      ? 'Failed'
      : tx.status === 'pending'
        ? 'Pending'
        : 'Settled';
  const txStatusVariant =
    txStatusLabel === 'Settled'
      ? 'verified'
      : txStatusLabel === 'Failed'
        ? 'suspended'
        : 'under_review';
  const paidByLabel = tx.paidByName || (isBorrowed ? counterpartyName : 'You');
  const splitMethodLabel =
    tx.splitMethod || (splitNames.length > 0 ? 'Equal' : 'Personal');
  const linkedTripId =
    typeof tx.tripId === 'string' ? tx.tripId : tx.tripId?._id || tx.tripId?.id;
  const linkedTripName = tx.tripName || tx.tripId?.title;

  const renderMobile = () => (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <GlobalBackground />
      </View>

      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: Platform.OS === 'web' ? 20 : insets.top + 12,
            borderBottomColor: theme.colors.border,
            backgroundColor: theme.colors.surface,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <AppIcon
            name="arrow-left"
            size={22}
            color={theme.colors.textPrimary}
          />
        </TouchableOpacity>
        <Typography variant="title" weight="bold">
          {isLent
            ? 'Lent Details'
            : isBorrowed
              ? 'Borrowed Details'
              : isRepayment
                ? 'Repayment Details'
                : 'Transaction Details'}
        </Typography>
        <TouchableOpacity
          onPress={handleShareDetails}
          style={[styles.backBtn, { alignItems: 'flex-end' }]}
          accessibilityRole="button"
          accessibilityLabel="Share transaction"
        >
          <AppIcon name="share-2" size={20} color={theme.colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 80 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Transaction Summary Hero */}
        <Card
          variant="outlined"
          padding={20}
          style={[
            styles.heroCardMobile,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <View style={styles.heroSection}>
            <View
              style={[
                styles.heroIconWrapper,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                  borderWidth: 1,
                },
              ]}
            >
              <AppIcon
                name={meta.icon}
                size={28}
                color={theme.colors.textPrimary}
              />
            </View>
            <Typography
              variant="h3"
              weight="bold"
              color="textPrimary"
              align="center"
              style={{ marginTop: theme.spacing[4] }}
            >
              {tx.title || 'Untitled'}
            </Typography>
            <Typography
              variant="display"
              weight="black"
              color={heroAmountColor as any}
              align="center"
              style={{
                marginVertical: theme.spacing[2],
                fontVariant: ['tabular-nums'],
              }}
            >
              {heroAmountSign}
              {safeFormatCurrency(shareAmount)}
            </Typography>

            <View style={styles.heroPills}>
              <StatusChip
                label={txStatusLabel}
                variant={txStatusVariant}
                size="md"
              />
              <StatusChip
                label={
                  isLent
                    ? 'I Lent'
                    : isBorrowed
                      ? 'I Borrowed'
                      : isRepayment
                        ? 'Repayment'
                        : tx.category || 'Expense'
                }
                variant="neutral"
                icon={meta.icon}
                size="md"
              />
            </View>

            <Typography
              variant="caption"
              color="textSecondary"
              style={{ marginTop: 10 }}
            >
              {formatDate(tx.date)} · {formatTime(tx.date)}
            </Typography>
          </View>
        </Card>

        {/* 2. PERSONAL LENDING / BORROWING CARD */}
        {Boolean(counterpartyName) && (
          <>
            <SectionHeader
              title={
                isLent
                  ? 'Lent Counterparty'
                  : isBorrowed
                    ? 'Borrowed From'
                    : 'Counterparty'
              }
            />
            <Card variant="outlined" padding={16} style={styles.infoCard}>
              <View style={styles.counterpartyHeader}>
                <View
                  style={[
                    styles.avatar,
                    {
                      backgroundColor: colorForName(
                        counterpartyName || 'Person',
                      ),
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                    },
                  ]}
                >
                  <Typography variant="body" weight="bold" color="textInverse">
                    {initials(counterpartyName || 'P')}
                  </Typography>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Typography variant="body" weight="bold">
                    {counterpartyName}
                  </Typography>
                  {Boolean(counterpartyPhone) && (
                    <Typography variant="caption" color="textSecondary">
                      {counterpartyPhone}
                    </Typography>
                  )}
                  {hasFriendLink && (
                    <View style={styles.friendTag}>
                      <AppIcon
                        name="users"
                        size={10}
                        color={theme.colors.accent}
                      />
                      <Typography
                        variant="caption"
                        color="accent"
                        weight="medium"
                      >
                        {APP_NAME} User
                      </Typography>
                    </View>
                  )}
                </View>
              </View>

              {Boolean(debt) && (
                <>
                  <View style={dividerStyle} />
                  <InfoRow
                    label="Outstanding Balance"
                    value={safeFormatCurrency(debt.outstandingAmount)}
                    color={
                      debt.outstandingAmount > 0
                        ? isLent
                          ? 'warning'
                          : 'danger'
                        : 'success'
                    }
                  />
                  <View style={dividerStyle} />
                  <InfoRow
                    label="Repaid So Far"
                    value={`${safeFormatCurrency(debt.repaidAmount)} of ${safeFormatCurrency(debt.amount)}`}
                  />
                  {Boolean(debt.dueDate) && (
                    <>
                      <View style={dividerStyle} />
                      <InfoRow
                        label="Due Date"
                        value={formatDate(debt.dueDate)}
                      />
                    </>
                  )}
                </>
              )}

              {/* Lending Action Buttons */}
              {Boolean(debt && debt.outstandingAmount > 0) && (
                <View
                  style={[
                    styles.lendingActionButtonsRow,
                    { borderTopColor: theme.colors.border },
                  ]}
                >
                  <TouchableOpacity
                    style={[
                      styles.lendingPrimaryBtn,
                      {
                        backgroundColor: isLent
                          ? theme.colors.warning
                          : theme.colors.positive,
                      },
                    ]}
                    onPress={handleOpenRepayModal}
                    activeOpacity={0.8}
                  >
                    <AppIcon
                      name="check-circle"
                      size={15}
                      color={theme.colors.accentOn}
                    />
                    <Typography variant="bodySm" weight="bold" color="accentOn">
                      Record Repayment
                    </Typography>
                  </TouchableOpacity>

                  {isLent && (
                    <TouchableOpacity
                      style={[
                        styles.remindBtn,
                        {
                          borderColor: theme.colors.border,
                          backgroundColor: theme.colors.surfaceElevated,
                        },
                      ]}
                      onPress={handleRemindContact}
                      activeOpacity={0.8}
                    >
                      <AppIcon
                        name="bell"
                        size={15}
                        color={theme.colors.textPrimary}
                      />
                      <Typography variant="bodySm" weight="semibold">
                        Remind
                      </Typography>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </Card>
          </>
        )}

        {/* 3. Repayments History */}
        {repayments.length > 0 && (
          <>
            <SectionHeader title="Repayment History" />
            <Card variant="outlined" padding={16} style={styles.infoCard}>
              <View style={{ gap: 12 }}>
                {repayments.map((rep: any, idx: number) => (
                  <View key={rep._id || idx} style={styles.repaymentRow}>
                    <View
                      style={[
                        styles.miniIconBg,
                        {
                          backgroundColor: theme.colors.surfaceElevated,
                          borderColor: theme.colors.border,
                          borderWidth: 1,
                        },
                      ]}
                    >
                      <AppIcon
                        name="check"
                        size={14}
                        color={theme.colors.positive}
                      />
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Typography variant="bodySm" weight="semibold">
                        Repaid {safeFormatCurrency(rep.amount)}
                      </Typography>
                      <Typography variant="caption" color="textTertiary">
                        {formatDate(rep.date)} • {rep.paymentMethod || 'UPI'}
                      </Typography>
                    </View>
                  </View>
                ))}
              </View>
            </Card>
          </>
        )}

        {/* 4. Summary Card */}
        <SectionHeader title="Summary" />
        <Card variant="outlined" padding={16} style={styles.infoCard}>
          <InfoRow label="Description" value={tx.title || 'Untitled'} />
          <View style={dividerStyle} />
          <View style={styles.infoRow}>
            <Typography variant="bodySm" color="textSecondary">
              Paid by
            </Typography>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
            >
              <View
                style={[
                  styles.avatar,
                  {
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    backgroundColor: colorForName(paidByLabel || 'U'),
                  },
                ]}
              >
                <Typography variant="caption" weight="bold" color="textInverse">
                  {initials(paidByLabel || 'U')}
                </Typography>
              </View>
              <Typography variant="body" weight="medium">
                {paidByLabel}
              </Typography>
            </View>
          </View>
          <View style={dividerStyle} />
          <InfoRow label="Category" value={tx.category || 'Other'} />
          <View style={dividerStyle} />
          <InfoRow label="Split Method" value={splitMethodLabel} />
          <View style={dividerStyle} />
          <InfoRow label="Type" value={tx.type.replace('_', ' ')} />
          <View style={dividerStyle} />
          <InfoRow
            label="Amount"
            value={`${heroAmountSign}${safeFormatCurrency(shareAmount)}`}
            color={heroAmountColor as any}
          />
          {Boolean(tx.paymentMethod) && (
            <>
              <View style={dividerStyle} />
              <InfoRow label="Payment Method" value={tx.paymentMethod} />
            </>
          )}
        </Card>

        {/* 5. Date & Time */}
        <SectionHeader title="Date & Time" />
        <Card variant="outlined" padding={16} style={styles.infoCard}>
          <InfoRow label="Date" value={formatDate(tx.date)} />
          <View style={dividerStyle} />
          <InfoRow label="Time" value={formatTime(tx.date)} />
        </Card>

        {/* 6. Split Details (if Trip Split) */}
        {(splitNames.length > 0 || hasDifferentTotal) && (
          <>
            <SectionHeader title="Split Breakdown" />
            <Card variant="outlined" padding={16} style={styles.infoCard}>
              <InfoRow
                label="Total Bill"
                value={safeFormatCurrency(tx.totalExpenseAmount ?? tx.amount)}
              />
              <View style={dividerStyle} />
              <InfoRow
                label="Your Share"
                value={safeFormatCurrency(shareAmount)}
                color="primary"
              />

              {splitNames.length > 0 && (
                <View
                  style={{ marginTop: theme.spacing[4], gap: theme.spacing[3] }}
                >
                  {splitNames.map((name, idx) => (
                    <View
                      key={`${name}-${idx}`}
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                    >
                      <View
                        style={[
                          styles.avatar,
                          { backgroundColor: colorForName(name) },
                        ]}
                      >
                        <Typography
                          variant="caption"
                          weight="bold"
                          color="textInverse"
                        >
                          {initials(name)}
                        </Typography>
                      </View>
                      <Typography
                        variant="bodySm"
                        weight="medium"
                        style={{ flex: 1, marginLeft: theme.spacing[3] }}
                      >
                        {name}
                      </Typography>
                      {perPersonShare != null && (
                        <Typography
                          variant="bodySm"
                          weight="semibold"
                          color="textPrimary"
                          style={{ fontVariant: ['tabular-nums'] }}
                        >
                          {safeFormatCurrency(perPersonShare)}
                        </Typography>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </Card>
          </>
        )}

        {/* 7. Related Trip */}
        {Boolean(linkedTripName || linkedTripId) && (
          <>
            <SectionHeader title="Trip" />
            <TouchableOpacity
              activeOpacity={0.8}
              disabled={!linkedTripId}
              onPress={() => {
                if (linkedTripId) {
                  router.push(`/(app)/trips/${linkedTripId}`);
                }
              }}
            >
              <Card
                variant="outlined"
                padding={0}
                style={[styles.infoCard, { overflow: 'hidden' }]}
              >
                {Boolean(coverImage) && (
                  <Image
                    source={{ uri: coverImage }}
                    style={{ width: '100%', height: 100 }}
                  />
                )}
                <View
                  style={{
                    padding: theme.spacing[4],
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: theme.spacing[3],
                    }}
                  >
                    <View
                      style={[
                        styles.miniIconBg,
                        {
                          backgroundColor: theme.colors.surfaceElevated,
                          borderColor: theme.colors.border,
                          borderWidth: 1,
                        },
                      ]}
                    >
                      <AppIcon
                        name="map"
                        size={16}
                        color={theme.colors.accent}
                      />
                    </View>
                    <View>
                      <Typography variant="caption" color="textSecondary">
                        Trip
                      </Typography>
                      <Typography variant="body" weight="semibold">
                        {linkedTripName || 'Trip'}
                      </Typography>
                    </View>
                  </View>
                  {Boolean(linkedTripId) && (
                    <AppIcon
                      name="chevron-right"
                      size={20}
                      color={theme.colors.textTertiary}
                    />
                  )}
                </View>
              </Card>
            </TouchableOpacity>
          </>
        )}

        {/* 8. Location */}
        {tx.location?.latitude != null && tx.location?.longitude != null && (
          <>
            <SectionHeader title="Location" />
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                openInMaps(tx.location.latitude, tx.location.longitude)
              }
            >
              <Card
                variant="outlined"
                padding={16}
                style={[
                  styles.infoCard,
                  {
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  },
                ]}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: theme.spacing[3],
                  }}
                >
                  <View
                    style={[
                      styles.miniIconBg,
                      {
                        backgroundColor: theme.colors.surfaceElevated,
                        borderColor: theme.colors.border,
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <AppIcon name="map-pin" size={16} color={meta.color} />
                  </View>
                  <View>
                    <Typography variant="bodySm" weight="medium">
                      View on Map
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {tx.location.latitude.toFixed(4)},{' '}
                      {tx.location.longitude.toFixed(4)}
                    </Typography>
                  </View>
                </View>
                <AppIcon
                  name="external-link"
                  size={18}
                  color={theme.colors.textTertiary}
                />
              </Card>
            </TouchableOpacity>
          </>
        )}

        {/* 9. Notes */}
        {Boolean(tx.notes) && (
          <>
            <SectionHeader title="Notes" />
            <Card variant="outlined" padding={16} style={styles.infoCard}>
              <View style={{ flexDirection: 'row', gap: theme.spacing[3] }}>
                <AppIcon
                  name="align-left"
                  size={18}
                  color={theme.colors.textTertiary}
                  style={{ marginTop: 2 }}
                />
                <Typography
                  variant="body"
                  color="textSecondary"
                  style={{ flex: 1, lineHeight: 22 }}
                >
                  {`"${tx.notes}"`}
                </Typography>
              </View>
            </Card>
          </>
        )}

        {/* 10. Quick Actions */}
        <View style={{ marginTop: theme.spacing[6], gap: theme.spacing[3] }}>
          <Card
            variant="outlined"
            padding={14}
            onPress={handleCopyDetails}
            style={styles.actionBtn}
          >
            <AppIcon name="copy" size={18} color={theme.colors.textPrimary} />
            <Typography variant="body" weight="semibold">
              Copy Summary
            </Typography>
          </Card>

          {!isLendingTx && (
            <Card
              variant="outlined"
              padding={14}
              onPress={handleEdit}
              style={styles.actionBtn}
            >
              <AppIcon
                name="edit-2"
                size={18}
                color={theme.colors.textPrimary}
              />
              <Typography variant="body" weight="semibold">
                Edit Transaction
              </Typography>
            </Card>
          )}

          <Card
            variant="outlined"
            padding={14}
            onPress={handleDelete}
            style={[
              styles.actionBtn,
              { borderColor: `${theme.colors.negative}45` },
            ]}
          >
            <AppIcon name="trash-2" size={18} color={theme.colors.danger} />
            <Typography variant="body" weight="semibold" color="danger">
              Delete Transaction
            </Typography>
          </Card>
        </View>
      </ScrollView>
    </View>
  );

  const renderDesktop = () => (
    <View
      style={[
        styles.desktopContainer,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <GlobalBackground />
      </View>

      {/* Top App Bar */}
      <View
        style={[
          styles.header,
          {
            paddingTop: 18,
            backgroundColor: theme.colors.surface,
            borderBottomColor: theme.colors.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <AppIcon
            name="arrow-left"
            size={22}
            color={theme.colors.textPrimary}
          />
        </TouchableOpacity>
        <Typography variant="title" weight="bold">
          Transaction Details
        </Typography>
        <TouchableOpacity
          onPress={handleShareDetails}
          style={[styles.backBtn, { alignItems: 'flex-end' }]}
          accessibilityRole="button"
          accessibilityLabel="Share transaction"
        >
          <AppIcon name="share-2" size={20} color={theme.colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.desktopScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.desktopMaxWidth}>
          {/* Hero Card */}
          <Animated.View entering={FadeInDown.duration(300)}>
            <Card
              variant="outlined"
              padding={24}
              style={styles.desktopHeroCard}
            >
              <View style={styles.heroHeaderRow}>
                <View
                  style={[
                    styles.desktopHeroIcon,
                    {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.border,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <AppIcon
                    name={meta.icon}
                    size={30}
                    color={theme.colors.textPrimary}
                  />
                </View>
                <View style={styles.heroTitleCol}>
                  <Typography variant="h3" weight="bold" color="textPrimary">
                    {tx.title || 'Untitled'}
                  </Typography>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                      marginTop: 6,
                    }}
                  >
                    <StatusChip
                      label={txStatusLabel}
                      variant={txStatusVariant}
                      size="md"
                    />
                    <StatusChip
                      label={
                        isLent
                          ? 'I Lent'
                          : isBorrowed
                            ? 'I Borrowed'
                            : isRepayment
                              ? 'Repayment'
                              : tx.category || 'Expense'
                      }
                      variant="neutral"
                      icon={meta.icon}
                      size="md"
                    />
                    {Boolean(counterpartyName) && (
                      <Typography
                        variant="caption"
                        color="textSecondary"
                      >{`• With ${counterpartyName}`}</Typography>
                    )}
                  </View>
                  <Typography
                    variant="caption"
                    color="textTertiary"
                    style={{ marginTop: 6 }}
                  >
                    {formatDate(tx.date)} · {formatTime(tx.date)}
                  </Typography>
                </View>

                <View style={styles.heroAmountCol}>
                  <Typography
                    variant="display"
                    weight="black"
                    color={heroAmountColor as any}
                    style={{ fontVariant: ['tabular-nums'] }}
                  >
                    {heroAmountSign}
                    {safeFormatCurrency(shareAmount)}
                  </Typography>
                </View>
              </View>

              <View
                style={[
                  styles.heroQuickActions,
                  { borderTopColor: theme.colors.border },
                ]}
              >
                {Boolean(debt && debt.outstandingAmount > 0) && (
                  <Pressable
                    style={[
                      styles.heroActionBtn,
                      {
                        backgroundColor: isLent
                          ? theme.colors.warning
                          : theme.colors.positive,
                        borderColor: 'transparent',
                      },
                    ]}
                    onPress={handleOpenRepayModal}
                  >
                    <AppIcon
                      name="check-circle"
                      size={16}
                      color={theme.colors.accentOn}
                    />
                    <Typography variant="bodySm" weight="bold" color="accentOn">
                      Record Repayment
                    </Typography>
                  </Pressable>
                )}
                {isLent && Boolean(debt && debt.outstandingAmount > 0) && (
                  <Pressable
                    style={[
                      styles.heroActionBtn,
                      { borderColor: theme.colors.border },
                    ]}
                    onPress={handleRemindContact}
                  >
                    <AppIcon
                      name="bell"
                      size={16}
                      color={theme.colors.textPrimary}
                    />
                    <Typography variant="bodySm" weight="medium">
                      Remind
                    </Typography>
                  </Pressable>
                )}
                {!isLendingTx && (
                  <Pressable
                    style={[
                      styles.heroActionBtn,
                      { borderColor: theme.colors.border },
                    ]}
                    onPress={handleEdit}
                  >
                    <AppIcon
                      name="edit-2"
                      size={16}
                      color={theme.colors.textPrimary}
                    />
                    <Typography variant="bodySm" weight="medium">
                      Edit
                    </Typography>
                  </Pressable>
                )}
                <Pressable
                  style={[
                    styles.heroActionBtn,
                    { borderColor: theme.colors.border },
                  ]}
                  onPress={handleCopyDetails}
                >
                  <AppIcon
                    name="copy"
                    size={16}
                    color={theme.colors.textPrimary}
                  />
                  <Typography variant="bodySm" weight="medium">
                    Copy
                  </Typography>
                </Pressable>
                <Pressable
                  style={[
                    styles.heroActionBtn,
                    { borderColor: `${theme.colors.negative}45` },
                  ]}
                  onPress={handleDelete}
                >
                  <AppIcon
                    name="trash-2"
                    size={16}
                    color={theme.colors.danger}
                  />
                  <Typography variant="bodySm" weight="medium" color="danger">
                    Delete
                  </Typography>
                </Pressable>
              </View>
            </Card>
          </Animated.View>

          {/* 2 Column Layout */}
          <View style={styles.desktopTwoColumn}>
            {/* LEFT COLUMN */}
            <View style={styles.desktopLeftCol}>
              {/* Counterparty & Debt Status */}
              {Boolean(counterpartyName) && (
                <Animated.View entering={FadeInDown.delay(50).duration(300)}>
                  <Typography
                    variant="h3"
                    weight="bold"
                    style={styles.sectionTitle}
                  >
                    Counterparty Details
                  </Typography>
                  <Card
                    variant="outlined"
                    padding={20}
                    style={styles.desktopInfoCard}
                  >
                    <View style={styles.infoGrid}>
                      <View style={styles.infoGridItem}>
                        <AppIcon
                          name="user"
                          size={16}
                          color={theme.colors.textTertiary}
                        />
                        <View style={{ marginLeft: 12 }}>
                          <Typography variant="caption" color="textSecondary">
                            Person
                          </Typography>
                          <Typography variant="body" weight="semibold">
                            {counterpartyName}
                          </Typography>
                        </View>
                      </View>
                      {Boolean(counterpartyPhone) && (
                        <View style={styles.infoGridItem}>
                          <AppIcon
                            name="phone"
                            size={16}
                            color={theme.colors.textTertiary}
                          />
                          <View style={{ marginLeft: 12 }}>
                            <Typography variant="caption" color="textSecondary">
                              Phone
                            </Typography>
                            <Typography variant="body" weight="semibold">
                              {counterpartyPhone}
                            </Typography>
                          </View>
                        </View>
                      )}
                      {Boolean(debt) && (
                        <>
                          <View style={styles.infoGridItem}>
                            <AppIcon
                              name="clock"
                              size={16}
                              color={theme.colors.textTertiary}
                            />
                            <View style={{ marginLeft: 12 }}>
                              <Typography
                                variant="caption"
                                color="textSecondary"
                              >
                                Outstanding
                              </Typography>
                              <Typography
                                variant="body"
                                weight="bold"
                                color={
                                  debt.outstandingAmount > 0
                                    ? 'warning'
                                    : 'success'
                                }
                              >
                                {safeFormatCurrency(debt.outstandingAmount)}
                              </Typography>
                            </View>
                          </View>
                          <View style={styles.infoGridItem}>
                            <AppIcon
                              name="check-circle"
                              size={16}
                              color={theme.colors.textTertiary}
                            />
                            <View style={{ marginLeft: 12 }}>
                              <Typography
                                variant="caption"
                                color="textSecondary"
                              >
                                Repaid
                              </Typography>
                              <Typography variant="body" weight="semibold">
                                {safeFormatCurrency(debt.repaidAmount)}
                              </Typography>
                            </View>
                          </View>
                        </>
                      )}
                    </View>
                  </Card>
                </Animated.View>
              )}

              {/* Repayments History */}
              {repayments.length > 0 && (
                <Animated.View entering={FadeInDown.delay(100).duration(300)}>
                  <Typography
                    variant="h3"
                    weight="bold"
                    style={styles.sectionTitle}
                  >
                    Repayment History
                  </Typography>
                  <Card
                    variant="outlined"
                    padding={20}
                    style={styles.desktopInfoCard}
                  >
                    <View style={{ gap: 12 }}>
                      {repayments.map((rep: any, idx: number) => (
                        <View key={rep._id || idx} style={styles.repaymentRow}>
                          <View
                            style={[
                              styles.miniIconBg,
                              {
                                backgroundColor: theme.colors.surfaceElevated,
                                borderColor: theme.colors.border,
                                borderWidth: 1,
                              },
                            ]}
                          >
                            <AppIcon
                              name="check"
                              size={14}
                              color={theme.colors.positive}
                            />
                          </View>
                          <View style={{ flex: 1, marginLeft: 10 }}>
                            <Typography variant="bodySm" weight="semibold">
                              Repaid {safeFormatCurrency(rep.amount)}
                            </Typography>
                            <Typography variant="caption" color="textTertiary">
                              {formatDate(rep.date)} •{' '}
                              {rep.paymentMethod || 'UPI'}
                            </Typography>
                          </View>
                        </View>
                      ))}
                    </View>
                  </Card>
                </Animated.View>
              )}

              {/* Split Breakdown (Desktop) */}
              {(splitNames.length > 0 || hasDifferentTotal) && (
                <Animated.View entering={FadeInDown.delay(130).duration(300)}>
                  <Typography
                    variant="h3"
                    weight="bold"
                    style={styles.sectionTitle}
                  >
                    Split Breakdown
                  </Typography>
                  <Card
                    variant="outlined"
                    padding={20}
                    style={styles.desktopInfoCard}
                  >
                    <InfoRow
                      label="Total Bill"
                      value={safeFormatCurrency(
                        tx.totalExpenseAmount ?? tx.amount,
                      )}
                    />
                    <View style={dividerStyle} />
                    <InfoRow
                      label="Your Share"
                      value={safeFormatCurrency(shareAmount)}
                      color="primary"
                    />
                    {splitNames.length > 0 && (
                      <View style={{ marginTop: 14, gap: 10 }}>
                        {splitNames.map((name, idx) => (
                          <View
                            key={`${name}-${idx}`}
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}
                          >
                            <View
                              style={[
                                styles.avatar,
                                { backgroundColor: colorForName(name) },
                              ]}
                            >
                              <Typography
                                variant="caption"
                                weight="bold"
                                color="textInverse"
                              >
                                {initials(name)}
                              </Typography>
                            </View>
                            <Typography
                              variant="bodySm"
                              weight="medium"
                              style={{ flex: 1, marginLeft: 10 }}
                            >
                              {name}
                            </Typography>
                            {perPersonShare != null && (
                              <Typography
                                variant="bodySm"
                                weight="semibold"
                                style={{ fontVariant: ['tabular-nums'] }}
                              >
                                {safeFormatCurrency(perPersonShare)}
                              </Typography>
                            )}
                          </View>
                        ))}
                      </View>
                    )}
                  </Card>
                </Animated.View>
              )}

              {/* General Information */}
              <Animated.View entering={FadeInDown.delay(150).duration(300)}>
                <Typography
                  variant="h3"
                  weight="bold"
                  style={styles.sectionTitle}
                >
                  Summary
                </Typography>
                <Card
                  variant="outlined"
                  padding={20}
                  style={styles.desktopInfoCard}
                >
                  <View style={styles.infoGrid}>
                    <View style={styles.infoGridItem}>
                      <AppIcon
                        name="tag"
                        size={16}
                        color={theme.colors.textTertiary}
                      />
                      <View style={{ marginLeft: 12 }}>
                        <Typography variant="caption" color="textSecondary">
                          Split Method
                        </Typography>
                        <Typography
                          variant="body"
                          weight="semibold"
                          style={{ textTransform: 'capitalize' }}
                        >
                          {splitMethodLabel}
                        </Typography>
                      </View>
                    </View>
                    <View style={styles.infoGridItem}>
                      <AppIcon
                        name="credit-card"
                        size={16}
                        color={theme.colors.textTertiary}
                      />
                      <View style={{ marginLeft: 12 }}>
                        <Typography variant="caption" color="textSecondary">
                          Payment Method
                        </Typography>
                        <Typography variant="body" weight="semibold">
                          {tx.paymentMethod || 'Other'}
                        </Typography>
                      </View>
                    </View>
                    <View style={styles.infoGridItem}>
                      <AppIcon
                        name="dollar-sign"
                        size={16}
                        color={theme.colors.textTertiary}
                      />
                      <View style={{ marginLeft: 12 }}>
                        <Typography variant="caption" color="textSecondary">
                          Type
                        </Typography>
                        <Typography
                          variant="body"
                          weight="semibold"
                          style={{ textTransform: 'capitalize' }}
                        >
                          {tx.type.replace('_', ' ')}
                        </Typography>
                      </View>
                    </View>
                    <View style={styles.infoGridItem}>
                      <AppIcon
                        name="user"
                        size={16}
                        color={theme.colors.textTertiary}
                      />
                      <View style={{ marginLeft: 12 }}>
                        <Typography variant="caption" color="textSecondary">
                          Paid By
                        </Typography>
                        <Typography variant="body" weight="semibold">
                          {paidByLabel}
                        </Typography>
                      </View>
                    </View>
                  </View>
                </Card>
              </Animated.View>

              {/* Notes */}
              {Boolean(tx.notes) && (
                <Animated.View entering={FadeInDown.delay(200).duration(300)}>
                  <Typography
                    variant="h3"
                    weight="bold"
                    style={styles.sectionTitle}
                  >
                    Notes
                  </Typography>
                  <Card
                    variant="outlined"
                    padding={20}
                    style={styles.desktopInfoCard}
                  >
                    <View style={{ flexDirection: 'row', gap: 16 }}>
                      <AppIcon
                        name="align-left"
                        size={20}
                        color={theme.colors.textTertiary}
                        style={{ marginTop: 2 }}
                      />
                      <Typography
                        variant="body"
                        color="textSecondary"
                        style={{ flex: 1, lineHeight: 24, fontSize: 16 }}
                      >
                        {tx.notes}
                      </Typography>
                    </View>
                  </Card>
                </Animated.View>
              )}
            </View>

            {/* RIGHT COLUMN */}
            <View style={styles.desktopRightCol}>
              <Animated.View entering={FadeInRight.delay(200).duration(300)}>
                <Card
                  variant="outlined"
                  padding={20}
                  style={styles.sidebarCard}
                >
                  <Typography
                    variant="body"
                    weight="bold"
                    style={{ marginBottom: 16 }}
                  >
                    Summary
                  </Typography>
                  <InfoRow
                    label="Amount"
                    value={safeFormatCurrency(shareAmount)}
                    color={heroAmountColor as any}
                  />
                  <View
                    style={[
                      styles.sidebarDivider,
                      { backgroundColor: theme.colors.border },
                    ]}
                  />
                  <InfoRow
                    label="Status"
                    value={txStatusLabel}
                    color={
                      txStatusLabel === 'Settled'
                        ? 'success'
                        : txStatusLabel === 'Failed'
                          ? 'danger'
                          : 'warning'
                    }
                  />
                  <View
                    style={[
                      styles.sidebarDivider,
                      { backgroundColor: theme.colors.border },
                    ]}
                  />
                  <InfoRow label="Category" value={tx.category || 'Other'} />
                  {Boolean(linkedTripName || linkedTripId) && (
                    <>
                      <View
                        style={[
                          styles.sidebarDivider,
                          { backgroundColor: theme.colors.border },
                        ]}
                      />
                      <TouchableOpacity
                        disabled={!linkedTripId}
                        onPress={() => {
                          if (linkedTripId) {
                            router.push(`/(app)/trips/${linkedTripId}`);
                          }
                        }}
                      >
                        <InfoRow
                          label="Trip"
                          value={linkedTripName || 'View Trip'}
                          color={linkedTripId ? 'primary' : 'textPrimary'}
                        />
                      </TouchableOpacity>
                    </>
                  )}
                  {Boolean(counterpartyName) && (
                    <>
                      <View
                        style={[
                          styles.sidebarDivider,
                          { backgroundColor: theme.colors.border },
                        ]}
                      />
                      <InfoRow label="Counterparty" value={counterpartyName} />
                    </>
                  )}
                </Card>
              </Animated.View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );

  return (
    <>
      {isDesktop ? renderDesktop() : renderMobile()}

      {/* Repayment BottomSheet */}
      <BottomSheet
        visible={repayModalVisible}
        onClose={() => setRepayModalVisible(false)}
        title="Record Repayment"
        snapPoints={['70%', '92%']}
        scrollable
        testID="repayment-sheet"
      >
        {Boolean(debt) && (
          <View
            style={[
              styles.outstandingNoteCard,
              {
                backgroundColor: theme.colors.warningBg,
                borderColor: theme.colors.warning,
              },
            ]}
          >
            <Typography variant="caption" color="warning" weight="bold">
              Remaining Outstanding: ₹
              {debt.outstandingAmount.toLocaleString('en-IN')}
            </Typography>
          </View>
        )}

        <View style={{ marginTop: 12 }}>
          <Typography
            variant="caption"
            color="textSecondary"
            weight="bold"
            style={{ marginBottom: 6 }}
          >
            REPAYMENT AMOUNT (₹) *
          </Typography>
          <View
            style={[
              styles.modalInputBox,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Typography variant="h3" weight="bold" style={{ marginRight: 6 }}>
              ₹
            </Typography>
            <TextInput
              style={[styles.modalInput, { color: theme.colors.textPrimary }]}
              placeholder="0"
              placeholderTextColor={theme.colors.textTertiary}
              keyboardType="numeric"
              value={repayAmount}
              onChangeText={setRepayAmount}
              autoFocus
            />
          </View>

          {Boolean(debt && debt.outstandingAmount > 0) && (
            <View style={styles.modalQuickRow}>
              <TouchableOpacity
                style={[
                  styles.modalQuickBtn,
                  {
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.surfaceElevated,
                  },
                ]}
                onPress={() => setRepayAmount(String(debt.outstandingAmount))}
              >
                <Typography variant="caption" weight="bold">
                  Full (₹{debt.outstandingAmount})
                </Typography>
              </TouchableOpacity>
              {debt.outstandingAmount > 1 && (
                <TouchableOpacity
                  style={[
                    styles.modalQuickBtn,
                    {
                      borderColor: theme.colors.border,
                      backgroundColor: theme.colors.surfaceElevated,
                    },
                  ]}
                  onPress={() =>
                    setRepayAmount(
                      String(Math.round(debt.outstandingAmount / 2)),
                    )
                  }
                >
                  <Typography variant="caption" weight="bold">
                    Half (₹{Math.round(debt.outstandingAmount / 2)})
                  </Typography>
                </TouchableOpacity>
              )}
            </View>
          )}

          <Typography
            variant="caption"
            color="textSecondary"
            weight="bold"
            style={{ marginTop: 14, marginBottom: 6 }}
          >
            PAYMENT METHOD
          </Typography>
          <View style={styles.repayMethodRow}>
            {REPAYMENT_METHODS.map(m => (
              <TouchableOpacity
                key={m}
                onPress={() => setRepayMethod(m)}
                style={[
                  styles.repayMethodChip,
                  {
                    backgroundColor:
                      repayMethod === m
                        ? theme.colors.accent
                        : theme.colors.surfaceElevated,
                    borderColor:
                      repayMethod === m
                        ? theme.colors.accent
                        : theme.colors.border,
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight="bold"
                  color={repayMethod === m ? 'accentOn' : 'textPrimary'}
                >
                  {m}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>

          <Typography
            variant="caption"
            color="textSecondary"
            weight="bold"
            style={{ marginTop: 14, marginBottom: 6 }}
          >
            NOTES (OPTIONAL)
          </Typography>
          <View
            style={[
              styles.modalInputBox,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <TextInput
              style={[
                styles.modalNotesInput,
                { color: theme.colors.textPrimary },
              ]}
              placeholder="e.g. Paid via GPay, Cash received..."
              placeholderTextColor={theme.colors.textTertiary}
              value={repayNotes}
              onChangeText={setRepayNotes}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.confirmRepayBtn,
              { backgroundColor: theme.colors.accent },
            ]}
            onPress={handleSubmitRepayment}
            disabled={recordRepaymentMutation.isPending}
          >
            {recordRepaymentMutation.isPending ? (
              <GlobalLoader
                variant="inline"
                size="small"
                color={theme.colors.accentOn}
              />
            ) : (
              <Typography variant="body" weight="bold" color="accentOn">
                Confirm Repayment • ₹
                {Number(repayAmount || 0).toLocaleString('en-IN')}
              </Typography>
            )}
          </TouchableOpacity>
        </View>
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },

  content: { padding: 20 },

  // Hero Section
  heroCardMobile: {
    borderRadius: 22,
    marginBottom: 4,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  heroIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    justifyContent: 'center',
  },

  // Standard Cards
  infoCard: {
    borderRadius: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  infoValue: {
    maxWidth: '65%',
    textAlign: 'right',
    textTransform: 'capitalize',
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },

  // Counterparty Section
  counterpartyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  friendTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  lendingActionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  lendingPrimaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    paddingVertical: 11,
    borderRadius: 12,
  },
  remindBtn: {
    paddingHorizontal: 16,
    minHeight: 44,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  // Repayments
  repaymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // Misc
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniIconBg: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Actions
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 48,
    borderRadius: 16,
  },

  // Desktop
  desktopContainer: { flex: 1 },
  desktopScrollContent: { paddingVertical: 24, paddingHorizontal: 32 },
  desktopMaxWidth: { maxWidth: 1080, width: '100%', alignSelf: 'center' },
  desktopHeroCard: { borderRadius: 24, marginBottom: 24 },
  heroHeaderRow: { flexDirection: 'row', alignItems: 'center' },
  desktopHeroIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitleCol: { flex: 1, marginLeft: 20 },
  heroAmountCol: { alignItems: 'flex-end' },
  heroQuickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  heroActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  desktopTwoColumn: { flexDirection: 'row', gap: 24 },
  desktopLeftCol: { flex: 0.68, gap: 20 },
  desktopRightCol: { flex: 0.32 },
  sectionTitle: { fontSize: 16, marginBottom: 10 },
  desktopInfoCard: { borderRadius: 20 },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  infoGridItem: { width: '50%', flexDirection: 'row', alignItems: 'center' },
  sidebarCard: { borderRadius: 20 },
  sidebarDivider: {
    height: 1,
    marginVertical: 10,
  },

  // BottomSheet form inputs
  outstandingNoteCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  modalInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    minHeight: 48,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  modalInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '900',
    padding: 0,
  },
  modalNotesInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  modalQuickRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  modalQuickBtn: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  repayMethodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  repayMethodChip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  confirmRepayBtn: {
    marginTop: 20,
    minHeight: 48,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
