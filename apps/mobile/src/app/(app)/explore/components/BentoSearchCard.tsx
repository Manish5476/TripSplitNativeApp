import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { motion, tabularNumbersStyle } from '@tripsplit/design-system';
import { useTheme } from '../../../../providers/ThemeProvider';
import AppIcon from '../../../../components/common/AppIcon';
import { RegionSwitcherButton } from '../../../../components/local/RegionSwitcherModal';
import { DestinationCascadeSheet } from '../../../../components/local/LocationCascadingPicker';
import { haptics } from '../../../../utils/haptics';

export interface BentoSearchState {
  checkInDate: Date;
  checkOutDate: Date;
  guests: number;
  units: number;
  slotWindow: string;
}

interface BentoSearchCardProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeMode: 'nearby' | 'destination';
  selectedCity: string;
  selectedCountry?: string;
  selectedCategory: string;
  searchState: BentoSearchState;
  onChangeSearchState: (next: BentoSearchState) => void;
  activeTripTitle?: string;
  onClearTrip?: () => void;
  activeFilterCount: number;
  onOpenFilterModal: () => void;
  onPressSearch: () => void;
  onToggleMode: (mode: 'nearby' | 'destination') => void;
  onSelectDestination?: (dest: {
    city: string;
    state?: string;
    country: string;
    countryIso2?: string;
    lat?: number;
    lng?: number;
  }) => void;
  onRequestGps?: () => void;
}

const PRESS_SCALE = motion?.pressScale ?? 0.98;
const TABULAR_NUMS = tabularNumbersStyle ?? {
  fontVariant: ['tabular-nums'] as const,
  fontWeight: '700' as const,
};

function formatCompactDateRange(start: Date, end: Date): string {
  const startMonth = format(start, 'MMM');
  const endMonth = format(end, 'MMM');
  const startDay = format(start, 'd');
  const endDay = format(end, 'd');
  if (startMonth === endMonth) {
    return `${startMonth} ${startDay}–${endDay}`;
  }
  return `${startMonth} ${startDay}–${endMonth} ${endDay}`;
}

export function BentoSearchCard({
  searchQuery,
  onSearchChange,
  activeMode,
  selectedCity,
  selectedCountry,
  selectedCategory,
  searchState,
  onChangeSearchState,
  activeTripTitle,
  onClearTrip,
  activeFilterCount,
  onOpenFilterModal,
  onPressSearch,
  onToggleMode,
  onSelectDestination,
  onRequestGps,
}: BentoSearchCardProps) {
  const theme = useTheme();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDestSheet, setShowDestSheet] = useState(false);
  const searchBtnScale = useSharedValue(1);

  const searchBtnAnim = useAnimatedStyle(() => ({
    transform: [{ scale: searchBtnScale.value }],
  }));

  const verticalKind = useMemo(() => {
    const cat = String(selectedCategory || 'all').toLowerCase();
    if (cat === 'rental' || cat.includes('cab') || cat.includes('taxi')) {
      return 'TAXI';
    }
    if (cat === 'activity' || cat.includes('tour')) {
      return 'TOUR';
    }
    return 'STAY';
  }, [selectedCategory]);

  const dateShortLabel = formatCompactDateRange(
    searchState.checkInDate,
    searchState.checkOutDate,
  );

  const slotOptions = ['Morning', 'Afternoon', 'Evening', 'Anytime'];

  const cycleGuests = () => {
    haptics.selection();
    const next = searchState.guests >= 8 ? 1 : searchState.guests + 1;
    onChangeSearchState({ ...searchState, guests: next });
  };

  const cycleUnits = () => {
    haptics.selection();
    if (verticalKind === 'TOUR') {
      const idx = slotOptions.indexOf(searchState.slotWindow);
      const nextSlot = slotOptions[(idx + 1) % slotOptions.length];
      onChangeSearchState({ ...searchState, slotWindow: nextSlot });
      return;
    }
    const next = searchState.units >= 4 ? 1 : searchState.units + 1;
    onChangeSearchState({ ...searchState, units: next });
  };

  const tileConfigs = useMemo(() => {
    if (verticalKind === 'TAXI') {
      return [
        {
          key: 'pickup',
          icon: 'navigation',
          label: 'Pickup',
          value: activeMode === 'nearby' ? 'Live GPS' : selectedCity,
          onPress: () =>
            onToggleMode(activeMode === 'nearby' ? 'destination' : 'nearby'),
        },
        {
          key: 'drop',
          icon: 'map-pin',
          label: 'Drop Date',
          value: format(searchState.checkInDate, 'MMM d'),
          onPress: () => setShowDatePicker(true),
        },
        {
          key: 'pax',
          icon: 'users',
          label: 'Pax',
          value: `${searchState.guests} Pax`,
          onPress: cycleGuests,
        },
      ];
    }

    if (verticalKind === 'TOUR') {
      return [
        {
          key: 'date',
          icon: 'calendar',
          label: 'Date',
          value: format(searchState.checkInDate, 'MMM d'),
          onPress: () => setShowDatePicker(true),
        },
        {
          key: 'slot',
          icon: 'clock',
          label: 'Slot',
          value: searchState.slotWindow,
          onPress: cycleUnits,
        },
        {
          key: 'travelers',
          icon: 'users',
          label: 'Travelers',
          value: `${searchState.guests} Guests`,
          onPress: cycleGuests,
        },
      ];
    }

    return [
      {
        key: 'dates',
        icon: 'calendar',
        label: 'Dates',
        value: dateShortLabel,
        onPress: () => setShowDatePicker(true),
      },
      {
        key: 'guests',
        icon: 'users',
        label: 'Guests',
        value: `${searchState.guests} ${searchState.guests === 1 ? 'Guest' : 'Guests'}`,
        onPress: cycleGuests,
      },
      {
        key: 'rooms',
        icon: 'bed',
        label: 'Rooms',
        value: `${searchState.units} ${searchState.units === 1 ? 'Room' : 'Rooms'}`,
        onPress: cycleUnits,
      },
    ];
  }, [
    activeMode,
    dateShortLabel,
    onToggleMode,
    searchState.checkInDate,
    searchState.guests,
    searchState.slotWindow,
    searchState.units,
    selectedCity,
    verticalKind,
  ]);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
    >
      {/* Header Row: Title / Destination Trigger + Region Pill + Active Trip */}
      <View style={styles.headerRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.selection();
            setShowDestSheet(true);
          }}
          accessibilityRole="button"
          accessibilityLabel="Choose destination"
          style={styles.headingTrigger}
          testID="bento-where-to-trigger"
        >
          <Text
            style={[styles.heading, { color: theme.colors.textPrimary }]}
            numberOfLines={1}
          >
            Where to?
          </Text>
          <View
            style={[
              styles.destBadge,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <AppIcon
              name={activeMode === 'nearby' ? 'navigation' : 'map-pin'}
              size={11}
              color={theme.colors.primary}
            />
            <Text
              style={[
                styles.destBadgeText,
                { color: theme.colors.textPrimary },
              ]}
              numberOfLines={1}
            >
              {activeMode === 'nearby' ? 'Nearby' : selectedCity}
            </Text>
            <AppIcon
              name="chevron-down"
              size={11}
              color={theme.colors.textSecondary}
            />
          </View>
        </TouchableOpacity>

        <View style={styles.headerRight}>
          {activeTripTitle ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onClearTrip}
              style={[
                styles.tripBadge,
                {
                  backgroundColor: theme.colors.primaryBg,
                  borderColor: theme.colors.primaryBorder,
                },
              ]}
            >
              <AppIcon
                name="briefcase"
                size={11}
                color={theme.colors.primary}
              />
              <Text
                style={[styles.tripBadgeText, { color: theme.colors.primary }]}
                numberOfLines={1}
              >
                {activeTripTitle}
              </Text>
              <AppIcon name="x" size={11} color={theme.colors.primary} />
            </TouchableOpacity>
          ) : null}

          <RegionSwitcherButton compact />
        </View>
      </View>

      {/* Location Input Row */}
      <View
        style={[
          styles.whereRow,
          {
            backgroundColor: theme.colors.surfaceMuted,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <AppIcon name="map-pin" size={16} color={theme.colors.primary} />
        <TextInput
          value={searchQuery}
          onChangeText={onSearchChange}
          placeholder={
            activeMode === 'nearby'
              ? 'Search stays, cabs, tours near you...'
              : `${selectedCity} · Search places or experiences`
          }
          placeholderTextColor={theme.colors.textTertiary}
          style={[styles.input, { color: theme.colors.textPrimary }]}
        />
        {searchQuery.trim().length > 0 ? (
          <Pressable
            onPress={() => {
              haptics.light();
              onSearchChange('');
            }}
            hitSlop={8}
          >
            <AppIcon name="x" size={15} color={theme.colors.textTertiary} />
          </Pressable>
        ) : null}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.light();
            onOpenFilterModal();
          }}
          accessibilityLabel="Open filters"
          style={[
            styles.inlineFilterBtn,
            {
              backgroundColor:
                activeFilterCount > 0
                  ? theme.colors.primary
                  : theme.colors.surface,
              borderColor:
                activeFilterCount > 0
                  ? theme.colors.primary
                  : theme.colors.border,
            },
          ]}
        >
          <AppIcon
            name="sliders"
            size={14}
            color={
              activeFilterCount > 0
                ? theme.colors.accentOn
                : theme.colors.textPrimary
            }
          />
          {activeFilterCount > 0 ? (
            <Text
              style={[
                styles.filterCountText,
                TABULAR_NUMS,
                { color: theme.colors.accentOn },
              ]}
            >
              {activeFilterCount}
            </Text>
          ) : null}
        </TouchableOpacity>
      </View>

      {/* 3 Equal Selector Tiles + Primary Search Square CTA */}
      <View style={styles.tilesRow}>
        {tileConfigs.map(tile => (
          <TouchableOpacity
            key={tile.key}
            activeOpacity={0.8}
            onPress={tile.onPress}
            style={[
              styles.tile,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <AppIcon
              name={tile.icon}
              size={14}
              color={theme.colors.textSecondary}
            />
            <Text
              style={[styles.tileLabel, { color: theme.colors.textSecondary }]}
              numberOfLines={1}
            >
              {tile.label}
            </Text>
            <Text
              style={[
                styles.tileValue,
                TABULAR_NUMS,
                { color: theme.colors.textPrimary },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {tile.value}
            </Text>
          </TouchableOpacity>
        ))}

        <Animated.View style={searchBtnAnim}>
          <Pressable
            onPress={() => {
              haptics.medium();
              onPressSearch();
            }}
            onPressIn={() => {
              searchBtnScale.value = withSpring(PRESS_SCALE, {
                damping: 18,
                stiffness: 280,
              });
            }}
            onPressOut={() => {
              searchBtnScale.value = withSpring(1, {
                damping: 18,
                stiffness: 280,
              });
            }}
            accessibilityRole="button"
            accessibilityLabel="Search marketplace"
            style={[
              styles.searchSquareBtn,
              { backgroundColor: theme.colors.primary },
            ]}
          >
            <AppIcon name="search" size={18} color={theme.colors.accentOn} />
            <Text
              style={[
                styles.searchSquareText,
                { color: theme.colors.accentOn },
              ]}
            >
              Search
            </Text>
          </Pressable>
        </Animated.View>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={searchState.checkInDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          minimumDate={new Date()}
          onChange={(_evt, picked) => {
            setShowDatePicker(false);
            if (picked) {
              const nextOut =
                picked.getTime() >= searchState.checkOutDate.getTime()
                  ? new Date(picked.getTime() + 2 * 24 * 60 * 60 * 1000)
                  : searchState.checkOutDate;
              onChangeSearchState({
                ...searchState,
                checkInDate: picked,
                checkOutDate: nextOut,
              });
            }
          }}
        />
      )}
      {showDestSheet ? (
        <DestinationCascadeSheet
          visible={showDestSheet}
          onClose={() => setShowDestSheet(false)}
          selectedCity={selectedCity}
          selectedCountry={selectedCountry}
          onUseNearbyGps={() => {
            onToggleMode('nearby');
            onRequestGps?.();
          }}
          onSelectDestination={dest => {
            if (onSelectDestination) {
              onSelectDestination(dest);
            } else {
              onToggleMode('destination');
              onSearchChange(dest.city);
            }
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headingTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.4,
    flexShrink: 1,
  },
  destBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: 130,
  },
  destBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    flexShrink: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  tripBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    height: 30,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: 130,
  },
  tripBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    flexShrink: 1,
  },
  whereRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    paddingLeft: 12,
    paddingRight: 6,
    minHeight: 46,
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8,
  },
  inlineFilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 34,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  filterCountText: {
    fontSize: 11,
  },
  tilesRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'stretch',
  },
  tile: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 9,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minHeight: 64,
  },
  tileLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  tileValue: {
    fontSize: 11,
    textAlign: 'center',
  },
  searchSquareBtn: {
    width: 66,
    minHeight: 64,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  searchSquareText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
