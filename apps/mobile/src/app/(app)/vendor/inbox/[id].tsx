import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../../providers/ThemeProvider';
import {
  useConversationMessages,
  useSendConversationMessage,
} from '../../../../hooks/useLocal';
import {
  EmptyState,
  RetryErrorState,
  Skeleton,
} from '../../../../components/ui';
import AppIcon from '../../../../components/common/AppIcon';
import { BusinessMessage } from '../../../../types/local.types';
import { normalizeApiError } from '../../../../utils/error';
import { haptics } from '../../../../utils/haptics';

export default function BusinessConversationThreadScreen() {
  const { id, title, subtitle, asTraveler } = useLocalSearchParams<{
    id: string;
    title?: string;
    subtitle?: string;
    asTraveler?: string;
  }>();
  const isTraveler = asTraveler === '1' || asTraveler === 'true';

  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<BusinessMessage>>(null);

  const [draft, setDraft] = useState('');
  const [sendError, setSendError] = useState<string | null>(null);

  const { data, isLoading, isRefetching, error, refetch } =
    useConversationMessages(id, isTraveler);

  const sendMutation = useSendConversationMessage(isTraveler);

  const conversation = data?.conversation;
  const messages: BusinessMessage[] = useMemo(
    () => (Array.isArray(data?.messages) ? data.messages : []),
    [data?.messages],
  );

  const headerTitle = isTraveler
    ? conversation?.business?.businessName || title || 'Business Chat'
    : conversation?.travelerName || title || 'Traveler Inquiry';
  const headerSubtitle = isTraveler
    ? conversation?.business?.city || subtitle || 'Direct message'
    : conversation?.business?.businessName || subtitle || 'Business Inbox';

  const handleSend = async () => {
    const trimmed = draft.trim();
    if (!id || !trimmed || sendMutation.isPending) return;
    setSendError(null);
    haptics.light();
    try {
      await sendMutation.mutateAsync({
        conversationId: id,
        body: trimmed,
      });
      setDraft('');
      setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 60);
    } catch (err: any) {
      setSendError(normalizeApiError(err).message || 'Could not send message.');
    }
  };

  const renderMessage = ({ item }: { item: BusinessMessage }) => {
    const isMine = isTraveler
      ? item.senderType === 'customer'
      : item.senderType === 'vendor';
    const timeLabel = item.createdAt
      ? new Date(item.createdAt).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        })
      : '';

    return (
      <View
        style={[
          styles.bubbleRow,
          isMine ? styles.bubbleRowMine : styles.bubbleRowTheirs,
        ]}
      >
        <View
          style={[
            styles.bubble,
            isMine
              ? {
                  backgroundColor: theme.colors.businessAccent,
                  borderColor: theme.colors.businessAccent,
                }
              : {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
          ]}
        >
          <Text
            style={[
              styles.bubbleText,
              {
                color: isMine
                  ? theme.colors.businessAccentOn
                  : theme.colors.textPrimary,
              },
            ]}
          >
            {item.body}
          </Text>
          <View style={styles.metaRow}>
            <Text
              style={[
                styles.timeText,
                {
                  color: isMine
                    ? theme.colors.businessAccentOn
                    : theme.colors.textTertiary,
                  opacity: isMine ? 0.85 : 1,
                },
              ]}
            >
              {timeLabel}
            </Text>
            {isMine && item.readAt ? (
              <AppIcon
                name="check-check"
                size={12}
                color={theme.colors.businessAccentOn}
              />
            ) : null}
          </View>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
    >
      {/* Pure Minimal Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: Math.max(insets.top, 12) + 6,
            backgroundColor: theme.colors.background,
            borderBottomColor: theme.colors.border,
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
            styles.iconBtn,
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
            numberOfLines={1}
          >
            {headerTitle}
          </Text>
          <Text
            style={[styles.headerSub, { color: theme.colors.textSecondary }]}
            numberOfLines={1}
          >
            {headerSubtitle}
          </Text>
        </View>

        <Pressable
          onPress={() => refetch()}
          hitSlop={10}
          style={[
            styles.iconBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <AppIcon
            name="refresh-cw"
            size={16}
            color={theme.colors.textSecondary}
          />
        </Pressable>
      </View>

      {/* Message Stream */}
      {isLoading && messages.length === 0 ? (
        <View style={styles.loadingWrap}>
          <Skeleton height={54} width="72%" borderRadius={16} />
          <Skeleton
            height={54}
            width="65%"
            borderRadius={16}
            style={{ alignSelf: 'flex-end' }}
          />
          <Skeleton height={68} width="80%" borderRadius={16} />
        </View>
      ) : error && messages.length === 0 ? (
        <View style={styles.errorWrap}>
          <RetryErrorState
            title="Could not load messages"
            message={normalizeApiError(error).message}
            onRetry={() => refetch()}
            isRetrying={isRefetching}
          />
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => {
            if (messages.length > 0) {
              listRef.current?.scrollToEnd({ animated: false });
            }
          }}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <EmptyState
                icon="message-circle"
                title="Start the conversation"
                description={
                  isTraveler
                    ? 'Ask about rooms, availability, pricing, or check-in times.'
                    : 'Reply to welcome the traveler and clarify booking questions.'
                }
              />
            </View>
          }
        />
      )}

      {/* Composer */}
      <View
        style={[
          styles.composerWrap,
          {
            paddingBottom: Math.max(insets.bottom, 12),
            backgroundColor: theme.colors.background,
            borderTopColor: theme.colors.border,
          },
        ]}
      >
        {sendError ? (
          <View style={styles.errorBanner}>
            <Text
              style={[styles.errorText, { color: theme.colors.negative }]}
              numberOfLines={2}
            >
              {sendError}
            </Text>
          </View>
        ) : null}

        <View style={styles.composerRow}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Write a message..."
            placeholderTextColor={theme.colors.textTertiary}
            multiline
            maxLength={2000}
            style={[
              styles.input,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.border,
                color: theme.colors.textPrimary,
              },
            ]}
          />
          <Pressable
            onPress={handleSend}
            disabled={!draft.trim() || sendMutation.isPending}
            style={({ pressed }) => [
              styles.sendBtn,
              {
                backgroundColor: draft.trim()
                  ? theme.colors.businessAccent
                  : theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
              pressed && { opacity: 0.8 },
            ]}
            accessibilityLabel="Send message"
            accessibilityRole="button"
          >
            {sendMutation.isPending ? (
              <ActivityIndicator
                size="small"
                color={theme.colors.businessAccentOn}
              />
            ) : (
              <AppIcon
                name="send"
                size={18}
                color={
                  draft.trim()
                    ? theme.colors.businessAccentOn
                    : theme.colors.textTertiary
                }
              />
            )}
          </Pressable>
        </View>
      </View>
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
  iconBtn: {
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
    fontSize: 16,
    fontWeight: '700',
  },
  headerSub: {
    fontSize: 12,
    marginTop: 1,
  },
  loadingWrap: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  errorWrap: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  listContent: {
    padding: 16,
    gap: 10,
    flexGrow: 1,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 32,
  },
  bubbleRow: {
    flexDirection: 'row',
    width: '100%',
  },
  bubbleRowMine: {
    justifyContent: 'flex-end',
  },
  bubbleRowTheirs: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '82%',
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 4,
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 21,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  timeText: {
    fontSize: 11,
  },
  composerWrap: {
    paddingHorizontal: 14,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  errorBanner: {
    marginBottom: 8,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
  },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 116,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
