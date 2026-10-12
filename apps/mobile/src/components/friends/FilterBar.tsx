// components/friends/FilterBar.tsx
import React, { useMemo } from 'react';
import { View } from 'react-native';
import { TripTabs, TripTabItem } from '../ui/TripTabs';

export type FilterOption =
  | 'All'
  | 'Favorites'
  | 'Recent'
  | 'Most Active'
  | 'Frequent Travelers'
  | 'Pending Requests'
  | 'Blocked'
  | 'Admins'
  | 'Mutual Friends'
  | 'Online';

interface FilterBarProps {
  filters: FilterOption[];
  activeFilter: FilterOption;
  onSelectFilter: (filter: FilterOption) => void;
}

const FILTER_ICONS: Record<FilterOption, string> = {
  All: 'layers',
  Favorites: 'star',
  Recent: 'clock',
  'Most Active': 'zap',
  'Frequent Travelers': 'compass',
  'Pending Requests': 'inbox',
  Blocked: 'slash',
  Admins: 'shield',
  'Mutual Friends': 'users',
  Online: 'activity',
};

export function FilterBar({
  filters,
  activeFilter,
  onSelectFilter,
}: FilterBarProps) {
  const tabs: TripTabItem<FilterOption>[] = useMemo(
    () =>
      filters.map(filter => ({
        id: filter,
        label: filter,
        icon: FILTER_ICONS[filter] || 'tag',
      })),
    [filters],
  );

  return (
    <View style={{ marginVertical: 4 }}>
      <TripTabs<FilterOption>
        tabs={tabs}
        activeTab={activeFilter}
        onChange={onSelectFilter}
        variant="segmented"
        size="sm"
        scrollable
      />
    </View>
  );
}
