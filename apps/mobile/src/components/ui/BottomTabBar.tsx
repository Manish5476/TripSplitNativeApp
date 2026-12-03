import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { resolveFontStyle } from '@tripsplit/design-system';
import { useTheme } from '../../providers/ThemeProvider';
import { haptics } from '../../utils/haptics';
import AppIcon from '../common/AppIcon';

export interface BottomTabItem<K extends string = string> {
  key: K;
  label: string;
  icon: string;
  badge?: number;
  accessibilityLabel?: string;
}

export interface BottomTabBarProps<K extends string = string> {
  items: BottomTabItem<K>[];
  activeKey: K;
  onSelect: (key: K) => void;
  onMenuPress?: () => void;
  accentColor?: string;
  activePillBg?: string;
  hairlineBorder?: boolean;
  floating?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Canonical mobile BottomTabBar shared across traveler and business shells.
 * Uses solid background surface, hairline top border, 44px+ touch targets,
 * crisp 11.5px labels with bolder active weight, and unread badge indicators.
 */
export function BottomTabBar<K extends string = string>({
  items,
  activeKey,
  onSelect,
  onMenuPress,
  accentColor,
  activePillBg,
  hairlineBorder = false,
  floating = false,
  style,
  testID = 'bottom-tab-bar',
}: BottomTabBarProps<K>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const resolvedAccent = accentColor ?? theme.colors.accent;
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <View
      testID={testID}
      accessibilityRole="tablist"
      style={[
        styles.barWrapper,
        floating && styles.floatingWrapper,
        {
          backgroundColor: theme.colors.background,
          borderTopColor: hairlineBorder
            ? theme.colors.borderLight
            : theme.colors.border,
          borderTopWidth: hairlineBorder ? StyleSheet.hairlineWidth : 1,
          paddingBottom: bottomInset,
        },
        style,
      ]}
    >
      <View style={styles.barContainer}>
        {onMenuPress ? (
          <TouchableOpacity
            onPress={() => {
              haptics.light();
              onMenuPress();
            }}
            style={styles.menuBtn}
            accessibilityLabel="Open navigation menu"
            accessibilityRole="button"
            testID={`${testID}-menu`}
          >
            <View style={styles.menuBtnInner}>
              <AppIcon
                name="menu"
                size={20}
                color={theme.colors.textSecondary}
              />
            </View>
          </TouchableOpacity>
        ) : null}

        <View style={styles.tabsRow}>
          {items.map(item => {
            const isFocused = item.key === activeKey;
            const tint = isFocused ? resolvedAccent : theme.colors.textTertiary;

            return (
              <Pressable
                key={String(item.key)}
                onPress={() => {
                  haptics.light();
                  onSelect(item.key);
                }}
                style={({ pressed }) => [
                  styles.tabItem,
                  pressed && styles.tabItemPressed,
                ]}
                accessibilityRole="tab"
                accessibilityState={{ selected: isFocused }}
                accessibilityLabel={
                  item.accessibilityLabel ?? `${item.label} tab`
                }
                testID={`${testID}-tab-${String(item.key)}`}
              >
                <View
                  style={[
                    styles.iconWrap,
                    isFocused && activePillBg
                      ? [
                          styles.activeIconPill,
                          { backgroundColor: activePillBg },
                        ]
                      : null,
                  ]}
                >
                  <AppIcon name={item.icon as any} size={21} color={tint} />
                  {typeof item.badge === 'number' && item.badge > 0 ? (
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: theme.colors.negative,
                          borderColor: theme.colors.background,
                        },
                      ]}
                      testID={`${testID}-badge-${String(item.key)}`}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          { color: theme.colors.white },
                        ]}
                      >
                        {item.badge > 99 ? '99+' : String(item.badge)}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <Text
                  style={[
                    styles.tabText,
                    resolveFontStyle(
                      theme.typography.fontFamily.preset ?? 'system',
                      'sans',
                      isFocused ? '700' : '500',
                    ),
                    {
                      color: tint,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  barWrapper: {
    width: '100%',
    borderTopWidth: 1,
  },
  floatingWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  barContainer: {
    width: '100%',
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  menuBtn: {
    paddingHorizontal: 4,
    height: '100%',
    justifyContent: 'center',
  },
  menuBtnInner: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: '100%',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: 4,
    gap: 3,
  },
  tabItemPressed: {
    opacity: 0.72,
  },
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIconPill: {
    paddingHorizontal: 14,
    paddingVertical: 3,
    borderRadius: 999,
  },
  tabText: {
    fontSize: 11.5,
    lineHeight: 14,
    letterSpacing: -0.1,
    includeFontPadding: false,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -9,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
});

export default BottomTabBar;
