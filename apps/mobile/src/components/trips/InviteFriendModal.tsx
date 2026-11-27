import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  FlatList,
  Pressable,
  Platform,
  Alert,
  TextInput,
} from 'react-native';
import { Card } from '../ui/Card';
import { useTheme } from '../../providers/ThemeProvider';
import { useFriends } from '../../hooks/useFriends';
import { useSendInvitation } from '../../hooks/useInvitations';
import GlobalLoader from '../common/GlobalLoader';

export function InviteFriendModal({
  visible,
  onClose,
  tripId,
}: {
  visible: boolean;
  onClose: () => void;
  tripId: string;
}) {
  const theme = useTheme();
  const [search, setSearch] = useState('');
  const { data: friends = [], isLoading } = useFriends(search);
  const { mutate: sendInvite, isPending } = useSendInvitation();

  const handleInvite = (friendUserId: string, friendName: string) => {
    if (!friendUserId) {
      Alert.alert('Error', 'Invalid friend identifier');
      return;
    }
    sendInvite(
      { tripId, toUserId: friendUserId, message: 'Please join my trip!' },
      {
        onSuccess: () => {
          Alert.alert('Success', `Invitation sent to ${friendName}!`);
          onClose();
        },
        onError: (err: any) => {
          Alert.alert(
            'Error',
            err?.response?.data?.message ||
              err.message ||
              'Failed to send invite.',
          );
        },
      },
    );
  };

  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(search.trim());

  const handleInviteEmail = (emailToInvite: string) => {
    sendInvite(
      {
        tripId,
        email: emailToInvite.trim().toLowerCase(),
        message: 'Please join my trip!',
      },
      {
        onSuccess: () => {
          Alert.alert('Success', `Invitation sent to ${emailToInvite}!`);
          setSearch('');
          onClose();
        },
        onError: (err: any) => {
          Alert.alert(
            'Error',
            err?.response?.data?.message ||
              err.message ||
              'Failed to send invite.',
          );
        },
      },
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, { backgroundColor: theme.colors.overlay }]}>
        <Card variant="outlined" padding={20} style={styles.content}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
              Invite a Friend
            </Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 18 }}>
                ×
              </Text>
            </Pressable>
          </View>

          <TextInput
            style={[
              styles.searchInput,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderWidth: 1,
                borderColor: theme.colors.border,
                color: theme.colors.textPrimary,
              },
            ]}
            placeholder="Search friends or type email..."
            placeholderTextColor={theme.colors.textSecondary}
            value={search}
            onChangeText={setSearch}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          {isEmail && (
            <View
              style={[
                styles.emailInviteBanner,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.emailPrompt,
                    { color: theme.colors.textPrimary },
                  ]}
                >
                  Send Trip Invitation
                </Text>
                <Text
                  style={[
                    styles.emailSub,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {search.trim()}
                </Text>
              </View>
              <Pressable
                style={[
                  styles.inviteBtn,
                  { backgroundColor: theme.colors.accent },
                ]}
                onPress={() => handleInviteEmail(search)}
                disabled={isPending}
              >
                <Text
                  style={{
                    color: theme.colors.accentOn,
                    fontWeight: 'bold',
                    fontSize: 12,
                  }}
                >
                  {isPending ? 'Sending...' : 'Invite Email'}
                </Text>
              </Pressable>
            </View>
          )}

          {isLoading ? (
            <View style={styles.loader}>
              <GlobalLoader
                variant="inline"
                size="small"
                color={theme.colors.accent}
              />
            </View>
          ) : (
            <FlatList
              data={friends}
              keyExtractor={item =>
                item.userId || item.friendUserId || item._id
              }
              contentContainerStyle={styles.list}
              renderItem={({ item }) => {
                const friendId = item.userId || item.friendUserId || item._id;
                return (
                  <View
                    style={[
                      styles.friendItem,
                      { borderBottomColor: theme.colors.borderLight },
                    ]}
                  >
                    <View
                      style={[
                        styles.avatar,
                        {
                          backgroundColor: theme.colors.surfaceElevated,
                          borderWidth: 1,
                          borderColor: theme.colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: theme.colors.accent,
                          fontWeight: 'bold',
                        }}
                      >
                        {item.displayName?.charAt(0)?.toUpperCase()}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.friendName,
                        { color: theme.colors.textPrimary },
                      ]}
                    >
                      {item.displayName}
                    </Text>
                    <Pressable
                      style={[
                        styles.inviteBtn,
                        { backgroundColor: theme.colors.accent },
                      ]}
                      onPress={() => handleInvite(friendId, item.displayName)}
                      disabled={isPending}
                    >
                      <Text
                        style={{
                          color: theme.colors.accentOn,
                          fontWeight: 'bold',
                          fontSize: 12,
                        }}
                      >
                        Invite
                      </Text>
                    </Pressable>
                  </View>
                );
              }}
              ListEmptyComponent={
                <Text
                  style={[
                    styles.emptyText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {isEmail
                    ? 'Press "Invite Email" above to send.'
                    : search.trim()
                      ? `No friends matching "${search}". Enter full email to invite.`
                      : 'No friends found.'}
                </Text>
              }
            />
          )}
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  content: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeBtn: {
    padding: 4,
  },
  searchInput: {
    height: 40,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  list: {
    paddingBottom: 20,
  },
  friendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  friendName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  inviteBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  loader: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    padding: 24,
  },
  emailInviteBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  emailPrompt: {
    fontSize: 14,
    fontWeight: '600',
  },
  emailSub: {
    fontSize: 12,
    marginTop: 2,
  },
});
