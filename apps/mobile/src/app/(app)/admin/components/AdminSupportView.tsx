import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import {
  useAdminSupportTicketDetail,
  useAdminSupportTickets,
  useReplyAdminSupportTicket,
  useUpdateAdminSupportTicketStatus,
} from '../../../../hooks/useLocal';
import {
  BottomSheet,
  Button,
  Card,
  EmptyState,
  RetryErrorState,
  StatusChip,
} from '../../../../components/ui';
import { appAlert } from '../../../../utils/dialog';
import { normalizeApiError } from '../../../../utils/error';
import { formatDate } from '../../../../utils/formatters';
import { haptics } from '../../../../utils/haptics';
import { showToast } from '../../../../utils/toast';
import type {
  SupportTicket,
  SupportTicketMessage,
} from '../../../../types/local.types';

export function AdminSupportView() {
  const theme = useTheme();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState('');
  const [isInternal, setIsInternal] = useState(false);

  const ticketsQuery = useAdminSupportTickets({ page: 1, limit: 30 });
  const detailQuery = useAdminSupportTicketDetail(selectedId || undefined);
  const replyMutation = useReplyAdminSupportTicket(selectedId || '');
  const statusMutation = useUpdateAdminSupportTicketStatus(selectedId || '');

  const tickets: SupportTicket[] = ticketsQuery.data?.items || [];
  const detail = detailQuery.data;

  const handleReply = async () => {
    if (!selectedId || !replyBody.trim()) return;
    try {
      haptics.selection();
      await replyMutation.mutateAsync({ body: replyBody.trim(), isInternal });
      setReplyBody('');
      showToast.success(isInternal ? 'Internal note saved' : 'Reply sent');
    } catch (err) {
      appAlert('Reply Failed', normalizeApiError(err).message);
    }
  };

  const handleStatusChange = async (status: string) => {
    if (!selectedId) return;
    try {
      haptics.selection();
      await statusMutation.mutateAsync({ status });
      showToast.success(`Ticket marked ${status}`);
    } catch (err) {
      appAlert('Update Failed', normalizeApiError(err).message);
    }
  };

  if (ticketsQuery.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
      </View>
    );
  }

  if (ticketsQuery.error) {
    return (
      <RetryErrorState
        title="Could not load support tickets"
        message={normalizeApiError(ticketsQuery.error).message}
        onRetry={() => ticketsQuery.refetch()}
      />
    );
  }

  if (tickets.length === 0) {
    return (
      <EmptyState
        icon="life-buoy"
        title="Support inbox clear"
        description="No open vendor or traveler disputes right now."
      />
    );
  }

  return (
    <View style={styles.list}>
      {tickets.map(ticket => (
        <Pressable key={ticket.id} onPress={() => setSelectedId(ticket.id)}>
          <Card variant="outlined" padding={14}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.num, { color: theme.colors.textTertiary }]}
                >
                  {ticket.ticketNumber} · {ticket.priority.toUpperCase()} ·{' '}
                  {ticket.category.replace(/_/g, ' ')}
                </Text>
                <Text
                  style={[styles.title, { color: theme.colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {ticket.subject}
                </Text>
                <Text
                  style={[styles.sub, { color: theme.colors.textSecondary }]}
                >
                  {ticket.business?.businessName || ticket.reporterType} ·{' '}
                  {formatDate(ticket.updatedAt)}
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
            </View>
          </Card>
        </Pressable>
      ))}

      <BottomSheet
        visible={Boolean(selectedId)}
        onClose={() => {
          setSelectedId(null);
          setReplyBody('');
          setIsInternal(false);
        }}
        title={detail?.subject || 'Support Ticket'}
        subtitle={
          detail
            ? `${detail.ticketNumber} · ${detail.status.toUpperCase()}`
            : undefined
        }
        snapPoints={['76%', '94%']}
        scrollable
        testID="admin-support-ticket-sheet"
      >
        {detail ? (
          <View style={styles.sheetBody}>
            <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>
              {detail.description}
            </Text>

            <View style={styles.statusRow}>
              {(
                ['in_progress', 'waiting_vendor', 'resolved', 'closed'] as const
              ).map(st => (
                <Pressable
                  key={st}
                  onPress={() => handleStatusChange(st)}
                  style={[
                    styles.statusChip,
                    {
                      borderColor:
                        detail.status === st
                          ? theme.colors.primary
                          : theme.colors.border,
                      backgroundColor:
                        detail.status === st
                          ? `${theme.colors.primary}15`
                          : theme.colors.surface,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color:
                        detail.status === st
                          ? theme.colors.primary
                          : theme.colors.textSecondary,
                    }}
                  >
                    {st.replace(/_/g, ' ').toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>

            {(detail.messages || []).map((msg: SupportTicketMessage) => (
              <View
                key={msg.id}
                style={[
                  styles.msgCard,
                  {
                    borderColor: msg.isInternal
                      ? theme.colors.warning
                      : theme.colors.border,
                    backgroundColor: theme.colors.surfaceElevated,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.msgAuthor,
                    { color: theme.colors.textPrimary },
                  ]}
                >
                  {msg.senderName || msg.senderRole.toUpperCase()}
                  {msg.isInternal ? ' (INTERNAL)' : ''} ·{' '}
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

            <TextInput
              style={[
                styles.input,
                {
                  color: theme.colors.textPrimary,
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.surface,
                },
              ]}
              placeholder="Write response or internal ops note..."
              placeholderTextColor={theme.colors.textTertiary}
              value={replyBody}
              onChangeText={setReplyBody}
              multiline
            />

            <View style={styles.replyActions}>
              <Pressable
                onPress={() => setIsInternal(v => !v)}
                style={[
                  styles.statusChip,
                  {
                    borderColor: isInternal
                      ? theme.colors.warning
                      : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: isInternal
                      ? theme.colors.warning
                      : theme.colors.textSecondary,
                    fontSize: 12,
                    fontWeight: '700',
                  }}
                >
                  {isInternal ? 'Internal Note' : 'Public Reply'}
                </Text>
              </Pressable>
              <Button
                title="Send"
                variant="primary"
                size="sm"
                loading={replyMutation.isPending}
                onPress={handleReply}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        ) : (
          <View style={styles.center}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
          </View>
        )}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { padding: 28, alignItems: 'center' },
  list: { gap: 10 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  num: { fontSize: 11, fontWeight: '700' },
  title: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  sub: { fontSize: 12, marginTop: 2 },
  sheetBody: { gap: 10, paddingBottom: 24 },
  desc: { fontSize: 13.5, lineHeight: 19 },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  statusChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    justifyContent: 'center',
  },
  msgCard: { borderWidth: 1, borderRadius: 12, padding: 10, gap: 4 },
  msgAuthor: { fontSize: 11.5, fontWeight: '700' },
  msgBody: { fontSize: 13.5, lineHeight: 18 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 74,
    textAlignVertical: 'top',
    fontSize: 14,
  },
  replyActions: { flexDirection: 'row', gap: 10, alignItems: 'center' },
});
