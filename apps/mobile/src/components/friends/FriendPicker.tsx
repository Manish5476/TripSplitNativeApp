// components/friends/FriendPicker.tsx
import React, { useState, useMemo, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Platform,
} from 'react-native';

import { useTheme } from '../../providers/ThemeProvider';
import { haptics } from '../../utils/haptics';
import { friendsService, Friend } from '../../services/friends/friends.service';

import { Avatar } from '../ui/Avatar';
import { EmptyState } from '../ui/EmptyState';
import AppIcon from '../common/AppIcon';
import type { Theme } from '../../theme';

interface FriendPickerProps {
  selected: string[];
  onToggle: (userId: string) => void;
  onAddFriend?: () => void;
  /** Optional. If provided, "Clear" calls this once instead of toggling each id. */
  onClearAll?: () => void;
  compact?: boolean;
}

// ─── Selectable row ──────────────────────────────────────────
const FriendPickerRow = memo(function FriendPickerRow({
  friend,
  isSelected,
  onToggle,
}: {
  friend: Friend;
  isSelected: boolean;
  onToggle: (userId: string) => void;
}) {
  const theme = useTheme();
  const styles = useMemo(() => createRowStyles(theme), [theme]);

  const subtitle =
    friend.tags && friend.tags.length > 0
      ? friend.tags.slice(0, 2).join(', ')
      : 'Travel buddy';

  return (
    <Pressable
      onPress={() => {
        haptics.light();
        onToggle(friend.userId);
      }}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isSelected }}
      accessibilityLabel={friend.displayName}
      style={({ pressed, hovered }: any) => [
        styles.row,
        isSelected && styles.rowSelected,
        Platform.OS === 'web' && hovered && !isSelected && styles.rowHovered,
        pressed && styles.rowPressed,
      ]}
    >
      <Avatar
        url={friend.photoURL}
        fallback={friend.displayName?.charAt(0)?.toUpperCase() || '?'}
        size="md"
        ringColor={isSelected ? theme.colors.primary : undefined}
      />

      <View style={styles.infoCol}>
        <Text
          style={[styles.nameText, { color: theme.colors.textPrimary }]}
          numberOfLines={1}
        >
          {friend.displayName}
        </Text>
        <Text
          style={[styles.subText, { color: theme.colors.textTertiary }]}
          numberOfLines={1}
        >
          {subtitle}
        </Text>
      </View>

      <View
        style={[
          styles.checkbox,
          isSelected && {
            backgroundColor: theme.colors.primary,
            borderColor: theme.colors.primary,
          },
        ]}
      >
        {isSelected && <AppIcon name="check" size={13} color="#FFFFFF" />}
      </View>
    </Pressable>
  );
});

// ─── Selected chip (tray) ────────────────────────────────────
function SelectedChip({
  friend,
  onRemove,
}: {
  friend: Friend;
  onRemove: () => void;
}) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const firstName = friend.displayName?.split(' ')[0] || friend.displayName;

  return (
    <Pressable
      onPress={() => {
        haptics.light();
        onRemove();
      }}
      accessibilityRole="button"
      accessibilityLabel={`Remove ${friend.displayName}`}
      style={({ pressed }) => [styles.chip, pressed && { opacity: 0.75 }]}
      hitSlop={4}
    >
      <View style={styles.chipInitial}>
        <Text style={styles.chipInitialText}>
          {friend.displayName?.charAt(0)?.toUpperCase() || '?'}
        </Text>
      </View>
      <Text
        style={[styles.chipText, { color: theme.colors.textPrimary }]}
        numberOfLines={1}
      >
        {firstName}
      </Text>
      <AppIcon name="x" size={12} color={theme.colors.textTertiary} />
    </Pressable>
  );
}

// ─── Main component ──────────────────────────────────────────
export function FriendPicker({
  selected,
  onToggle,
  onAddFriend,
  onClearAll,
  compact = false,
}: FriendPickerProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [search, setSearch] = useState('');
  const [focused, setFocused] = useState(false);
  const [friends] = useState<Friend[]>(() => friendsService.getAll());
  const [showAll, setShowAll] = useState(false);

  const limit = compact ? 4 : 8;
  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const filteredFriends = useMemo(
    () => (search.trim() ? friendsService.search(search.trim()) : friends),
    [search, friends],
  );

  const displayFriends = useMemo(
    () =>
      showAll || search.trim()
        ? filteredFriends
        : filteredFriends.slice(0, limit),
    [showAll, search, filteredFriends, limit],
  );

  const selectedFriends = useMemo(
    () => friends.filter(f => selectedSet.has(f.userId)),
    [friends, selectedSet],
  );

  const handleClear = useCallback(() => {
    haptics.light();
    if (onClearAll) onClearAll();
    else selected.forEach(id => onToggle(id));
  }, [selected, onToggle, onClearAll]);

  const hiddenCount = filteredFriends.length - displayFriends.length;
  const canExpand = !search.trim() && filteredFriends.length > limit;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <Text
            style={[styles.headerTitle, { color: theme.colors.textPrimary }]}
          >
            Companions
          </Text>
          <Text
            style={[styles.headerSub, { color: theme.colors.textTertiary }]}
          >
            Choose who to invite or split with
          </Text>
        </View>

        {selected.length > 0 && (
          <View style={styles.headerActions}>
            <View
              style={[
                styles.countPill,
                { backgroundColor: `${theme.colors.primary}14` },
              ]}
            >
              <Text
                style={[styles.countPillText, { color: theme.colors.primary }]}
              >
                {selected.length} selected
              </Text>
            </View>
            <Pressable
              onPress={handleClear}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear selection"
            >
              <Text
                style={[
                  styles.clearText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Clear
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Selection tray */}
      {selectedFriends.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tray}
          keyboardShouldPersistTaps="handled"
        >
          {selectedFriends.map(f => (
            <SelectedChip
              key={f.userId}
              friend={f}
              onRemove={() => onToggle(f.userId)}
            />
          ))}
        </ScrollView>
      )}

      {/* Search */}
      <View style={[styles.searchBox, focused && styles.searchBoxFocused]}>
        <AppIcon
          name="search"
          size={15}
          color={focused ? theme.colors.primary : theme.colors.textTertiary}
        />
        <TextInput
          style={[styles.searchInput, { color: theme.colors.textPrimary }]}
          placeholder="Search friends"
          placeholderTextColor={theme.colors.textTertiary}
          value={search}
          onChangeText={setSearch}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          accessibilityLabel="Search friends"
        />
        {search.length > 0 && (
          <Pressable
            onPress={() => setSearch('')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <AppIcon name="x" size={14} color={theme.colors.textTertiary} />
          </Pressable>
        )}
      </View>

      {/* List (plain map: this component is usually nested inside a ScrollView) */}
      {displayFriends.length > 0 ? (
        <View style={styles.list}>
          {displayFriends.map(friend => (
            <FriendPickerRow
              key={friend.userId || friend.displayName}
              friend={friend}
              isSelected={selectedSet.has(friend.userId)}
              onToggle={onToggle}
            />
          ))}
        </View>
      ) : (
        <EmptyState
          icon="👥"
          title={search ? 'No friends found' : 'No friends yet'}
          description={
            search
              ? `Nobody matches "${search}". Check the spelling or try a shorter name.`
              : 'Add friends to invite them to trips and split expenses.'
          }
          actionLabel={onAddFriend && !search ? 'Add friends' : undefined}
          onAction={onAddFriend}
        />
      )}

      {/* Expand / collapse */}
      {canExpand && (
        <Pressable
          onPress={() => {
            haptics.light();
            setShowAll(v => !v);
          }}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.expandBtn,
            pressed && { opacity: 0.7 },
          ]}
        >
          <Text style={[styles.expandText, { color: theme.colors.primary }]}>
            {showAll ? 'Show fewer' : `Show ${hiddenCount} more`}
          </Text>
          <AppIcon
            name={showAll ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={theme.colors.primary}
          />
        </Pressable>
      )}
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────
function createStyles(theme: Theme) {
  const hairline = theme.isDark
    ? 'rgba(255,255,255,0.08)'
    : 'rgba(15,23,42,0.08)';

  return StyleSheet.create({
    container: { gap: 12 },

    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 12,
    },
    titleGroup: { flex: 1, gap: 2 },
    headerTitle: { fontSize: 16, fontWeight: '800', letterSpacing: -0.3 },
    headerSub: { fontSize: 12, fontWeight: '500' },
    headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    countPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
    countPillText: { fontSize: 12, fontWeight: '700' },
    clearText: { fontSize: 12, fontWeight: '700' },

    tray: { gap: 8, paddingRight: 4 },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingLeft: 4,
      paddingRight: 10,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: hairline,
      backgroundColor: theme.colors.surface,
      maxWidth: 160,
    },
    chipInitial: {
      width: 22,
      height: 22,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.primary,
    },
    chipInitialText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
    chipText: { fontSize: 12, fontWeight: '700', flexShrink: 1 },

    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 14,
      height: 44,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: hairline,
      backgroundColor: theme.colors.surface,
    },
    searchBoxFocused: { borderColor: theme.colors.primary },
    searchInput: {
      flex: 1,
      fontSize: 14,
      fontWeight: '500',
      padding: 0,
      ...Platform.select({ web: { outlineStyle: 'none' } as any }),
    },

    list: { gap: 8 },

    expandBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      height: 40,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: hairline,
    },
    expandText: { fontSize: 13, fontWeight: '700' },
  });
}

function createRowStyles(theme: Theme) {
  const hairline = theme.isDark
    ? 'rgba(255,255,255,0.08)'
    : 'rgba(15,23,42,0.08)';

  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      minHeight: 60,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: hairline,
      backgroundColor: theme.colors.surface,
    },
    rowSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: `${theme.colors.primary}0D`,
    },
    rowHovered: {
      backgroundColor: theme.isDark
        ? 'rgba(255,255,255,0.04)'
        : 'rgba(15,23,42,0.025)',
    },
    rowPressed: { opacity: 0.85 },
    infoCol: { flex: 1, gap: 2 },
    nameText: { fontSize: 14, fontWeight: '700', letterSpacing: -0.2 },
    subText: { fontSize: 12, fontWeight: '500' },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 1.5,
      borderColor: theme.isDark
        ? 'rgba(255,255,255,0.28)'
        : 'rgba(15,23,42,0.22)',
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
// // components/friends/FriendPicker.tsx
// import React, { useState, useMemo, useCallback } from 'react';
// import { View, Text, StyleSheet, FlatList, TextInput, Pressable, Platform } from 'react-native';
// import Animated, { FadeInDown, Layout } from 'react-native-reanimated';

// import { useTheme } from '../../providers/ThemeProvider';
// import { haptics } from '../../utils/haptics';
// import { friendsService, Friend } from '../../services/friends/friends.service';

// import { Avatar } from '../ui/Avatar';
// import { EmptyState } from '../ui/EmptyState';
// import AppIcon from '../common/AppIcon';
// import type { Theme } from '../../theme';

// interface FriendPickerProps {
//   selected: string[];
//   onToggle: (userId: string) => void;
//   onAddFriend?: () => void;
//   compact?: boolean;
// }

// // ─── Individual Selectable Friend Row ────────────────────────
// function FriendPickerRow({
//   friend,
//   isSelected,
//   onToggle,
// }: {
//   friend: Friend;
//   isSelected: boolean;
//   onToggle: (userId: string) => void;
// }) {
//   const theme = useTheme();
//   const styles = useMemo(() => createRowStyles(theme), [theme]);

//   return (
//     <Pressable
//       onPress={() => {
//         haptics.light();
//         onToggle(friend.userId);
//       }}
//       style={({ pressed }) => [
//         styles.row,
//         {
//           backgroundColor: isSelected ? `${theme.colors.primary}12` : theme.colors.surface,
//           borderColor: isSelected ? theme.colors.primary : theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.05)',
//         },
//         pressed && { opacity: 0.88, transform: [{ scale: 0.985 }] },
//       ]}
//     >
//       <Avatar
//         url={friend.photoURL}
//         fallback={friend.displayName?.charAt(0)?.toUpperCase() || '?'}
//         size="md"
//         ringColor={isSelected ? theme.colors.primary : undefined}
//       />

//       <View style={styles.infoCol}>
//         <Text style={[styles.nameText, { color: theme.colors.textPrimary }]} numberOfLines={1}>
//           {friend.displayName}
//         </Text>
//         {friend.tags && friend.tags.length > 0 ? (
//           <Text style={[styles.tagText, { color: theme.colors.textTertiary }]} numberOfLines={1}>
//             {friend.tags.slice(0, 2).join(' · ')}
//           </Text>
//         ) : (
//           <Text style={[styles.tagText, { color: theme.colors.textTertiary }]}>Travel Buddy</Text>
//         )}
//       </View>

//       {/* Checkbox Indicator */}
//       <View
//         style={[
//           styles.checkbox,
//           {
//             backgroundColor: isSelected ? theme.colors.primary : 'transparent',
//             borderColor: isSelected ? theme.colors.primary : theme.colors.textTertiary,
//           },
//         ]}
//       >
//         {isSelected && <AppIcon name="check" size={12} color="#FFFFFF" />}
//       </View>
//     </Pressable>
//   );
// }

// // ─── Main Component ──────────────────────────────────────────
// export function FriendPicker({
//   selected,
//   onToggle,
//   onAddFriend,
//   compact = false,
// }: FriendPickerProps) {
//   const theme = useTheme();
//   const styles = useMemo(() => createStyles(theme), [theme]);

//   const [search, setSearch] = useState('');
//   const [friends] = useState<Friend[]>(() => friendsService.getAll());
//   const [showAll, setShowAll] = useState(false);

//   const filteredFriends = useMemo(
//     () => (search ? friendsService.search(search) : friends),
//     [search, friends]
//   );

//   const displayFriends = useMemo(
//     () => (showAll ? filteredFriends : filteredFriends.slice(0, compact ? 4 : 8)),
//     [showAll, filteredFriends, compact]
//   );

//   const handleClearAll = useCallback(() => {
//     haptics.light();
//     selected.forEach((id) => onToggle(id));
//   }, [selected, onToggle]);

//   return (
//     <View style={styles.container}>
//       {/* Header Bar */}
//       <View style={styles.headerRow}>
//         <View style={styles.titleGroup}>
//           <Text style={[styles.headerLabel, { color: theme.colors.textTertiary }]}>
//             SELECT COMPANIONS
//           </Text>
//           <Text style={[styles.headerSub, { color: theme.colors.textSecondary }]}>
//             Choose members to split or invite
//           </Text>
//         </View>

//         {selected.length > 0 && (
//           <View style={styles.selectionBadgeGroup}>
//             <View style={[styles.countBadge, { backgroundColor: `${theme.colors.primary}18` }]}>
//               <Text style={[styles.countBadgeText, { color: theme.colors.primary }]}>
//                 {selected.length} Selected
//               </Text>
//             </View>
//             <Pressable onPress={handleClearAll} hitSlop={6} style={styles.clearBtn}>
//               <Text style={[styles.clearBtnText, { color: '#EF4444' }]}>Clear</Text>
//             </Pressable>
//           </View>
//         )}
//       </View>

//       {/* Embedded Search Input */}
//       <View style={[styles.searchBox, { backgroundColor: theme.colors.surface }]}>
//         <AppIcon name="search" size={15} color={theme.colors.textTertiary} />
//         <TextInput
//           style={[styles.searchInput, { color: theme.colors.textPrimary }]}
//           placeholder="Filter friends by name..."
//           placeholderTextColor={theme.colors.textTertiary}
//           value={search}
//           onChangeText={setSearch}
//         />
//         {search.length > 0 && (
//           <Pressable onPress={() => setSearch('')} hitSlop={6}>
//             <AppIcon name="x" size={13} color={theme.colors.textTertiary} />
//           </Pressable>
//         )}
//       </View>

//       {/* Selectable Friend List */}
//       <FlatList
//         data={displayFriends}
//         keyExtractor={(item) => item.userId || item.id || item.displayName}
//         renderItem={({ item, index }) => (
//           <Animated.View
//             entering={FadeInDown.delay(index * 20).springify().damping(18)}
//             layout={Layout.springify()}
//           >
//             <FriendPickerRow
//               friend={item}
//               isSelected={selected.includes(item.userId)}
//               onToggle={onToggle}
//             />
//           </Animated.View>
//         )}
//         scrollEnabled={false}
//         contentContainerStyle={styles.listContent}
//         ListEmptyComponent={
//           <EmptyState
//             icon="👥"
//             title={search ? 'No friends found' : 'No friends added yet'}
//             description={
//               search
//                 ? `No companions match "${search}".`
//                 : 'Connect with friends to start splitting expenses.'
//             }
//             actionLabel={onAddFriend ? 'Add Friends' : undefined}
//             onAction={onAddFriend}
//           />
//         }
//       />

//       {/* Expand / Collapse Control */}
//       {filteredFriends.length > (compact ? 4 : 8) && (
//         <Pressable
//           onPress={() => {
//             haptics.light();
//             setShowAll(!showAll);
//           }}
//           style={styles.expandBtn}
//         >
//           <Text style={[styles.expandBtnText, { color: theme.colors.primary }]}>
//             {showAll ? 'Show Less' : `View All (${filteredFriends.length})`}
//           </Text>
//           <AppIcon
//             name={showAll ? 'chevron-up' : 'chevron-down'}
//             size={14}
//             color={theme.colors.primary}
//           />
//         </Pressable>
//       )}
//     </View>
//   );
// }

// // ─── STYLES ──────────────────────────────────────────────────

// function createStyles(theme: Theme) {
//   return StyleSheet.create({
//     container: {
//       gap: 12,
//     },
//     headerRow: {
//       flexDirection: 'row',
//       justifyContent: 'space-between',
//       alignItems: 'flex-end',
//       paddingHorizontal: 2,
//     },
//     titleGroup: {
//       gap: 2,
//     },
//     headerLabel: {
//       fontSize: 10,
//       fontWeight: '800',
//       letterSpacing: 0.8,
//     },
//     headerSub: {
//       fontSize: 12,
//       fontWeight: '500',
//     },
//     selectionBadgeGroup: {
//       flexDirection: 'row',
//       alignItems: 'center',
//       gap: 8,
//     },
//     countBadge: {
//       paddingHorizontal: 8,
//       paddingVertical: 3,
//       borderRadius: 999,
//     },
//     countBadgeText: {
//       fontSize: 11,
//       fontWeight: '800',
//     },
//     clearBtn: {
//       paddingVertical: 2,
//       paddingHorizontal: 4,
//     },
//     clearBtnText: {
//       fontSize: 11,
//       fontWeight: '700',
//     },
//     searchBox: {
//       flexDirection: 'row',
//       alignItems: 'center',
//       gap: 8,
//       paddingHorizontal: 12,
//       paddingVertical: 8,
//       borderRadius: 14,
//       borderWidth: 1,
//       borderColor: theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
//     },
//     searchInput: {
//       flex: 1,
//       fontSize: 13,
//       fontWeight: '500',
//       padding: 0,
//     },
//     listContent: {
//       gap: 8,
//     },
//     expandBtn: {
//       flexDirection: 'row',
//       alignItems: 'center',
//       justifyContent: 'center',
//       gap: 4,
//       paddingVertical: 8,
//     },
//     expandBtnText: {
//       fontSize: 12,
//       fontWeight: '800',
//     },
//   });
// }

// function createRowStyles(theme: Theme) {
//   return StyleSheet.create({
//     row: {
//       flexDirection: 'row',
//       alignItems: 'center',
//       paddingHorizontal: 14,
//       paddingVertical: 10,
//       borderRadius: 16,
//       borderWidth: 1,
//       gap: 12,

//       ...Platform.select({
//         web: {
//           boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
//         } as any,

//         default: {
//           shadowColor: "#000",

//           shadowOffset: {
//             width: 0,
//             height: 4
//           },

//           shadowOpacity: 0.1,
//           shadowRadius: 10,
//           elevation: 4
//         }
//       })
//     },
//     infoCol: {
//       flex: 1,
//       gap: 2,
//     },
//     nameText: {
//       fontSize: 13,
//       fontWeight: '800',
//       letterSpacing: -0.2,
//     },
//     tagText: {
//       fontSize: 11,
//       fontWeight: '500',
//     },
//     checkbox: {
//       width: 22,
//       height: 22,
//       borderRadius: 11,
//       borderWidth: 1.5,
//       alignItems: 'center',
//       justifyContent: 'center',
//     },
//   });
// }
