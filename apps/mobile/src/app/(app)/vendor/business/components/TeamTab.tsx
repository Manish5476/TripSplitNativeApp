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
  useInviteBusinessMember,
  useRemoveBusinessMember,
  useUpdateBusinessMember,
  useVendorTeamMembers,
} from '../../../../../hooks/useLocal';
import {
  Card,
  EmptyState,
  RetryErrorState,
  StatusChip,
} from '../../../../../components/ui';
import AppIcon from '../../../../../components/common/AppIcon';
import { appAlert, showConfirmDialog } from '../../../../../utils/dialog';
import { normalizeApiError } from '../../../../../utils/error';
import { haptics } from '../../../../../utils/haptics';
import { showToast } from '../../../../../utils/toast';
import type {
  BusinessMemberRecord,
  VendorMemberRole,
} from '../../../../../types/local.types';

interface TeamTabProps {
  businessId: string;
}

const ASSIGNABLE_ROLES: Array<{
  key: Exclude<VendorMemberRole, 'owner'>;
  label: string;
  desc: string;
}> = [
  {
    key: 'manager',
    label: 'Manager',
    desc: 'Services, media, availability & bookings (no payouts/team admin)',
  },
  {
    key: 'staff',
    label: 'Staff',
    desc: 'Handle bookings, check-in & customer messages (read-only catalog)',
  },
];

export function TeamTab({ businessId }: TeamTabProps) {
  const theme = useTheme();
  const {
    data: roster,
    isLoading,
    error,
    refetch,
  } = useVendorTeamMembers(businessId);
  const inviteMutation = useInviteBusinessMember(businessId);
  const updateMutation = useUpdateBusinessMember(businessId);
  const removeMutation = useRemoveBusinessMember(businessId);

  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'manager' | 'staff'>('manager');

  const canManageTeam =
    roster?.actorRole === 'owner' ||
    (Array.isArray(roster?.actorPermissions) &&
      roster.actorPermissions.includes('team:manage'));

  const handleInvite = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      appAlert('Valid Email Required', 'Enter a valid team member email.');
      return;
    }
    try {
      haptics.selection();
      await inviteMutation.mutateAsync({ email: trimmed, role });
      setEmail('');
      showToast.success('Team invitation sent');
    } catch (err) {
      appAlert('Invite Failed', normalizeApiError(err).message);
    }
  };

  const handleRoleSwap = async (m: BusinessMemberRecord) => {
    const nextRole: 'manager' | 'staff' =
      m.role === 'manager' ? 'staff' : 'manager';
    try {
      haptics.selection();
      await updateMutation.mutateAsync({
        memberId: m.id,
        data: { role: nextRole },
      });
      showToast.success(`Updated role to ${nextRole}`);
    } catch (err) {
      appAlert('Update Failed', normalizeApiError(err).message);
    }
  };

  const handleToggleSuspend = async (m: BusinessMemberRecord) => {
    const nextStatus = m.status === 'suspended' ? 'active' : 'suspended';
    try {
      haptics.selection();
      await updateMutation.mutateAsync({
        memberId: m.id,
        data: { status: nextStatus },
      });
      showToast.success(
        nextStatus === 'suspended' ? 'Access suspended' : 'Access restored',
      );
    } catch (err) {
      appAlert('Update Failed', normalizeApiError(err).message);
    }
  };

  const handleRemove = (m: BusinessMemberRecord) => {
    showConfirmDialog({
      title: 'Remove Team Member',
      message: `Remove ${m.inviteEmail} from this business? They will immediately lose portal access.`,
      confirmLabel: 'Remove',
      destructive: true,
      onConfirm: async () => {
        try {
          await removeMutation.mutateAsync(m.id);
          showToast.success('Member removed');
        } catch (err) {
          appAlert('Remove Failed', normalizeApiError(err).message);
        }
      },
    });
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
        title="Could not load team roster"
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
          Business Owner
        </Text>
        <View style={styles.memberRow}>
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.memberName, { color: theme.colors.textPrimary }]}
            >
              {roster?.owner?.name || 'Business Owner'}
            </Text>
            <Text
              style={[styles.memberSub, { color: theme.colors.textSecondary }]}
            >
              {roster?.owner?.email || 'Owner account'}
            </Text>
          </View>
          <StatusChip label="OWNER" variant="verified" />
        </View>
      </Card>

      {canManageTeam ? (
        <Card variant="outlined" padding={16}>
          <Text
            style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}
          >
            Invite Staff or Manager
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: theme.colors.textPrimary,
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.surface,
              },
            ]}
            value={email}
            onChangeText={setEmail}
            placeholder="teammate@example.com"
            placeholderTextColor={theme.colors.textTertiary}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <View style={styles.roleWrap}>
            {ASSIGNABLE_ROLES.map(r => {
              const active = role === r.key;
              return (
                <Pressable
                  key={r.key}
                  onPress={() => {
                    haptics.selection();
                    setRole(r.key);
                  }}
                  style={[
                    styles.roleCard,
                    {
                      borderColor: active
                        ? theme.colors.businessAccent
                        : theme.colors.border,
                      backgroundColor: active
                        ? `${theme.colors.businessAccent}14`
                        : theme.colors.surface,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.roleTitle,
                      {
                        color: active
                          ? theme.colors.businessAccent
                          : theme.colors.textPrimary,
                      },
                    ]}
                  >
                    {r.label}
                  </Text>
                  <Text
                    style={[
                      styles.roleDesc,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    {r.desc}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={handleInvite}
            disabled={inviteMutation.isPending}
            style={[
              styles.inviteBtn,
              { backgroundColor: theme.colors.businessAccent },
              inviteMutation.isPending && { opacity: 0.6 },
            ]}
          >
            {inviteMutation.isPending ? (
              <ActivityIndicator
                size="small"
                color={theme.colors.businessAccentOn}
              />
            ) : (
              <>
                <AppIcon
                  name="user-plus"
                  size={15}
                  color={theme.colors.businessAccentOn}
                />
                <Text
                  style={[
                    styles.inviteBtnText,
                    { color: theme.colors.businessAccentOn },
                  ]}
                >
                  Send Team Invitation
                </Text>
              </>
            )}
          </Pressable>
        </Card>
      ) : null}

      <Card variant="outlined" padding={16}>
        <Text
          style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}
        >
          Assigned Team Members ({roster?.members?.length || 0})
        </Text>
        {!roster?.members || roster.members.length === 0 ? (
          <EmptyState
            icon="users"
            title="No team members yet"
            description="Invite a manager or front-desk staff member above."
          />
        ) : (
          roster.members.map((m: BusinessMemberRecord) => (
            <View
              key={m.id}
              style={[
                styles.memberCard,
                { borderTopColor: theme.colors.borderLight },
              ]}
            >
              <View style={styles.memberRow}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.memberName,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    {m.inviteEmail}
                  </Text>
                  <Text
                    style={[
                      styles.memberSub,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    Role: {m.role.toUpperCase()} · Status:{' '}
                    {m.status.toUpperCase()}
                  </Text>
                </View>
                <StatusChip
                  label={m.status.toUpperCase()}
                  variant={
                    m.status === 'active'
                      ? 'verified'
                      : m.status === 'suspended'
                        ? 'suspended'
                        : 'under_review'
                  }
                />
              </View>

              {canManageTeam ? (
                <View style={styles.actionsRow}>
                  <Pressable
                    onPress={() => handleRoleSwap(m)}
                    style={[
                      styles.actionBtn,
                      { borderColor: theme.colors.border },
                    ]}
                  >
                    <Text
                      style={[
                        styles.actionText,
                        { color: theme.colors.textPrimary },
                      ]}
                    >
                      Make {m.role === 'manager' ? 'Staff' : 'Manager'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleToggleSuspend(m)}
                    style={[
                      styles.actionBtn,
                      { borderColor: theme.colors.border },
                    ]}
                  >
                    <Text
                      style={[
                        styles.actionText,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      {m.status === 'suspended' ? 'Restore' : 'Suspend'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleRemove(m)}
                    style={[
                      styles.actionBtn,
                      { borderColor: `${theme.colors.negative}40` },
                    ]}
                  >
                    <Text
                      style={[
                        styles.actionText,
                        { color: theme.colors.negative },
                      ]}
                    >
                      Remove
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ))
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14 },
  center: { padding: 32, alignItems: 'center' },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  memberName: { fontSize: 14, fontWeight: '700' },
  memberSub: { fontSize: 12, marginTop: 2 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    marginBottom: 12,
  },
  roleWrap: { gap: 8, marginBottom: 12 },
  roleCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  roleTitle: { fontSize: 13, fontWeight: '700' },
  roleDesc: { fontSize: 12, lineHeight: 16 },
  inviteBtn: {
    minHeight: 44,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  inviteBtnText: { fontSize: 14, fontWeight: '700' },
  memberCard: {
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 12,
    gap: 10,
  },
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  actionText: { fontSize: 12, fontWeight: '600' },
});
