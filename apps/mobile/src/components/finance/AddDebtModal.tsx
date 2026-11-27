import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Pressable,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useQuery } from '@tanstack/react-query';

import { useTheme } from '../../providers/ThemeProvider';
import { haptics } from '../../utils/haptics';
import { useCreateDebt } from '../../hooks/useFinance';

import { Typography } from '../ui/Typography';
import { Button } from '../ui/Button';
import { InteractiveWrapper } from '../ui/InteractiveWrapper';
import { Avatar } from '../ui/Avatar';
import AppIcon from '../common/AppIcon';

import type { Theme } from '../../theme';

// ─── Constants ───────────────────────────────────────────────
const WEB = Platform.OS === 'web';
const SLIDE_UP_DISTANCE = 300;
const QUICK_REASONS = ['Dinner', 'Rent', 'Groceries', 'Trip', 'Loan'];

type FieldKey = 'reason' | 'name' | 'search' | null;

interface AddDebtModalProps {
  visible: boolean;
  onClose: () => void;
}

// ─── Main Component ──────────────────────────────────────────
export function AddDebtModal({ visible, onClose }: AddDebtModalProps) {
  const theme = useTheme();
  const styles = modalStyles(theme);

  // Form State
  const [type, setType] = useState<'lent' | 'borrowed'>('lent');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [name, setName] = useState('');
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [focused, setFocused] = useState<FieldKey>(null);

  // Animation
  const translateY = useSharedValue(SLIDE_UP_DISTANCE);
  const backdropOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, theme.animation.easing.spring);
      backdropOpacity.value = withTiming(1, { duration: 250 });
    } else {
      translateY.value = withTiming(SLIDE_UP_DISTANCE, { duration: 200 });
      backdropOpacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible]);

  const modalAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  // Data
  const { data: friendsData, isLoading: friendsLoading } = useQuery({
    queryKey: ['friends'],
    queryFn: async () => {
      const { friendsApi } = await import('../../services/api/friends.api');
      return friendsApi.getFriends();
    },
    enabled: visible,
  });

  const friends =
    (Array.isArray(friendsData?.data)
      ? friendsData.data
      : friendsData?.data?.friends) || [];

  const filteredFriends = friends.filter((friend: any) => {
    const friendName = friend.name || friend.username || '';
    return friendName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const { mutate: createDebt, isPending } = useCreateDebt();

  const isLent = type === 'lent';
  const accent = isLent ? theme.colors.success : theme.colors.danger;

  const handleSave = () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }
    if (!selectedFriendId && !name.trim()) {
      Alert.alert('Error', 'Please select a friend or enter a name');
      return;
    }
    if (!reason.trim()) {
      Alert.alert('Error', 'Please enter a reason or title for this debt');
      return;
    }

    haptics.medium();

    createDebt(
      {
        amount: Number(amount),
        type,
        reason,
        ...(selectedFriendId ? { friendUserId: selectedFriendId } : { name }),
      },
      {
        onSuccess: () => {
          Alert.alert('Success', 'Debt added successfully!');
          resetForm();
          onClose();
        },
        onError: (err: any) => {
          Alert.alert('Error', err.message || 'Failed to add debt');
        },
      },
    );
  };

  const resetForm = () => {
    setType('lent');
    setAmount('');
    setReason('');
    setName('');
    setSelectedFriendId(null);
    setSearchQuery('');
    setFocused(null);
  };

  const handleClose = () => {
    haptics.light();
    resetForm();
    onClose();
  };

  if (!visible) return null;

  const isValid =
    amount.trim().length > 0 &&
    !isNaN(Number(amount)) &&
    Number(amount) > 0 &&
    reason.trim().length > 0 &&
    (!!selectedFriendId || name.trim().length > 0);

  const fieldStyle = (key: Exclude<FieldKey, null>) => [
    styles.inputWrapper,
    focused === key && {
      borderColor: theme.colors.accent,
      backgroundColor: theme.colors.surface,
    },
  ];

  const hasFriends = friends.length > 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        {/* Backdrop */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: theme.colors.overlay },
            backdropAnimatedStyle,
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
        </Animated.View>

        {/* Modal Content */}
        <Animated.View style={[styles.container, modalAnimatedStyle]}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flexShrink: 1 }}
          >
            {/* Handle */}
            <View style={styles.handleContainer}>
              <View
                style={[
                  styles.handle,
                  { backgroundColor: theme.colors.borderStrong },
                ]}
              />
            </View>

            {/* Header */}
            <View style={styles.header}>
              <View style={{ flex: 1 }}>
                <Typography
                  variant="h3"
                  weight="bold"
                  color="textPrimary"
                  style={styles.noSelect}
                >
                  Add debt
                </Typography>
                <Typography
                  variant="bodySm"
                  color="textSecondary"
                  style={[styles.noSelect, { marginTop: 2 }]}
                >
                  Track money you lent or borrowed
                </Typography>
              </View>
              <InteractiveWrapper onPress={handleClose} hoverElevation={false}>
                <View style={styles.closeBtn}>
                  <AppIcon
                    name="x"
                    size={18}
                    color={theme.colors.textSecondary}
                  />
                </View>
              </InteractiveWrapper>
            </View>

            {/* Form */}
            <ScrollView
              style={{ flexShrink: 1 }}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.formContent}
              keyboardShouldPersistTaps="handled"
            >
              {/* Type toggle */}
              <View style={styles.segment}>
                {(['lent', 'borrowed'] as const).map(t => {
                  const active = type === t;
                  const color =
                    t === 'lent'
                      ? theme.colors.positive
                      : theme.colors.negative;
                  const activeFg =
                    t === 'lent' ? theme.colors.accentOn : '#FFFFFF';
                  return (
                    <Pressable
                      key={t}
                      onPress={() => {
                        haptics.light();
                        setType(t);
                      }}
                      style={[
                        styles.segmentBtn,
                        active && {
                          backgroundColor: color,
                          ...theme.shadows.sm,
                        },
                      ]}
                    >
                      <AppIcon
                        name={
                          t === 'lent' ? 'arrow-up-right' : 'arrow-down-left'
                        }
                        size={16}
                        color={active ? activeFg : theme.colors.textSecondary}
                      />
                      <Typography
                        variant="bodySm"
                        weight="bold"
                        style={[
                          styles.noSelect,
                          {
                            color: active
                              ? activeFg
                              : theme.colors.textSecondary,
                          },
                        ]}
                      >
                        {t === 'lent' ? 'I lent' : 'I borrowed'}
                      </Typography>
                    </Pressable>
                  );
                })}
              </View>

              {/* Amount */}
              <View
                style={[
                  styles.amountCard,
                  {
                    backgroundColor: `${accent}12`,
                    borderColor: `${accent}30`,
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight="semibold"
                  style={{ color: accent }}
                >
                  {isLent ? 'They owe you' : 'You owe them'}
                </Typography>
                <View style={styles.amountRow}>
                  <Typography
                    variant="h1"
                    weight="bold"
                    style={{ color: accent, opacity: 0.7 }}
                  >
                    ₹
                  </Typography>
                  <TextInput
                    style={[
                      styles.amountInput,
                      { color: amount ? theme.colors.textPrimary : undefined },
                    ]}
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="decimal-pad"
                    placeholder="0"
                    placeholderTextColor={theme.colors.textTertiary}
                    autoFocus
                  />
                </View>
              </View>

              {/* Reason */}
              <View style={styles.section}>
                <Typography
                  variant="bodySm"
                  weight="semibold"
                  color="textPrimary"
                >
                  What is this for?
                </Typography>
                <View style={fieldStyle('reason')}>
                  <AppIcon
                    name="file-text"
                    size={18}
                    color={theme.colors.textTertiary}
                  />
                  <TextInput
                    style={styles.input}
                    value={reason}
                    onChangeText={setReason}
                    onFocus={() => setFocused('reason')}
                    onBlur={() => setFocused(null)}
                    placeholder="e.g. Dinner, rent, loan"
                    placeholderTextColor={theme.colors.textTertiary}
                  />
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: theme.spacing[2] }}
                  keyboardShouldPersistTaps="handled"
                >
                  {QUICK_REASONS.map(r => {
                    const active =
                      reason.trim().toLowerCase() === r.toLowerCase();
                    return (
                      <Pressable
                        key={r}
                        onPress={() => {
                          haptics.light();
                          setReason(r);
                        }}
                        style={[
                          styles.quickChip,
                          active && {
                            backgroundColor: theme.colors.surfaceElevated,
                            borderColor: theme.colors.accent,
                          },
                        ]}
                      >
                        <Typography
                          variant="caption"
                          weight="semibold"
                          color={active ? 'accent' : 'textSecondary'}
                          style={styles.noSelect}
                        >
                          {r}
                        </Typography>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Who */}
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Typography
                    variant="bodySm"
                    weight="semibold"
                    color="textPrimary"
                  >
                    {isLent ? 'Who owes you?' : 'Who do you owe?'}
                  </Typography>
                  {hasFriends && (
                    <View
                      style={[
                        styles.searchWrapper,
                        focused === 'search' && {
                          borderColor: theme.colors.accent,
                        },
                      ]}
                    >
                      <AppIcon
                        name="search"
                        size={14}
                        color={theme.colors.textTertiary}
                      />
                      <TextInput
                        style={styles.searchInput}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onFocus={() => setFocused('search')}
                        onBlur={() => setFocused(null)}
                        placeholder="Search friends"
                        placeholderTextColor={theme.colors.textTertiary}
                      />
                    </View>
                  )}
                </View>

                {friendsLoading ? (
                  <Typography variant="bodySm" color="textTertiary">
                    Loading friends…
                  </Typography>
                ) : hasFriends ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: theme.spacing[3] }}
                    keyboardShouldPersistTaps="handled"
                  >
                    {filteredFriends.map((friend: any) => {
                      const isSelected = selectedFriendId === friend._id;
                      const friendName =
                        friend.name || friend.username || 'Friend';
                      const avatarUrl = friend.avatar || friend.photoURL;

                      return (
                        <InteractiveWrapper
                          key={friend._id}
                          onPress={() => {
                            haptics.light();
                            setSelectedFriendId(isSelected ? null : friend._id);
                            if (!isSelected) setName('');
                          }}
                        >
                          <View
                            style={[
                              styles.friendChip,
                              isSelected && {
                                borderColor: theme.colors.accent,
                                backgroundColor: theme.colors.surfaceElevated,
                              },
                            ]}
                          >
                            <Avatar
                              url={avatarUrl}
                              fallback={friendName.charAt(0).toUpperCase()}
                              size="lg"
                              ringColor={
                                isSelected ? theme.colors.accent : undefined
                              }
                            />
                            <Typography
                              variant="caption"
                              weight="semibold"
                              color={isSelected ? 'accent' : 'textPrimary'}
                              numberOfLines={1}
                              align="center"
                              style={{
                                marginTop: theme.spacing[2],
                                maxWidth: 72,
                              }}
                            >
                              {friendName}
                            </Typography>
                          </View>
                        </InteractiveWrapper>
                      );
                    })}
                    {filteredFriends.length === 0 && (
                      <Typography
                        variant="caption"
                        color="textTertiary"
                        style={{ paddingVertical: theme.spacing[3] }}
                      >
                        No friends match "{searchQuery}"
                      </Typography>
                    )}
                  </ScrollView>
                ) : null}

                {/* Manual name: always visible when no friend is picked */}
                {!selectedFriendId && (
                  <View style={fieldStyle('name')}>
                    <AppIcon
                      name="user"
                      size={18}
                      color={theme.colors.textTertiary}
                    />
                    <TextInput
                      style={styles.input}
                      value={name}
                      onChangeText={setName}
                      onFocus={() => setFocused('name')}
                      onBlur={() => setFocused(null)}
                      placeholder={
                        hasFriends ? 'Or type a name' : 'Type a name'
                      }
                      placeholderTextColor={theme.colors.textTertiary}
                    />
                  </View>
                )}
                {!friendsLoading && !hasFriends && (
                  <Typography variant="caption" color="textTertiary">
                    Add friends to pick them here next time.
                  </Typography>
                )}
              </View>
            </ScrollView>

            {/* Footer */}
            <View
              style={[styles.footer, { borderTopColor: theme.colors.border }]}
            >
              <Button
                title="Save debt"
                variant="primary"
                size="lg"
                fullWidth
                onPress={handleSave}
                disabled={!isValid || isPending}
                loading={isPending}
                leftIcon={
                  <AppIcon
                    name="check"
                    size={18}
                    color={theme.colors.accentOn}
                  />
                }
              />
            </View>
          </KeyboardAvoidingView>
        </Animated.View>
      </View>
    </Modal>
  );
}

// ============================================================
// STYLES
// ============================================================

function modalStyles(theme: Theme) {
  const PAD = theme.spacing[6];

  return StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: WEB ? 'center' : 'flex-end',
    },
    container: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: theme.borderRadius['3xl'],
      borderTopRightRadius: theme.borderRadius['3xl'],
      maxHeight: '90%',
      ...(WEB
        ? {
            width: 520,
            maxWidth: '94%',
            alignSelf: 'center',
            borderRadius: theme.borderRadius['3xl'],
            overflow: 'hidden',
          }
        : {}),
    },
    noSelect: (WEB ? { userSelect: 'none' } : {}) as any,
    handleContainer: {
      alignItems: 'center',
      paddingTop: theme.spacing[3],
      paddingBottom: theme.spacing[2],
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: 2,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingHorizontal: PAD,
      paddingBottom: theme.spacing[4],
    },
    closeBtn: {
      width: 32,
      height: 32,
      borderRadius: theme.borderRadius.full,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.isDark
        ? 'rgba(255,255,255,0.08)'
        : 'rgba(0,0,0,0.05)',
    },
    formContent: {
      paddingHorizontal: PAD,
      paddingBottom: theme.spacing[5],
      gap: theme.spacing[5],
    },
    segment: {
      flexDirection: 'row',
      padding: 4,
      gap: 4,
      borderRadius: theme.borderRadius.xl,
      backgroundColor: theme.isDark
        ? 'rgba(255,255,255,0.06)'
        : 'rgba(0,0,0,0.04)',
    },
    segmentBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      paddingVertical: theme.spacing[3],
      borderRadius: theme.borderRadius.lg,
      ...(WEB ? ({ cursor: 'pointer' } as any) : {}),
    },
    amountCard: {
      alignItems: 'center',
      gap: theme.spacing[1],
      paddingVertical: theme.spacing[5],
      paddingHorizontal: theme.spacing[4],
      borderRadius: theme.borderRadius['2xl'],
      borderWidth: 1,
    },
    amountRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[1],
    },
    amountInput: {
      fontSize: theme.typography.fontSize['5xl'],
      fontWeight: theme.typography.fontWeight.bold,
      minWidth: 120,
      padding: 0,
      color: theme.colors.textPrimary,
      fontFamily: theme.typography.fontFamily.sans,
      textAlign: 'center',
      ...(WEB ? ({ outlineStyle: 'none' } as any) : {}),
    },
    section: {
      gap: theme.spacing[3],
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing[3],
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.borderRadius.lg,
      paddingHorizontal: theme.spacing[4],
      minHeight: 52,
      gap: theme.spacing[3],
    },
    input: {
      flex: 1,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      fontFamily: theme.typography.fontFamily.sans,
      paddingVertical: theme.spacing[3],
      ...(WEB ? ({ outlineStyle: 'none' } as any) : {}),
    },
    quickChip: {
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[2],
      borderRadius: theme.borderRadius.full,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceElevated,
    },
    searchWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.borderRadius.lg,
      paddingHorizontal: theme.spacing[2],
      height: 36,
      width: 160,
      gap: theme.spacing[2],
    },
    searchInput: {
      flex: 1,
      fontSize: theme.typography.fontSize.xs,
      color: theme.colors.textPrimary,
      fontFamily: theme.typography.fontFamily.sans,
      ...(WEB ? ({ outlineStyle: 'none' } as any) : {}),
    },
    friendChip: {
      alignItems: 'center',
      padding: theme.spacing[3],
      borderRadius: theme.borderRadius.xl,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceElevated,
      width: 88,
    },
    footer: {
      paddingHorizontal: PAD,
      paddingTop: theme.spacing[4],
      paddingBottom: Platform.OS === 'ios' ? theme.spacing[10] : PAD,
      borderTopWidth: 1,
    },
  });
}
// import React, { useState, useEffect } from 'react';
// import {
//   View,
//   StyleSheet,
//   Modal,
//   TextInput,
//   ScrollView,
//   KeyboardAvoidingView,
//   Platform,
//   Alert,
//   Pressable,
// } from 'react-native';
// import Animated, {
//   useSharedValue,
//   useAnimatedStyle,
//   withSpring,
//   withTiming,
// } from 'react-native-reanimated';
// import { useQuery } from '@tanstack/react-query';

// import { useTheme } from '../../providers/ThemeProvider';
// import { haptics } from '../../utils/haptics';
// import { useCreateDebt } from '../../hooks/useFinance';

// import { GlassCard } from '../ui/GlassCard';
// import { Typography } from '../ui/Typography';
// import { Button } from '../ui/Button';
// import { InteractiveWrapper } from '../ui/InteractiveWrapper';
// import { Avatar } from '../ui/Avatar';
// import AppIcon from '../common/AppIcon';

// import type { Theme } from '../../theme';

// // ─── Constants ───────────────────────────────────────────────
// const WEB = Platform.OS === 'web';
// const SLIDE_UP_DISTANCE = 300;

// interface AddDebtModalProps {
//   visible: boolean;
//   onClose: () => void;
// }

// // ─── Main Component ──────────────────────────────────────────
// export function AddDebtModal({ visible, onClose }: AddDebtModalProps) {
//   const theme = useTheme();
//   const styles = modalStyles(theme);

//   // Form State
//   const [type, setType] = useState<'lent' | 'borrowed'>('lent');
//   const [amount, setAmount] = useState('');
//   const [reason, setReason] = useState('');
//   const [name, setName] = useState('');
//   const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);
//   const [searchQuery, setSearchQuery] = useState('');

//   // Animation
//   const translateY = useSharedValue(SLIDE_UP_DISTANCE);
//   const backdropOpacity = useSharedValue(0);

//   useEffect(() => {
//     if (visible) {
//       translateY.value = withSpring(0, theme.animation.easing.spring);
//       backdropOpacity.value = withTiming(1, { duration: 250 });
//     } else {
//       translateY.value = withTiming(SLIDE_UP_DISTANCE, { duration: 200 });
//       backdropOpacity.value = withTiming(0, { duration: 200 });
//     }
//   }, [visible]);

//   const modalAnimatedStyle = useAnimatedStyle(() => ({
//     transform: [{ translateY: translateY.value }],
//   }));

//   const backdropAnimatedStyle = useAnimatedStyle(() => ({
//     opacity: backdropOpacity.value,
//   }));

//   // Data
//   const { data: friendsData, isLoading: friendsLoading } = useQuery({
//     queryKey: ['friends'],
//     queryFn: async () => {
//       const { friendsApi } = await import('../../services/api/friends.api');
//       return friendsApi.getFriends();
//     },
//     enabled: visible,
//   });

//   const friends =
//     (Array.isArray(friendsData?.data) ? friendsData.data : friendsData?.data?.friends) || [];

//   const filteredFriends = friends.filter((friend: any) => {
//     const friendName = friend.name || friend.username || '';
//     return friendName.toLowerCase().includes(searchQuery.toLowerCase());
//   });

//   const { mutate: createDebt, isPending } = useCreateDebt();

//   const handleSave = () => {
//     if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
//       Alert.alert('Error', 'Please enter a valid amount');
//       return;
//     }
//     if (!selectedFriendId && !name.trim()) {
//       Alert.alert('Error', 'Please select a friend or enter a name');
//       return;
//     }
//     if (!reason.trim()) {
//       Alert.alert('Error', 'Please enter a reason or title for this debt');
//       return;
//     }

//     haptics.medium();

//     createDebt(
//       {
//         amount: Number(amount),
//         type,
//         reason,
//         ...(selectedFriendId ? { friendUserId: selectedFriendId } : { name }),
//       },
//       {
//         onSuccess: () => {
//           Alert.alert('Success', 'Debt added successfully!');
//           resetForm();
//           onClose();
//         },
//         onError: (err: any) => {
//           Alert.alert('Error', err.message || 'Failed to add debt');
//         },
//       }
//     );
//   };

//   const resetForm = () => {
//     setType('lent');
//     setAmount('');
//     setReason('');
//     setName('');
//     setSelectedFriendId(null);
//     setSearchQuery('');
//   };

//   const handleClose = () => {
//     haptics.light();
//     resetForm();
//     onClose();
//   };

//   if (!visible) return null;

//   const isValid =
//     amount.trim().length > 0 &&
//     !isNaN(Number(amount)) &&
//     Number(amount) > 0 &&
//     reason.trim().length > 0 &&
//     (!!selectedFriendId || name.trim().length > 0);

//   return (
//     <Modal visible={visible} transparent animationType="none" onRequestClose={handleClose}>
//       <View style={styles.overlay}>
//         {/* Backdrop */}
//         <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.overlay }, backdropAnimatedStyle]}>
//           <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
//         </Animated.View>

//         {/* Modal Content */}
//         <Animated.View style={[styles.container, modalAnimatedStyle]}>
//           <KeyboardAvoidingView
//             behavior={Platform.OS === 'ios' ? 'padding' : undefined}
//             style={{ flex: 1 }}
//           >
//             {/* Handle */}
//             <View style={styles.handleContainer}>
//               <View style={[styles.handle, { backgroundColor: theme.colors.borderStrong }]} />
//             </View>

//             {/* Header */}
//             <View style={styles.header}>
//               <View>
//                 <Typography variant="h3" weight="bold" color="textPrimary">
//                   Add Debt
//                 </Typography>
//                 <Typography variant="bodySm" color="textSecondary" style={{ marginTop: theme.spacing[1] }}>
//                   Track money you lent or borrowed
//                 </Typography>
//               </View>
//               <InteractiveWrapper onPress={handleClose} hoverElevation={false}>
//                 <View style={styles.closeBtn}>
//                   <AppIcon name="x" size={20} color={theme.colors.textSecondary} />
//                 </View>
//               </InteractiveWrapper>
//             </View>

//             {/* Form */}
//             <ScrollView
//               showsVerticalScrollIndicator={false}
//               contentContainerStyle={{ gap: theme.spacing[5], paddingBottom: theme.spacing[5] }}
//               keyboardShouldPersistTaps="handled"
//             >
//               {/* Type Toggle */}
//               <GlassCard variant="subtle" padding="xs">
//                 <View style={{ flexDirection: 'row', gap: theme.spacing[1] }}>
//                   <InteractiveWrapper
//                     onPress={() => {
//                       haptics.light();
//                       setType('lent');
//                     }}
//                     style={{ flex: 1 }}
//                   >
//                     <View
//                       style={[
//                         styles.toggleBtn,
//                         type === 'lent' && { backgroundColor: theme.colors.success, ...theme.shadows.sm },
//                       ]}
//                     >
//                       <AppIcon
//                         name="arrow-down"
//                         size={16}
//                         color={type === 'lent' ? theme.colors.textInverse : theme.colors.textSecondary}
//                       />
//                       <Typography
//                         variant="bodySm"
//                         weight="bold"
//                         color={type === 'lent' ? 'textInverse' : 'textSecondary'}
//                       >
//                         I Lent
//                       </Typography>
//                     </View>
//                   </InteractiveWrapper>
//                   <InteractiveWrapper
//                     onPress={() => {
//                       haptics.light();
//                       setType('borrowed');
//                     }}
//                     style={{ flex: 1 }}
//                   >
//                     <View
//                       style={[
//                         styles.toggleBtn,
//                         type === 'borrowed' && { backgroundColor: theme.colors.danger, ...theme.shadows.sm },
//                       ]}
//                     >
//                       <AppIcon
//                         name="arrow-up"
//                         size={16}
//                         color={type === 'borrowed' ? theme.colors.textInverse : theme.colors.textSecondary}
//                       />
//                       <Typography
//                         variant="bodySm"
//                         weight="bold"
//                         color={type === 'borrowed' ? 'textInverse' : 'textSecondary'}
//                       >
//                         I Borrowed
//                       </Typography>
//                     </View>
//                   </InteractiveWrapper>
//                 </View>
//               </GlassCard>

//               {/* Amount */}
//               <View style={{ alignItems: 'center', gap: theme.spacing[2] }}>
//                 <Typography variant="caption" weight="semibold" color="textSecondary" style={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
//                   Amount
//                 </Typography>
//                 <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
//                   <Typography variant="display" weight="black" color="textPrimary" style={{ lineHeight: 1 }}>
//                     ₹
//                   </Typography>
//                   <TextInput
//                     style={styles.amountInput}
//                     value={amount}
//                     onChangeText={setAmount}
//                     keyboardType="decimal-pad"
//                     placeholder="0.00"
//                     placeholderTextColor={theme.colors.textTertiary}
//                     autoFocus
//                   />
//                 </View>
//               </View>

//               {/* Reason */}
//               <View style={{ gap: theme.spacing[2] }}>
//                 <Typography variant="caption" weight="semibold" color="textSecondary" style={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
//                   What is this for?
//                 </Typography>
//                 <View style={[styles.inputWrapper, { backgroundColor: theme.colors.primaryBg, borderColor: theme.colors.border }]}>
//                   <AppIcon name="file-text" size={18} color={theme.colors.textTertiary} />
//                   <TextInput
//                     style={styles.input}
//                     value={reason}
//                     onChangeText={setReason}
//                     placeholder="e.g., Dinner, Rent, Loan..."
//                     placeholderTextColor={theme.colors.textTertiary}
//                   />
//                 </View>
//               </View>

//               {/* Who is involved? */}
//               <View style={{ gap: theme.spacing[3] }}>
//                 <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
//                   <Typography variant="caption" weight="semibold" color="textSecondary" style={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
//                     Who is involved?
//                   </Typography>
//                   {friends.length > 0 && (
//                     <View style={[styles.searchWrapper, { backgroundColor: theme.colors.primaryBg, borderColor: theme.colors.border }]}>
//                       <AppIcon name="search" size={14} color={theme.colors.textTertiary} />
//                       <TextInput
//                         style={styles.searchInput}
//                         value={searchQuery}
//                         onChangeText={setSearchQuery}
//                         placeholder="Search..."
//                         placeholderTextColor={theme.colors.textTertiary}
//                       />
//                     </View>
//                   )}
//                 </View>

//                 {/* Friends List */}
//                 {friendsLoading ? (
//                   <View style={{ paddingVertical: theme.spacing[6], alignItems: 'center' }}>
//                     <Typography variant="bodySm" color="textTertiary">Loading friends…</Typography>
//                   </View>
//                 ) : (
//                   <ScrollView
//                     horizontal
//                     showsHorizontalScrollIndicator={false}
//                     contentContainerStyle={{ gap: theme.spacing[3], paddingHorizontal: theme.spacing[1] }}
//                   >
//                     {filteredFriends.map((friend: any) => {
//                       const isSelected = selectedFriendId === friend._id;
//                       const friendName = friend.name || friend.username || 'Friend';
//                       const avatarUrl = friend.avatar || friend.photoURL;

//                       return (
//                         <InteractiveWrapper
//                           key={friend._id}
//                           onPress={() => {
//                             haptics.light();
//                             setSelectedFriendId(isSelected ? null : friend._id);
//                             if (!isSelected) setName('');
//                           }}
//                         >
//                           <View
//                             style={[
//                               styles.friendChip,
//                               isSelected && { borderColor: theme.colors.primary, backgroundColor: `${theme.colors.primary}15` },
//                             ]}
//                           >
//                             <Avatar
//                               url={avatarUrl}
//                               fallback={friendName.charAt(0).toUpperCase()}
//                               size="lg"
//                               ringColor={isSelected ? theme.colors.primary : undefined}
//                             />
//                             <Typography
//                               variant="caption"
//                               weight="semibold"
//                               color={isSelected ? 'primary' : 'textPrimary'}
//                               numberOfLines={1}
//                               align="center"
//                               style={{ marginTop: theme.spacing[2], maxWidth: 72 }}
//                             >
//                               {friendName}
//                             </Typography>
//                           </View>
//                         </InteractiveWrapper>
//                       );
//                     })}
//                     {filteredFriends.length === 0 && !friendsLoading && (
//                       <View style={{ paddingVertical: theme.spacing[3] }}>
//                         <Typography variant="caption" color="textTertiary" style={{ fontStyle: 'italic' }}>
//                           No friends found
//                         </Typography>
//                       </View>
//                     )}
//                   </ScrollView>
//                 )}
//               </View>

//               {/* Manual Name */}
//               {!selectedFriendId && (
//                 <View style={{ gap: theme.spacing[2] }}>
//                   <Typography variant="caption" weight="semibold" color="textSecondary" style={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
//                     Or enter manually
//                   </Typography>
//                   <View style={[styles.inputWrapper, { backgroundColor: theme.colors.primaryBg, borderColor: theme.colors.border }]}>
//                     <AppIcon name="user" size={18} color={theme.colors.textTertiary} />
//                     <TextInput
//                       style={styles.input}
//                       value={name}
//                       onChangeText={setName}
//                       placeholder="Enter name..."
//                       placeholderTextColor={theme.colors.textTertiary}
//                     />
//                   </View>
//                 </View>
//               )}
//             </ScrollView>

//             {/* Footer */}
//             <View style={[styles.footer, { borderTopColor: theme.colors.border }]}>
//               <Button
//                 title="Save Debt"
//                 variant="primary"
//                 size="lg"
//                 fullWidth
//                 onPress={handleSave}
//                 disabled={!isValid || isPending}
//                 loading={isPending}
//                 leftIcon={<AppIcon name="check" size={18} color={theme.colors.textInverse} />}
//               />
//             </View>
//           </KeyboardAvoidingView>
//         </Animated.View>
//       </View>
//     </Modal>
//   );
// }

// // ============================================================
// // STYLES
// // ============================================================

// function modalStyles(theme: Theme) {
//   return StyleSheet.create({
//     overlay: {
//       flex: 1,
//       justifyContent: 'flex-end',
//     },
//     container: {
//       backgroundColor: theme.colors.surface,
//       borderTopLeftRadius: theme.borderRadius['3xl'],
//       borderTopRightRadius: theme.borderRadius['3xl'],
//       maxHeight: '90%',
//       ...(WEB
//         ? {
//           width: 520,
//           alignSelf: 'center',
//           marginBottom: theme.spacing[5],
//           borderRadius: theme.borderRadius['3xl'],
//         }
//         : {}),
//     },
//     handleContainer: {
//       alignItems: 'center',
//       paddingTop: theme.spacing[3],
//       paddingBottom: theme.spacing[2],
//     },
//     handle: {
//       width: 40,
//       height: 4,
//       borderRadius: 2,
//     },
//     header: {
//       flexDirection: 'row',
//       justifyContent: 'space-between',
//       alignItems: 'flex-start',
//       paddingHorizontal: theme.spacing[6],
//       paddingBottom: theme.spacing[4],
//     },
//     closeBtn: {
//       width: 32,
//       height: 32,
//       borderRadius: theme.borderRadius.full,
//       alignItems: 'center',
//       justifyContent: 'center',
//       backgroundColor: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
//     },
//     toggleBtn: {
//       flex: 1,
//       flexDirection: 'row',
//       alignItems: 'center',
//       justifyContent: 'center',
//       gap: theme.spacing[2],
//       paddingVertical: theme.spacing[3],
//       borderRadius: theme.borderRadius.lg,
//     },
//     amountInput: {
//       fontSize: theme.typography.fontSize['5xl'], // 48
//       fontWeight: theme.typography.fontWeight.black, // 900
//       minWidth: 150,
//       padding: 0,
//       marginLeft: theme.spacing[1],
//       color: theme.colors.textPrimary,
//       fontFamily: theme.typography.fontFamily.sans,
//       textAlign: 'center',
//     },
//     inputWrapper: {
//       flexDirection: 'row',
//       alignItems: 'center',
//       borderWidth: 1,
//       borderRadius: theme.borderRadius.lg,
//       paddingHorizontal: theme.spacing[4],
//       minHeight: 52,
//       gap: theme.spacing[3],
//     },
//     input: {
//       flex: 1,
//       fontSize: theme.typography.fontSize.sm, // 14/15
//       fontWeight: theme.typography.fontWeight.medium,
//       height: '100%',
//       color: theme.colors.textPrimary,
//       fontFamily: theme.typography.fontFamily.sans,
//     },
//     searchWrapper: {
//       flexDirection: 'row',
//       alignItems: 'center',
//       borderWidth: 1,
//       borderRadius: theme.borderRadius.lg,
//       paddingHorizontal: theme.spacing[2],
//       height: 36,
//       width: 150,
//       gap: theme.spacing[2],
//     },
//     searchInput: {
//       flex: 1,
//       fontSize: theme.typography.fontSize.xs, // 12/13
//       color: theme.colors.textPrimary,
//       fontFamily: theme.typography.fontFamily.sans,
//     },
//     friendChip: {
//       alignItems: 'center',
//       padding: theme.spacing[3],
//       borderRadius: theme.borderRadius.xl,
//       borderWidth: 2,
//       borderColor: theme.colors.border,
//       backgroundColor: theme.colors.primaryBg,
//       width: 88,
//     },
//     footer: {
//       padding: theme.spacing[6],
//       paddingBottom: Platform.OS === 'ios' ? theme.spacing[10] : theme.spacing[6],
//       borderTopWidth: 1,
//     },
//   });
// }
