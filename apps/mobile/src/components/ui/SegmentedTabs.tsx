import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { haptics } from '../../utils/haptics';
import AppIcon from '../common/AppIcon';

export interface SegmentedTabItem<K extends string = string> {
  key: K;
  label: string;
  count?: number;
  icon?: string;
}

export interface SegmentedTabsProps<K extends string = string> {
  tabs: SegmentedTabItem<K>[];
  activeKey: K;
  onChange: (key: K) => void;
  moreLabel?: string;
  onMorePress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Scrollable segmented tab strip with visible solid active pill and optional overflow "More" sheet trigger.
 * Prevents horizontal tab overflow on narrow mobile viewports.
 */
export function SegmentedTabs<K extends string = string>({
  tabs,
  activeKey,
  onChange,
  moreLabel = 'More',
  onMorePress,
  style,
}: SegmentedTabsProps<K>) {
  const theme = useTheme();

  return (
    <View style={[styles.wrap, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {tabs.map(tab => {
          const isActive = tab.key === activeKey;
          return (
            <Pressable
              key={tab.key}
              onPress={() => {
                if (!isActive) {
                  haptics.selection();
                  onChange(tab.key);
                }
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              style={({ pressed }) => [
                styles.tabPill,
                {
                  backgroundColor: isActive
                    ? theme.colors.accent
                    : theme.colors.surface,
                  borderColor: isActive
                    ? theme.colors.accent
                    : theme.colors.border,
                },
                pressed && { opacity: 0.78 },
              ]}
            >
              {tab.icon ? (
                <AppIcon
                  name={tab.icon as any}
                  size={14}
                  color={
                    isActive
                      ? theme.colors.accentOn
                      : theme.colors.textSecondary
                  }
                />
              ) : null}
              <Text
                style={[
                  styles.tabText,
                  {
                    color: isActive
                      ? theme.colors.accentOn
                      : theme.colors.textPrimary,
                  },
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
              {typeof tab.count === 'number' && tab.count > 0 ? (
                <View
                  style={[
                    styles.countPill,
                    {
                      backgroundColor: isActive
                        ? theme.colors.surface
                        : theme.isDark
                          ? theme.colors.surfaceElevated
                          : theme.colors.surfaceMuted,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.countText,
                      {
                        color: isActive
                          ? theme.colors.accent
                          : theme.colors.textSecondary,
                      },
                    ]}
                  >
                    {tab.count > 99 ? '99+' : tab.count}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}

        {onMorePress && (
          <Pressable
            onPress={() => {
              haptics.light();
              onMorePress();
            }}
            accessibilityRole="button"
            accessibilityLabel={moreLabel}
            style={({ pressed }) => [
              styles.tabPill,
              {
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
              style={[styles.tabText, { color: theme.colors.textSecondary }]}
            >
              {moreLabel}
            </Text>
          </Pressable>
        )}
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
    paddingHorizontal: 16,
    paddingVertical: 4,
    alignItems: 'center',
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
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
