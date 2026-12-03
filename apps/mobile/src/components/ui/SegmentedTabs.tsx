import React from 'react';
import {
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { resolveFontStyle } from '@tripsplit/design-system';
import { useTheme } from '../../providers/ThemeProvider';
import { haptics } from '../../utils/haptics';
import AppIcon from '../common/AppIcon';
import { ScrollableTabs } from './ScrollableTabs';

export interface SegmentedTabItem<K extends string = string> {
  key: K;
  label: string;
  count?: number | string;
  icon?: string;
}

export interface SegmentedTabsProps<K extends string = string> {
  tabs: SegmentedTabItem<K>[];
  activeKey: K;
  onChange: (key: K) => void;
  moreLabel?: string;
  onMorePress?: () => void;
  variant?: 'pill' | 'underline' | 'elevated-pill';
  size?: 'sm' | 'md' | 'lg';
  accentColor?: string;
  hapticFeedback?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

const isLucideIconName = (icon?: string): boolean =>
  typeof icon === 'string' && icon.length > 2 && !icon.includes(' ');

/**
 * Equal-width segmented tab control for 2-4 primary tabs inside a solid capsule.
 * Automatically delegates to ScrollableTabs when 5+ tabs or an overflow action is provided
 * so labels never clip or wrap awkwardly on narrow mobile screens.
 */
export function SegmentedTabs<K extends string = string>({
  tabs,
  activeKey,
  onChange,
  moreLabel = 'More',
  onMorePress,
  variant = 'pill',
  size = 'md',
  accentColor,
  hapticFeedback = true,
  style,
  contentContainerStyle,
  testID = 'segmented-tabs',
}: SegmentedTabsProps<K>) {
  const theme = useTheme();
  const resolvedAccent = accentColor ?? theme.colors.accent;

  if (tabs.length > 4 || onMorePress) {
    return (
      <ScrollableTabs
        tabs={tabs}
        activeKey={activeKey}
        onChange={onChange}
        moreLabel={moreLabel}
        onMorePress={onMorePress}
        variant={variant === 'underline' ? 'underline' : 'pill'}
        size={size}
        accentColor={resolvedAccent}
        hapticFeedback={hapticFeedback}
        style={style}
        contentContainerStyle={contentContainerStyle}
        testID={testID}
      />
    );
  }

  const isUnderline = variant === 'underline';
  const isElevatedPill = variant === 'elevated-pill';
  const minHeight = size === 'lg' ? 48 : 44;
  const fontSize = size === 'sm' ? 12.5 : size === 'lg' ? 14.5 : 13;

  return (
    <View
      accessibilityRole="tablist"
      testID={testID}
      style={[
        styles.wrap,
        isUnderline
          ? {
              backgroundColor: 'transparent',
              borderBottomWidth: 1,
              borderBottomColor: theme.colors.border,
              borderRadius: 0,
              padding: 0,
            }
          : isElevatedPill
            ? {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.borderLight,
                borderWidth: 1,
                borderRadius: 18,
                padding: 4,
              }
            : {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderWidth: 1,
                borderRadius: 16,
                padding: 4,
              },
        style,
        contentContainerStyle,
      ]}
    >
      {tabs.map(tab => {
        const isActive = tab.key === activeKey;
        const badgeValue =
          tab.count !== undefined && tab.count !== null && tab.count !== 0
            ? tab.count
            : null;
        const activeTextColor = isUnderline
          ? resolvedAccent
          : isElevatedPill
            ? theme.colors.textPrimary
            : theme.colors.accentOn;
        const inactiveTextColor = theme.colors.textSecondary;

        return (
          <Pressable
            key={String(tab.key)}
            onPress={() => {
              if (!isActive) {
                if (hapticFeedback) haptics.selection();
                onChange(tab.key);
              }
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.label}
            testID={`${testID}-item-${String(tab.key)}`}
            style={({ pressed, hovered }: any) => [
              styles.segment,
              {
                minHeight,
                borderRadius: isUnderline ? 0 : isElevatedPill ? 14 : 12,
                backgroundColor: isUnderline
                  ? 'transparent'
                  : isActive
                    ? isElevatedPill
                      ? theme.colors.surface
                      : resolvedAccent
                    : 'transparent',
                borderBottomWidth: isUnderline && isActive ? 2.5 : 0,
                borderBottomColor:
                  isUnderline && isActive ? resolvedAccent : 'transparent',
              },
              isElevatedPill && isActive ? styles.elevatedActivePill : null,
              Platform.OS === 'web' &&
                hovered &&
                !isActive && {
                  backgroundColor: isUnderline
                    ? 'transparent'
                    : theme.colors.surfaceElevated,
                },
              pressed && { opacity: 0.78 },
            ]}
          >
            {tab.icon ? (
              isLucideIconName(tab.icon) ? (
                <AppIcon
                  name={tab.icon as any}
                  size={size === 'sm' ? 13 : 14}
                  color={isActive ? activeTextColor : inactiveTextColor}
                />
              ) : (
                <Text style={styles.emojiIcon}>{tab.icon}</Text>
              )
            ) : null}

            <Text
              style={[
                styles.tabText,
                resolveFontStyle(
                  theme.typography.fontFamily.preset ?? 'system',
                  'sans',
                  isActive ? '700' : '600',
                ),
                {
                  fontSize,
                  color: isActive ? activeTextColor : inactiveTextColor,
                },
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {tab.label}
            </Text>

            {badgeValue !== null ? (
              <View
                style={[
                  styles.countPill,
                  {
                    backgroundColor: isUnderline
                      ? theme.colors.surfaceElevated
                      : isElevatedPill
                        ? isActive
                          ? theme.colors.primaryBg
                          : theme.colors.surface
                        : isActive
                          ? theme.colors.surface
                          : theme.colors.surfaceElevated,
                    borderColor: theme.colors.border,
                    borderWidth: isActive && !isUnderline ? 0 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.countText,
                    {
                      color: isActive
                        ? resolvedAccent
                        : theme.colors.textSecondary,
                    },
                  ]}
                >
                  {typeof badgeValue === 'number' && badgeValue > 99
                    ? '99+'
                    : String(badgeValue)}
                </Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 8,
    minWidth: 0,
  },
  emojiIcon: {
    fontSize: 13,
  },
  tabText: {
    includeFontPadding: false,
    flexShrink: 1,
  },
  countPill: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  countText: {
    fontSize: 10,
    fontWeight: '800',
  },
  elevatedActivePill: {
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
});

export default SegmentedTabs;
