import React from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import AppIcon from '../../../../components/common/AppIcon';
import { haptics } from '../../../../utils/haptics';
import { FilterState } from './ExploreFilterModal';
import { CATEGORY_GROUPS } from './categoryMatching';

interface ExploreSearchBarProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  activeMode: 'nearby' | 'destination';
  selectedCity: string;
  filters: FilterState;
  onUpdateFilters: (filters: FilterState) => void;
  onOpenFilterModal: () => void;
  activeFilterCount: number;
  onResetFilters: () => void;
  onCalibrateLocation: () => void;
  isLocating: boolean;
}

export function ExploreSearchBar({
  searchQuery,
  onSearchChange,
  activeMode,
  selectedCity,
  filters,
  onUpdateFilters,
  onOpenFilterModal,
  activeFilterCount,
  onResetFilters,
  onCalibrateLocation,
  isLocating,
}: ExploreSearchBarProps) {
  const theme = useTheme();

  const handleSelectQuickCategory = (catId: string) => {
    haptics.selection();
    onUpdateFilters({
      ...filters,
      category: filters.category === catId ? 'all' : catId,
    });
  };

  const placeholderText =
    activeMode === 'nearby'
      ? 'Search hotels, cafes, bikes, or activities...'
      : `Search stays, dining, or spots in ${selectedCity}...`;

  const hasNonDefaultFilters =
    filters.radiusKm !== 25 ||
    filters.verifiedOnly ||
    filters.instantOnly ||
    filters.rating !== 'all' ||
    filters.priceRange !== 'all' ||
    filters.sortBy !== 'recommended';

  return (
    <View style={styles.container}>
      {/* ── Row 1: Search Input + Dedicated Filter Button ── */}
      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.borderLight,
            },
          ]}
        >
          <AppIcon name="search" size={16} color={theme.colors.textTertiary} />
          <TextInput
            value={searchQuery}
            onChangeText={onSearchChange}
            placeholder={placeholderText}
            placeholderTextColor={theme.colors.textTertiary}
            style={[styles.searchInput, { color: theme.colors.textPrimary }]}
          />
          {searchQuery.trim().length > 0 && (
            <TouchableOpacity
              onPress={() => {
                haptics.light();
                onSearchChange('');
              }}
              style={styles.clearBtn}
            >
              <AppIcon name="x" size={14} color={theme.colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Modal Trigger Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.light();
            onOpenFilterModal();
          }}
          style={[
            styles.filterTriggerBtn,
            {
              backgroundColor:
                activeFilterCount > 0
                  ? theme.colors.primary
                  : theme.colors.surface,
              borderColor:
                activeFilterCount > 0
                  ? theme.colors.primary
                  : theme.colors.borderLight,
            },
          ]}
        >
          <AppIcon
            name="sliders"
            size={16}
            color={
              activeFilterCount > 0
                ? theme.colors.textInverse
                : theme.colors.textPrimary
            }
          />
          {activeFilterCount > 0 && (
            <View style={styles.filterBadge}>
              <Typography
                variant="caption"
                weight="bold"
                style={styles.filterBadgeText}
              >
                {activeFilterCount}
              </Typography>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Row 2: Location Status Pill (GPS Mode) ── */}
      {activeMode === 'nearby' && (
        <View style={styles.locationMetaRow}>
          <View style={styles.locationInfoLeft}>
            <AppIcon name="navigation" size={11} color={theme.colors.primary} />
            <Typography
              variant="caption"
              style={{
                color: theme.colors.textSecondary,
                fontSize: 11,
                marginLeft: 5,
              }}
            >
              Within {filters.radiusKm} km of your device location
            </Typography>
          </View>

          <TouchableOpacity
            onPress={() => {
              haptics.selection();
              onCalibrateLocation();
            }}
            disabled={isLocating}
            style={styles.calibrateBtn}
          >
            <AppIcon name="refresh-cw" size={11} color={theme.colors.primary} />
            <Typography
              variant="caption"
              weight="bold"
              style={{
                color: theme.colors.primary,
                fontSize: 11,
                marginLeft: 4,
              }}
            >
              {isLocating ? 'Locating...' : 'Calibrate'}
            </Typography>
          </TouchableOpacity>
        </View>
      )}

      {/* ── Row 3: Quick Category Pills (Single Clean Row) ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryRow}
      >
        {CATEGORY_GROUPS.map(item => {
          const isSelected =
            (filters.category || 'all') === item.id ||
            (!filters.category && item.id === 'all');
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.8}
              onPress={() => handleSelectQuickCategory(item.id)}
              style={[
                styles.categoryChip,
                {
                  backgroundColor: isSelected
                    ? theme.colors.primary
                    : theme.colors.surface,
                  borderColor: isSelected
                    ? theme.colors.primary
                    : theme.colors.borderLight,
                },
              ]}
            >
              <Typography variant="caption" style={{ fontSize: 13 }}>
                {item.emoji}
              </Typography>
              <Typography
                variant="caption"
                weight={isSelected ? 'bold' : 'normal'}
                style={{
                  color: isSelected
                    ? theme.colors.textInverse
                    : theme.colors.textPrimary,
                  fontSize: 12,
                  marginLeft: 5,
                }}
              >
                {item.label}
              </Typography>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── Row 4: Active Filter Tags (Shows only if non-default filters active) ── */}
      {hasNonDefaultFilters && (
        <View style={styles.activeFiltersRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {filters.radiusKm !== 25 && activeMode === 'nearby' && (
              <View
                style={[
                  styles.filterTag,
                  { borderColor: theme.colors.primary },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.primary, fontSize: 11 }}
                >
                  📍 {filters.radiusKm} km
                </Typography>
                <TouchableOpacity
                  onPress={() => onUpdateFilters({ ...filters, radiusKm: 25 })}
                  style={styles.filterTagClose}
                >
                  <AppIcon name="x" size={10} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
            )}

            {filters.verifiedOnly && (
              <View style={[styles.filterTag, { borderColor: '#10B981' }]}>
                <Typography
                  variant="caption"
                  style={{ color: '#10B981', fontSize: 11 }}
                >
                  🛡️ Verified Only
                </Typography>
                <TouchableOpacity
                  onPress={() =>
                    onUpdateFilters({ ...filters, verifiedOnly: false })
                  }
                  style={styles.filterTagClose}
                >
                  <AppIcon name="x" size={10} color="#10B981" />
                </TouchableOpacity>
              </View>
            )}

            {filters.instantOnly && (
              <View style={[styles.filterTag, { borderColor: '#F59E0B' }]}>
                <Typography
                  variant="caption"
                  style={{ color: '#F59E0B', fontSize: 11 }}
                >
                  ⚡ Instant Booking
                </Typography>
                <TouchableOpacity
                  onPress={() =>
                    onUpdateFilters({ ...filters, instantOnly: false })
                  }
                  style={styles.filterTagClose}
                >
                  <AppIcon name="x" size={10} color="#F59E0B" />
                </TouchableOpacity>
              </View>
            )}

            {filters.rating !== 'all' && (
              <View
                style={[
                  styles.filterTag,
                  { borderColor: theme.colors.primary },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.primary, fontSize: 11 }}
                >
                  ★ {filters.rating}+
                </Typography>
                <TouchableOpacity
                  onPress={() => onUpdateFilters({ ...filters, rating: 'all' })}
                  style={styles.filterTagClose}
                >
                  <AppIcon name="x" size={10} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
            )}

            {filters.priceRange !== 'all' && (
              <View
                style={[
                  styles.filterTag,
                  { borderColor: theme.colors.primary },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.primary, fontSize: 11 }}
                >
                  💰 {filters.priceRange.toUpperCase()}
                </Typography>
                <TouchableOpacity
                  onPress={() =>
                    onUpdateFilters({ ...filters, priceRange: 'all' })
                  }
                  style={styles.filterTagClose}
                >
                  <AppIcon name="x" size={10} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
            )}

            {filters.sortBy !== 'recommended' && (
              <View
                style={[
                  styles.filterTag,
                  { borderColor: theme.colors.primary },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.primary, fontSize: 11 }}
                >
                  Sort: {filters.sortBy}
                </Typography>
                <TouchableOpacity
                  onPress={() =>
                    onUpdateFilters({ ...filters, sortBy: 'recommended' })
                  }
                  style={styles.filterTagClose}
                >
                  <AppIcon name="x" size={10} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity
              onPress={() => {
                haptics.light();
                onResetFilters();
              }}
              style={styles.resetAllBtn}
            >
              <Typography
                variant="caption"
                weight="bold"
                style={{ color: theme.colors.primary, fontSize: 11 }}
              >
                Reset All
              </Typography>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    marginLeft: 8,
    fontSize: 13,
  },
  clearBtn: {
    padding: 6,
  },
  filterTriggerBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  locationMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    marginBottom: 6,
  },
  locationInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  calibrateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  categoryRow: {
    paddingVertical: 4,
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  activeFiltersRow: {
    flexDirection: 'row',
    paddingTop: 8,
  },
  filterTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 6,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  filterTagClose: {
    marginLeft: 5,
    padding: 2,
  },
  resetAllBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    justifyContent: 'center',
  },
});
