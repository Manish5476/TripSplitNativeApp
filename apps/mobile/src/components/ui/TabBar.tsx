// src/components/ui/TabBar.tsx
import React, { useMemo } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import { useTheme } from '../../providers/ThemeProvider';
import type { Theme } from '../../theme';
import { haptics } from '../../utils/haptics';
import AppIcon from '../common/AppIcon';
import { Badge } from './Badge';
import { ScrollableTabs, type ScrollableTabItem } from './ScrollableTabs';
import { SegmentedTabs, type SegmentedTabItem } from './SegmentedTabs';
import { Typography } from './Typography';

export interface TabItem {
  key: string;
  label: string;
  icon?: string;
  badge?: string | number;
  badgeVariant?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
}

export type TabVariant = 'pills' | 'underline' | 'segmented';

export interface TabBarProps {
  tabs: TabItem[];
  activeKey: string;
  onTabChange: (key: string) => void;
  variant?: TabVariant;
  scrollable?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  hapticFeedback?: boolean;
  size?: 'sm' | 'md' | 'lg';
  orientation?: 'horizontal' | 'vertical';
  accentColor?: string;
  testID?: string;
}

const isLucideIconName = (icon?: string): boolean =>
  typeof icon === 'string' && icon.length > 2 && !icon.includes(' ');

/**
 * Shared TabBar delegating horizontal tabs to SegmentedTabs (<=4 items)
 * or ScrollableTabs (5+ items or scrollable strips), while supporting vertical
 * sidebar rails consistently on desktop layouts.
 */
export function TabBar({
  tabs,
  activeKey,
  onTabChange,
  variant = 'pills',
  scrollable = false,
  style,
  contentContainerStyle,
  hapticFeedback = true,
  size = 'md',
  orientation = 'horizontal',
  accentColor,
  testID = 'tab-bar',
}: TabBarProps) {
  const theme = useTheme();
  const mappedTabs = useMemo<
    Array<SegmentedTabItem<string> & ScrollableTabItem<string>>
  >(
    () =>
      tabs.map(tab => ({
        key: tab.key,
        label: tab.label,
        icon: tab.icon,
        count: tab.badge,
      })),
    [tabs],
  );

  if (orientation !== 'vertical') {
    const sharedVariant = variant === 'underline' ? 'underline' : 'pill';
    if (scrollable || mappedTabs.length > 4) {
      return (
        <ScrollableTabs<string>
          tabs={mappedTabs}
          activeKey={activeKey}
          onChange={onTabChange}
          variant={sharedVariant}
          size={size}
          accentColor={accentColor}
          hapticFeedback={hapticFeedback}
          style={style}
          contentContainerStyle={contentContainerStyle}
          testID={testID}
        />
      );
    }

    return (
      <SegmentedTabs<string>
        tabs={mappedTabs}
        activeKey={activeKey}
        onChange={onTabChange}
        variant={sharedVariant}
        size={size}
        accentColor={accentColor}
        hapticFeedback={hapticFeedback}
        style={style}
        contentContainerStyle={contentContainerStyle}
        testID={testID}
      />
    );
  }

  const styles = getVerticalStyles(theme, size);

  return (
    <View
      style={[styles.container, style]}
      accessibilityRole="tablist"
      testID={testID}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
      >
        {tabs.map(tab => {
          const isActive = activeKey === tab.key;
          const activeColor =
            variant === 'underline'
              ? (accentColor ?? theme.colors.accent)
              : theme.colors.accentOn;
          const inactiveColor = theme.colors.textSecondary;

          return (
            <Pressable
              key={tab.key}
              onPress={() => {
                if (hapticFeedback) haptics.light();
                onTabChange(tab.key);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
              style={({ pressed, hovered }: any) => [
                styles.tab,
                isActive && {
                  backgroundColor:
                    variant === 'underline'
                      ? theme.colors.surfaceElevated
                      : (accentColor ?? theme.colors.accent),
                  borderColor: accentColor ?? theme.colors.accent,
                },
                pressed && { opacity: 0.78 },
                Platform.OS === 'web' &&
                  hovered &&
                  !isActive && {
                    backgroundColor: theme.colors.surfaceElevated,
                  },
              ]}
            >
              {tab.icon ? (
                isLucideIconName(tab.icon) ? (
                  <AppIcon
                    name={tab.icon as any}
                    size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16}
                    color={isActive ? activeColor : inactiveColor}
                  />
                ) : (
                  <Typography variant={size === 'sm' ? 'caption' : 'bodySm'}>
                    {tab.icon}
                  </Typography>
                )
              ) : null}

              <Typography
                variant={
                  size === 'sm' ? 'caption' : size === 'lg' ? 'body' : 'bodySm'
                }
                weight={isActive ? 'bold' : 'medium'}
                style={{
                  color: isActive ? activeColor : inactiveColor,
                  flex: 1,
                }}
              >
                {tab.label}
              </Typography>

              {tab.badge !== undefined &&
              tab.badge !== null &&
              tab.badge !== 0 ? (
                <Badge
                  label={String(tab.badge)}
                  variant={
                    tab.badgeVariant || (isActive ? 'accent' : 'neutral')
                  }
                />
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function getVerticalStyles(theme: Theme, size: 'sm' | 'md' | 'lg') {
  const fontSize = size === 'sm' ? 12 : size === 'lg' ? 15 : 13.5;
  return StyleSheet.create({
    container: { width: '100%' },
    scrollContent: { paddingBottom: 16, gap: 6 },
    tab: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
      paddingVertical: 10,
      paddingHorizontal: 14,
      gap: 8,
      borderRadius: 12,
      minHeight: 44,
      width: '100%',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    tabText: { fontSize },
  });
}

export function useTabBar(initialKey: string, tabs: TabItem[]) {
  const [activeKey, setActiveKey] = React.useState(initialKey);
  const activeTab = tabs.find(t => t.key === activeKey);
  return {
    activeKey,
    activeTab,
    setActiveKey,
    props: { tabs, activeKey, onTabChange: setActiveKey },
  };
}
