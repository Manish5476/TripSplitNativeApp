// src/components/trips/planner/PremiumSegmentedTabs.tsx
import React from 'react';
import { View } from 'react-native';
import { TripTabs, TripTabItem } from '../../ui/TripTabs';

export interface TabItem {
  id: string;
  label: string;
  icon?: string;
  badge?: number;
}

interface PremiumSegmentedTabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: 'primary' | 'secondary';
}

export function PremiumSegmentedTabs({
  tabs,
  activeTab,
  onChange,
}: PremiumSegmentedTabsProps) {
  const tripTabs: TripTabItem[] = React.useMemo(
    () =>
      tabs.map(t => ({
        id: t.id,
        label: t.label,
        icon: t.icon,
        badge: t.badge,
      })),
    [tabs],
  );

  return (
    <View style={{ marginBottom: 12 }}>
      <TripTabs
        tabs={tripTabs}
        activeTab={activeTab}
        onChange={onChange}
        variant="segmented"
        size="sm"
        scrollable
      />
    </View>
  );
}
