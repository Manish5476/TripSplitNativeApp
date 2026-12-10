import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import {
  useCloseVendorSupportTicket,
  useCreateVendorSupportTicket,
  useReplyVendorSupportTicket,
  useVendorSupportTicketDetail,
  useVendorSupportTickets,
} from '../../../../../hooks/useLocal';
import {
  BottomSheet,
  Card,
  EmptyState,
  RetryErrorState,
  StatusChip,
} from '../../../../../components/ui';
import AppIcon from '../../../../../components/common/AppIcon';
import { appAlert } from '../../../../../utils/dialog';
import { normalizeApiError } from '../../../../../utils/error';
import { formatDate } from '../../../../../utils/formatters';
import { haptics } from '../../../../../utils/haptics';
import { showToast } from '../../../../../utils/toast';
import type {
  SupportTicketCategory,
  SupportTicketMessage,
} from '../../../../../types/local.types';

interface SupportTabProps {
  businessId?: string;
}

const CATEGORIES: Array<{ key: SupportTicketCategory; label: string }> = [
  { key: 'kyc_verification', label: 'KYC & Docs' },
  { key: 'service_approval', label: 'Service Review' },
  { key: 'payout_billing', label: 'Payouts & GST' },
  { key: 'booking_dispute', label: 'Booking Dispute' },
  { key: 'technical', label: 'Technical' },
];

export function SupportTab({ businessId }: SupportTabProps) {
  const theme = useTheme();
  const {
    data: tickets = [],
    isLoading,
    error,
    refetch,
  } = useVendorSupportTickets();
  const createMutation = useCreateVendorSupportTicket();
  const closeMutation = useCloseVendorSupportTicket();

  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] =
    useState<SupportTicketCategory>('kyc_verification');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState('');

  const { data: detail } = useVendorSupportTicketDetail(
    selectedTicketId || undefined,
  );
  const replyMutation = useReplyVendorSupportTicket(selectedTicketId || '');

  const handleCreate = async () => {
    if (subject.trim().length < 4 || description.trim().length < 8) {
      appAlert(
        'More Detail Needed',
        'Please enter a clear subject (min 4 chars) and description (min 8 chars).',
      );
      return;
    }
    try {
      haptics.selection();
      await createMutation.mutateAsync({
        ...(businessId ? { businessId } : {}),
        category,
        priority: 'medium',
        subject: subject.trim(),
        description: description.trim(),
      });
      setSubject('');
      setDescription('');
      showToast.success('Support ticket created');
    } catch (err) {
      appAlert('Create Failed', normalizeApiError(err).message);
    }
  };

  const handleReply = async () => {
    if (!selectedTicketId || !replyBody.trim()) return;
    try {
      haptics.selection();
      await replyMutation.mutateAsync(replyBody.trim());
      setReplyBody('');
      showToast.success('Reply sent');
    } catch (err) {
      appAlert('Reply Failed', normalizeApiError(err).message);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="small" color={theme.colors.businessAccent} />
      </View>
    );
  }

  if (error) {
    return (
      <RetryErrorState
        title="Could not load support tickets"
        message={normalizeApiError(error).message}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <View style={styles.container}>
      <Card variant="outlined" padding={16}>
        <Text
          style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}
        >
          Open Support or Dispute Ticket
        </Text>
        <View style={styles.chipWrap}>
          {CATEGORIES.map(cat => {
            const active = category === cat.key;
            return (
              <Pressable
                key={cat.key}
                onPress={() => {
                  haptics.selection();
                  setCategory(cat.key);
                }}
                style={[
                  styles.chip,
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
                    styles.chipText,
                    {
                      color: active
                        ? theme.colors.businessAccentOn
                        : theme.colors.textSecondary,
                    },
                  ]}
                >
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <TextInput
          style={[
            styles.input,
            {
              color: theme.colors.textPrimary,
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.surface,
            },
          ]}
          placeholder="Ticket subject"
          placeholderTextColor={theme.colors.textTertiary}
          value={subject}
          onChangeText={setSubject}
        />
        <TextInput
          style={[
            styles.input,
            styles.textArea,
            {
              color: theme.colors.textPrimary,
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.surface,
            },
          ]}
          placeholder="Describe your issue, booking ref, or verification question..."
          placeholderTextColor={theme.colors.textTertiary}
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <Pressable
          onPress={handleCreate}
          disabled={createMutation.isPending}
          style={[
            styles.submitBtn,
            { backgroundColor: theme.colors.businessAccent },
            createMutation.isPending && { opacity: 0.6 },
          ]}
        >
          {createMutation.isPending ? (
            <ActivityIndicator
              size="small"
              color={theme.colors.businessAccentOn}
            />
          ) : (
            <Text
              style={[
                styles.submitBtnText,
                { color: theme.colors.businessAccentOn },
              ]}
            >
              Submit Support Ticket
            </Text>
          )}
        </Pressable>
      </Card>

      <Card variant="outlined" padding={16}>
        <Text
          style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}
        >
          Your Tickets ({tickets.length})
        </Text>
        {tickets.length === 0 ? (
          <EmptyState
            icon="life-buoy"
            title="No tickets submitted"
            description="Raise a ticket above anytime you need verification, payout, or dispute help."
          />
        ) : (
          tickets.map(ticket => (
            <Pressable
              key={ticket.id}
              onPress={() => setSelectedTicketId(ticket.id)}
              style={[
                styles.ticketRow,
                { borderTopColor: theme.colors.borderLight },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.ticketNum,
                    { color: theme.colors.textTertiary },
                  ]}
                >
                  {ticket.ticketNumber} · {ticket.category.replace(/_/g, ' ')}
                </Text>
                <Text
                  style={[
                    styles.ticketTitle,
                    { color: theme.colors.textPrimary },
                  ]}
                  numberOfLines={1}
                >
                  {ticket.subject}
                </Text>
                <Text
                  style={[
                    styles.ticketSub,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Updated {formatDate(ticket.updatedAt)}
                </Text>
              </View>
              <StatusChip
                label={ticket.status.replace(/_/g, ' ').toUpperCase()}
                variant={
                  ticket.status === 'resolved' || ticket.status === 'closed'
                    ? 'verified'
                    : ticket.status === 'waiting_vendor'
                      ? 'under_review'
                      : 'neutral'
                }
              />
            </Pressable>
          ))
        )}
      </Card>

      <BottomSheet
        visible={Boolean(selectedTicketId)}
        onClose={() => {
          setSelectedTicketId(null);
          setReplyBody('');
        }}
        title={detail?.subject || 'Ticket Conversation'}
        subtitle={
          detail
            ? `${detail.ticketNumber} · ${detail.status.toUpperCase()}`
            : undefined
        }
        snapPoints={['76%', '92%']}
        scrollable
        testID="vendor-support-ticket-sheet"
      >
        {detail ? (
          <View style={styles.sheetBody}>
            <Text
              style={[styles.descText, { color: theme.colors.textSecondary }]}
            >
              {detail.description}
            </Text>

            {(detail.messages || []).map((msg: SupportTicketMessage) => (
              <View
                key={msg.id}
                style={[
                  styles.msgCard,
                  {
                    backgroundColor:
                      msg.senderRole === 'admin'
                        ? `${theme.colors.primary}12`
                        : theme.colors.surfaceElevated,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.msgAuthor,
                    { color: theme.colors.textPrimary },
                  ]}
                >
                  {msg.senderName || msg.senderRole.toUpperCase()} ·{' '}
                  {formatDate(msg.createdAt)}
                </Text>
                <Text
                  style={[
                    styles.msgBody,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {msg.body}
                </Text>
              </View>
            ))}

            {detail.status !== 'closed' ? (
              <View style={{ gap: 10, marginTop: 8 }}>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: theme.colors.textPrimary,
                      borderColor: theme.colors.border,
                      backgroundColor: theme.colors.surface,
                    },
                  ]}
                  placeholder="Write a reply..."
                  placeholderTextColor={theme.colors.textTertiary}
                  value={replyBody}
                  onChangeText={setReplyBody}
                  multiline
                />
                <View style={styles.replyBtns}>
                  <Pressable
                    onPress={handleReply}
                    disabled={replyMutation.isPending}
                    style={[
                      styles.replyBtn,
                      { backgroundColor: theme.colors.businessAccent, flex: 1 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.submitBtnText,
                        { color: theme.colors.businessAccentOn },
                      ]}
                    >
                      {replyMutation.isPending ? 'Sending...' : 'Send Reply'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={async () => {
                      await closeMutation.mutateAsync(detail.id);
                      showToast.success('Ticket closed');
                    }}
                    disabled={closeMutation.isPending}
                    style={[
                      styles.replyBtn,
                      {
                        borderWidth: 1,
                        borderColor: theme.colors.border,
                      },
                    ]}
                  >
                    <AppIcon
                      name="check-circle"
                      size={15}
                      color={theme.colors.textSecondary}
                    />
                    <Text
                      style={{
                        color: theme.colors.textSecondary,
                        fontSize: 13,
                        fontWeight: '700',
                      }}
                    >
                      Close
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : null}
          </View>
        ) : (
          <View style={styles.center}>
            <ActivityIndicator
              size="small"
              color={theme.colors.businessAccent}
            />
          </View>
        )}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14 },
  center: { padding: 28, alignItems: 'center' },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 10,
  },
  textArea: { minHeight: 84, textAlignVertical: 'top' },
  submitBtn: {
    minHeight: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: { fontSize: 14, fontWeight: '700' },
  ticketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 10,
  },
  ticketNum: { fontSize: 11, fontWeight: '700' },
  ticketTitle: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  ticketSub: { fontSize: 12, marginTop: 2 },
  sheetBody: { gap: 10, paddingBottom: 20 },
  descText: { fontSize: 13.5, lineHeight: 19 },
  msgCard: { borderWidth: 1, borderRadius: 12, padding: 10, gap: 4 },
  msgAuthor: { fontSize: 11.5, fontWeight: '700' },
  msgBody: { fontSize: 13.5, lineHeight: 18 },
  replyBtns: { flexDirection: 'row', gap: 10 },
  replyBtn: {
    minHeight: 42,
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
