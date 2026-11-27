import React, { useCallback, useEffect, useRef } from 'react';
import {
  LayoutChangeEvent,
  Platform,
  Pressable,
  ScrollView,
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

export interface ScrollableTabItem<K extends string = string> {
  key: K;
  label: string;
  count?: number | string;
  icon?: string;
}

export interface ScrollableTabsProps<K extends string = string> {
  tabs: ScrollableTabItem<K>[];
  activeKey: K;
  onChange: (key: K) => void;
  moreLabel?: string;
  onMorePress?: () => void;
  variant?: 'pill' | 'underline';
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
 * Scrollable horizontal tab strip for 5+ tabs or filter chips.
 * Automatically centers/scrolls the active tab into view, adds trailing padding
 * so the final tab label is never clipped, enforces 44px touch targets, and
 * sets accessible tab semantics.
 */
export function ScrollableTabs<K extends string = string>({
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
  testID = 'scrollable-tabs',
}: ScrollableTabsProps<K>) {
  const theme = useTheme();
  const resolvedAccent = accentColor ?? theme.colors.accent;
  const scrollRef = useRef<ScrollView>(null);
  const viewportWidthRef = useRef(0);
  const tabLayoutsRef = useRef<Record<string, { x: number; width: number }>>(
    {},
  );

  const scrollToActive = useCallback(() => {
    const layout = tabLayoutsRef.current[String(activeKey)];
    if (!layout || !viewportWidthRef.current) return;
    const targetX = Math.max(
      0,
      layout.x - (viewportWidthRef.current - layout.width) / 2,
    );
    scrollRef.current?.scrollTo({ x: targetX, animated: true });
  }, [activeKey]);

  useEffect(() => {
    scrollToActive();
  }, [scrollToActive, tabs]);

  const handleTabLayout = (key: K) => (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    tabLayoutsRef.current[String(key)] = { x, width };
    if (String(key) === String(activeKey)) {
      scrollToActive();
    }
  };

  const minHeight = size === 'sm' ? 44 : size === 'lg' ? 48 : 44;
  const paddingH = size === 'sm' ? 12 : size === 'lg' ? 18 : 14;
  const fontSize = size === 'sm' ? 12.5 : size === 'lg' ? 14.5 : 13;

  return (
    <View
      style={[
        styles.wrap,
        variant === 'underline' && {
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.border,
        },
        style,
      ]}
      accessibilityRole="tablist"
      testID={testID}
    >
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        onLayout={event => {
          viewportWidthRef.current = event.nativeEvent.layout.width;
          scrollToActive();
        }}
        contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
      >
        {tabs.map(tab => {
          const isActive = tab.key === activeKey;
          const isUnderline = variant === 'underline';
          const badgeValue =
            tab.count !== undefined && tab.count !== null && tab.count !== 0
              ? tab.count
              : null;
          const activeTextColor = isUnderline
            ? resolvedAccent
            : theme.colors.accentOn;
          const inactiveTextColor = isUnderline
            ? theme.colors.textSecondary
            : theme.colors.textPrimary;

          return (
            <Pressable
              key={String(tab.key)}
              onPress={() => {
                if (!isActive) {
                  if (hapticFeedback) haptics.selection();
                  onChange(tab.key);
                }
              }}
              onLayout={handleTabLayout(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
              style={({ pressed, hovered }: any) => [
                styles.tabItem,
                {
                  minHeight,
                  paddingHorizontal: paddingH,
                  borderRadius: isUnderline ? 0 : 999,
                  borderWidth: isUnderline ? 0 : 1,
                  backgroundColor: isUnderline
                    ? 'transparent'
                    : isActive
                      ? resolvedAccent
                      : theme.colors.surface,
                  borderColor: isUnderline
                    ? 'transparent'
                    : isActive
                      ? resolvedAccent
                      : theme.colors.border,
                  borderBottomWidth:
                    isUnderline && isActive ? 2.5 : isUnderline ? 0 : 1,
                  borderBottomColor:
                    isUnderline && isActive ? resolvedAccent : undefined,
                },
                Platform.OS === 'web' &&
                  hovered &&
                  !isActive && {
                    backgroundColor: theme.colors.surfaceElevated,
                  },
                pressed && { opacity: 0.78 },
              ]}
              testID={`${testID}-item-${String(tab.key)}`}
            >
              {tab.icon ? (
                isLucideIconName(tab.icon) ? (
                  <AppIcon
                    name={tab.icon as any}
                    size={size === 'sm' ? 13 : 14}
                    color={
                      isActive ? activeTextColor : theme.colors.textSecondary
                    }
                  />
                ) : (
                  <Text style={styles.emojiIcon}>{tab.icon}</Text>
                )
              ) : null}

              <Text
                numberOfLines={1}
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

        {onMorePress ? (
          <Pressable
            onPress={() => {
              if (hapticFeedback) haptics.light();
              onMorePress();
            }}
            accessibilityRole="button"
            accessibilityLabel={moreLabel}
            style={({ pressed }) => [
              styles.tabItem,
              {
                minHeight,
                paddingHorizontal: paddingH,
                borderRadius: 999,
                borderWidth: 1,
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
              pressed && { opacity: 0.78 },
            ]}
          >
            <AppIcon
              name="more-horizontal"
              size={14}
              color={theme.colors.textSecondary}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.tabText,
                {
                  fontSize,
                  fontWeight: '600',
                  color: theme.colors.textSecondary,
                },
              ]}
            >
              {moreLabel}
            </Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  scrollContent: {
    gap: 8,
    paddingLeft: 4,
    paddingRight: 20,
    paddingVertical: 4,
    alignItems: 'center',
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    flexShrink: 0,
  },
  emojiIcon: {
    fontSize: 13,
  },
  tabText: {
    includeFontPadding: false,
  },
  countPill: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 10,
    fontWeight: '800',
  },
});

export default ScrollableTabs;
