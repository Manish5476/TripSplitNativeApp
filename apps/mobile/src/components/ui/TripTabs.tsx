// src/components/ui/TripTabs.tsx
import React, { useMemo } from 'react';
import { StyleProp, ViewStyle } from 'react-native';

import { ScrollableTabs, type ScrollableTabItem } from './ScrollableTabs';
import { SegmentedTabs, type SegmentedTabItem } from './SegmentedTabs';

export interface TripTabItem<T = string> {
  id: T;
  label: string;
  icon?: string;
  badge?: string | number;
  badgeVariant?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
}

export interface TripTabsProps<T = string> {
  tabs: TripTabItem<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  variant?: 'pill' | 'segmented' | 'underline';
  size?: 'sm' | 'md' | 'lg';
  /** Lets tabs keep their natural width and scroll horizontally when they don't fit. */
  scrollable?: boolean;
  accentColor?: string;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Unified TripTabs facade delegating to the shared SegmentedTabs (2-4 equal tabs)
 * and ScrollableTabs (5+ tabs or explicitly scrollable filter strips).
 */
export function TripTabs<T = string>({
  tabs,
  activeTab,
  onChange,
  variant = 'segmented',
  size = 'md',
  scrollable = false,
  accentColor,
  style,
  contentContainerStyle,
  testID = 'trip-tabs',
}: TripTabsProps<T>) {
  const mappedTabs = useMemo<
    Array<SegmentedTabItem<string> & ScrollableTabItem<string>>
  >(
    () =>
      tabs.map(tab => ({
        key: String(tab.id),
        label: tab.label,
        icon: tab.icon,
        count: tab.badge,
      })),
    [tabs],
  );

  const tabByKey = useMemo(() => {
    const map = new Map<string, T>();
    tabs.forEach(tab => {
      map.set(String(tab.id), tab.id);
    });
    return map;
  }, [tabs]);

  const handleChange = (key: string) => {
    const originalId = tabByKey.get(key);
    onChange(originalId !== undefined ? originalId : (key as unknown as T));
  };

  const sharedVariant = variant === 'underline' ? 'underline' : 'pill';

  if (scrollable || mappedTabs.length > 4) {
    return (
      <ScrollableTabs<string>
        tabs={mappedTabs}
        activeKey={String(activeTab)}
        onChange={handleChange}
        variant={sharedVariant}
        size={size}
        accentColor={accentColor}
        style={style}
        contentContainerStyle={contentContainerStyle}
        testID={testID}
      />
    );
  }

  return (
    <SegmentedTabs<string>
      tabs={mappedTabs}
      activeKey={String(activeTab)}
      onChange={handleChange}
      variant={sharedVariant}
      size={size}
      accentColor={accentColor}
      style={style}
      contentContainerStyle={contentContainerStyle}
      testID={testID}
    />
  );
}
