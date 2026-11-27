// src/components/trips/SearchFilterModal.tsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  Platform,
} from 'react-native';
import { BottomSheet } from '../ui/BottomSheet';
import { useTheme } from '../../providers/ThemeProvider';
import AppIcon from '../common/AppIcon';
import { haptics } from '../../utils/haptics';

export interface SearchFilters {
  searchName: string;
  searchUser: string;
  dateRange: 'all' | 'past' | 'upcoming' | 'this_month';
  status?: string;
}

interface SearchFilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: SearchFilters;
  onApply: (filters: SearchFilters) => void;
}

export function SearchFilterModal({
  visible,
  onClose,
  filters,
  onApply,
}: SearchFilterModalProps) {
  const theme = useTheme();

  const [localFilters, setLocalFilters] = useState<SearchFilters>(filters);

  useEffect(() => {
    if (visible) {
      setLocalFilters(filters);
    }
  }, [visible, filters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (localFilters.searchName?.trim()) count++;
    if (localFilters.searchUser?.trim()) count++;
    if (localFilters.dateRange && localFilters.dateRange !== 'all') count++;
    if (localFilters.status && localFilters.status !== 'all') count++;
    return count;
  }, [localFilters]);

  const hasActiveFilters = activeFilterCount > 0;

  const handleApply = () => {
    haptics.medium();
    onApply(localFilters);
    onClose();
  };

  const handleClear = () => {
    haptics.light();
    const defaultFilters: SearchFilters = {
      searchName: '',
      searchUser: '',
      dateRange: 'all',
      status: undefined,
    };
    setLocalFilters(defaultFilters);
    onApply(defaultFilters);
    onClose();
  };

  const dateRangeOptions: {
    key: SearchFilters['dateRange'];
    label: string;
    icon: string;
  }[] = [
    { key: 'all', label: 'All Time', icon: 'clock' },
    { key: 'past', label: 'Past Trips', icon: 'calendar' },
    { key: 'upcoming', label: 'Upcoming', icon: 'trending-up' },
    { key: 'this_month', label: 'This Month', icon: 'calendar' },
  ];

  const statusOptions: {
    key: string;
    label: string;
    icon: string;
  }[] = [
    { key: 'all', label: 'All Statuses', icon: 'layers' },
    { key: 'active', label: 'Active', icon: 'zap' },
    { key: 'completed', label: 'Completed', icon: 'check-circle' },
    { key: 'planning', label: 'Planning', icon: 'compass' },
  ];

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Search & Filter"
      subtitle="Find trips across all destinations & members"
      snapPoints={['82%', '95%']}
      scrollable={false}
      testID="search-filter-sheet"
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {hasActiveFilters ? (
            <Pressable
              onPress={handleClear}
              style={({ pressed }) => [
                {
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.surfaceElevated,
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                pressed && { opacity: 0.75 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Reset all filters"
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '700',
                  color: theme.colors.textSecondary,
                }}
              >
                Reset
              </Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={handleApply}
            style={({ pressed }) => [
              {
                flex: 1,
                paddingVertical: 14,
                borderRadius: 14,
                backgroundColor: theme.colors.accent,
                alignItems: 'center',
                justifyContent: 'center',
              },
              pressed && { opacity: 0.85 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Apply filters"
          >
            <Text
              style={{
                fontSize: 15,
                fontWeight: '800',
                color: theme.colors.accentOn,
              }}
            >
              {hasActiveFilters
                ? `Apply Filters (${activeFilterCount})`
                : 'Apply Filters'}
            </Text>
          </Pressable>
        </View>
      }
    >
      {/* Body */}
      <ScrollView
        style={{ flexShrink: 1 }}
        showsVerticalScrollIndicator={true}
        contentContainerStyle={styles.bodyContent}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
        bounces={true}
      >
        {/* Search by Trip Name */}
        <View style={styles.fieldGroup}>
          <View style={styles.fieldHeader}>
            <View
              style={[
                styles.fieldIconBox,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <AppIcon name="compass" size={15} color={theme.colors.accent} />
            </View>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              TRIP OR DESTINATION
            </Text>
          </View>
          <View
            style={[
              styles.inputContainer,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <AppIcon
              name="search"
              size={16}
              color={theme.colors.textTertiary}
            />
            <TextInput
              style={[styles.input, { color: theme.colors.textPrimary }]}
              placeholder="e.g. Goa Trip, Tokyo Trek, Bali..."
              placeholderTextColor={theme.colors.textTertiary}
              value={localFilters.searchName}
              onChangeText={text =>
                setLocalFilters({ ...localFilters, searchName: text })
              }
              autoCapitalize="words"
              returnKeyType="next"
            />
            {Boolean(localFilters.searchName.length) && (
              <Pressable
                onPress={() => {
                  haptics.light();
                  setLocalFilters({ ...localFilters, searchName: '' });
                }}
                style={styles.inputClearBtn}
                hitSlop={8}
              >
                <AppIcon name="x" size={14} color={theme.colors.textTertiary} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Search by Traveler */}
        <View style={styles.fieldGroup}>
          <View style={styles.fieldHeader}>
            <View
              style={[styles.fieldIconBox, { backgroundColor: '#10B98118' }]}
            >
              <AppIcon name="users" size={15} color="#10B981" />
            </View>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              CO-TRAVELER / CREW MEMBER
            </Text>
          </View>
          <View
            style={[
              styles.inputContainer,
              {
                backgroundColor: theme.isDark
                  ? 'rgba(255,255,255,0.06)'
                  : 'rgba(0,0,0,0.04)',
                borderColor: theme.isDark
                  ? 'rgba(255,255,255,0.10)'
                  : 'rgba(15,23,42,0.10)',
              },
            ]}
          >
            <AppIcon name="user" size={16} color={theme.colors.textTertiary} />
            <TextInput
              style={[styles.input, { color: theme.colors.textPrimary }]}
              placeholder="Search by member name or email..."
              placeholderTextColor={theme.colors.textTertiary}
              value={localFilters.searchUser}
              onChangeText={text =>
                setLocalFilters({ ...localFilters, searchUser: text })
              }
              returnKeyType="done"
            />
            {Boolean(localFilters.searchUser.length) && (
              <Pressable
                onPress={() => {
                  haptics.light();
                  setLocalFilters({ ...localFilters, searchUser: '' });
                }}
                style={styles.inputClearBtn}
                hitSlop={8}
              >
                <AppIcon name="x" size={14} color={theme.colors.textTertiary} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Status Filter */}
        <View style={styles.fieldGroup}>
          <View style={styles.fieldHeader}>
            <View
              style={[styles.fieldIconBox, { backgroundColor: '#F59E0B18' }]}
            >
              <AppIcon name="layers" size={15} color="#F59E0B" />
            </View>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              TRIP STATUS
            </Text>
          </View>
          <View style={styles.presetWrap}>
            {statusOptions.map(option => {
              const isSelected = (localFilters.status || 'all') === option.key;
              return (
                <Pressable
                  key={option.key}
                  style={({ pressed }) => [
                    styles.presetBtn,
                    {
                      borderColor: isSelected
                        ? theme.colors.accent
                        : theme.colors.border,
                      backgroundColor: isSelected
                        ? theme.colors.accent
                        : theme.colors.surfaceElevated,
                    },
                    pressed && { opacity: 0.8 },
                  ]}
                  onPress={() => {
                    haptics.light();
                    setLocalFilters({
                      ...localFilters,
                      status: option.key === 'all' ? undefined : option.key,
                    });
                  }}
                >
                  <AppIcon
                    name={option.icon as any}
                    size={14}
                    color={
                      isSelected
                        ? theme.colors.accentOn
                        : theme.colors.textSecondary
                    }
                    style={styles.presetIcon}
                  />
                  <Text
                    style={[
                      styles.presetText,
                      {
                        color: isSelected
                          ? theme.colors.accentOn
                          : theme.colors.textPrimary,
                        fontWeight: isSelected ? '800' : '600',
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Date Range Presets */}
        <View style={styles.fieldGroup}>
          <View style={styles.fieldHeader}>
            <View
              style={[styles.fieldIconBox, { backgroundColor: '#6366F118' }]}
            >
              <AppIcon name="calendar" size={15} color="#6366F1" />
            </View>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              TIMELINE WINDOW
            </Text>
          </View>
          <View style={styles.presetWrap}>
            {dateRangeOptions.map(option => {
              const isSelected = localFilters.dateRange === option.key;
              return (
                <Pressable
                  key={option.key}
                  style={({ pressed }) => [
                    styles.presetBtn,
                    {
                      borderColor: isSelected
                        ? theme.colors.accent
                        : theme.colors.border,
                      backgroundColor: isSelected
                        ? theme.colors.accent
                        : theme.colors.surfaceElevated,
                    },
                    pressed && { opacity: 0.8 },
                  ]}
                  onPress={() => {
                    haptics.light();
                    setLocalFilters({
                      ...localFilters,
                      dateRange: option.key,
                    });
                  }}
                >
                  <AppIcon
                    name={option.icon as any}
                    size={14}
                    color={
                      isSelected
                        ? theme.colors.accentOn
                        : theme.colors.textSecondary
                    }
                    style={styles.presetIcon}
                  />
                  <Text
                    style={[
                      styles.presetText,
                      {
                        color: isSelected
                          ? theme.colors.accentOn
                          : theme.colors.textPrimary,
                        fontWeight: isSelected ? '800' : '600',
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Active Filters Summary Card */}
        {hasActiveFilters && (
          <View
            style={[
              styles.activeFiltersCard,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View style={styles.activeFiltersHeader}>
              <View style={styles.activeFiltersLeft}>
                <AppIcon name="filter" size={14} color={theme.colors.accent} />
                <Text
                  style={[
                    styles.activeFiltersTitle,
                    { color: theme.colors.accent },
                  ]}
                >
                  {activeFilterCount} active condition
                  {activeFilterCount > 1 ? 's' : ''}
                </Text>
              </View>
              <Pressable onPress={handleClear} hitSlop={6}>
                <Text
                  style={[styles.clearLink, { color: theme.colors.accent }]}
                >
                  Reset all
                </Text>
              </Pressable>
            </View>

            <View style={styles.chipsRow}>
              {Boolean(localFilters.searchName.trim()) && (
                <View
                  style={[
                    styles.chip,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    Name: "{localFilters.searchName.trim()}"
                  </Text>
                  <Pressable
                    onPress={() =>
                      setLocalFilters({ ...localFilters, searchName: '' })
                    }
                    hitSlop={4}
                  >
                    <AppIcon
                      name="x"
                      size={12}
                      color={theme.colors.textSecondary}
                    />
                  </Pressable>
                </View>
              )}
              {Boolean(localFilters.searchUser.trim()) && (
                <View
                  style={[
                    styles.chip,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    Member: "{localFilters.searchUser.trim()}"
                  </Text>
                  <Pressable
                    onPress={() =>
                      setLocalFilters({ ...localFilters, searchUser: '' })
                    }
                    hitSlop={4}
                  >
                    <AppIcon
                      name="x"
                      size={12}
                      color={theme.colors.textSecondary}
                    />
                  </Pressable>
                </View>
              )}
              {localFilters.status && localFilters.status !== 'all' && (
                <View
                  style={[
                    styles.chip,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    Status:{' '}
                    {
                      statusOptions.find(s => s.key === localFilters.status)
                        ?.label
                    }
                  </Text>
                  <Pressable
                    onPress={() =>
                      setLocalFilters({
                        ...localFilters,
                        status: undefined,
                      })
                    }
                    hitSlop={4}
                  >
                    <AppIcon
                      name="x"
                      size={12}
                      color={theme.colors.textSecondary}
                    />
                  </Pressable>
                </View>
              )}
              {localFilters.dateRange !== 'all' && (
                <View
                  style={[
                    styles.chip,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    Time:{' '}
                    {
                      dateRangeOptions.find(
                        d => d.key === localFilters.dateRange,
                      )?.label
                    }
                  </Text>
                  <Pressable
                    onPress={() =>
                      setLocalFilters({
                        ...localFilters,
                        dateRange: 'all',
                      })
                    }
                    hitSlop={4}
                  >
                    <AppIcon
                      name="x"
                      size={12}
                      color={theme.colors.textSecondary}
                    />
                  </Pressable>
                </View>
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  keyboardView: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  desktopKeyboardView: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    flex: 1,
    width: '100%',
  },
  mobileModalContent: {
    borderRadius: 0,
    borderWidth: 0,
    paddingHorizontal: 20,
  },
  desktopModalContent: {
    maxWidth: 620,
    maxHeight: 740,
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 24,
    ...Platform.select({
      web: {
        boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 16 },
        shadowOpacity: 0.35,
        shadowRadius: 32,
        elevation: 20,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  headerTitleWrap: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  activeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12.5,
    fontWeight: '500',
    marginTop: 2,
  },
  headerResetBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  headerResetText: {
    fontSize: 13,
    fontWeight: '700',
  },
  headerPlaceholder: {
    width: 38,
  },
  body: {
    flex: 1,
    minHeight: 0,
  },
  bodyContent: {
    paddingTop: 12,
    paddingBottom: 24,
    gap: 20,
  },
  fieldGroup: {
    gap: 10,
  },
  fieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fieldIconBox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    padding: 0,
    height: '100%',
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : {}),
  } as any,
  inputClearBtn: {
    padding: 4,
  },
  presetWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  presetIcon: {
    marginRight: 2,
  },
  presetText: {
    fontSize: 13,
  },
  activeFiltersCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  activeFiltersHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activeFiltersLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  activeFiltersTitle: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  clearLink: {
    fontSize: 12,
    fontWeight: '700',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  clearBtn: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  clearBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  applyBtn: {
    flex: 2,
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  applyIcon: {
    marginRight: 2,
  },
  applyBtnText: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
});
