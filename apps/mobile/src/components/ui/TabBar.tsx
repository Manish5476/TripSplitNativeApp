// src/components/ui/TabBar.tsx
import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Platform,
  ScrollView,
  ViewStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '../../providers/ThemeProvider';
import { Typography } from './Typography';
import { Badge } from './Badge';
import { GlassCard } from './GlassCard';
import { haptics } from '../../utils/haptics';
import AppIcon from '../common/AppIcon';
import type { Theme } from '../../theme';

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
  style?: ViewStyle;
  hapticFeedback?: boolean;
  size?: 'sm' | 'md' | 'lg';
  orientation?: 'horizontal' | 'vertical';
}

export function TabBar({
  tabs,
  activeKey,
  onTabChange,
  variant = 'pills',
  scrollable = false,
  style,
  hapticFeedback = true,
  size = 'md',
  orientation = 'horizontal',
}: TabBarProps) {
  const theme = useTheme();
  const styles = getStyles(theme, variant, size, orientation);

  // Reanimated shared values for smooth 60fps indicator
  const indicatorPosition = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);
  const tabLayouts = React.useRef<Record<string, { x: number; width: number }>>(
    {},
  );

  useEffect(() => {
    const layout = tabLayouts.current[activeKey];
    if (layout) {
      indicatorPosition.value = withSpring(layout.x, {
        damping: 20,
        stiffness: 200,
      });
      indicatorWidth.value = withSpring(layout.width, {
        damping: 20,
        stiffness: 200,
      });
    }
  }, [activeKey, tabs]);

  const indicatorAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorPosition.value }],
    width: indicatorWidth.value,
  }));

  const handleTabPress = (key: string) => {
    if (hapticFeedback) haptics.light();
    onTabChange(key);
  };

  const containerStyles = [
    styles.container,
    variant === 'segmented' && styles.containerSegmented,
    variant === 'pills' && styles.containerPills,
    variant === 'underline' && styles.containerUnderline,
    style,
  ];

  const ContainerComponent: any = variant === 'segmented' ? GlassCard : View;
  const containerProps = variant === 'segmented' ? { intensity: 30 } : {};

  const renderTab = (tab: TabItem) => {
    const isActive = activeKey === tab.key;

    const tabStyles = [
      styles.tab,
      variant === 'segmented' && !scrollable && styles.tabSegmented,
      variant === 'segmented' &&
        scrollable && { borderRadius: theme.borderRadius.full },
      variant === 'pills' && styles.tabPill,
      variant === 'underline' && styles.tabUnderline,
      isActive && variant === 'segmented' && styles.tabSegmentedActive,
      isActive && variant === 'pills' && styles.tabPillActive,
    ];

    // Resolved icon color based on theme tokens and active state
    const iconColor = isActive
      ? variant === 'underline'
        ? theme.colors.primary
        : theme.colors.textPrimary
      : theme.colors.textSecondary;

    return (
      <Pressable
        key={tab.key}
        onPress={() => handleTabPress(tab.key)}
        onLayout={e => {
          const { x, width } = e.nativeEvent.layout;
          tabLayouts.current[tab.key] = { x, width };
        }}
        style={({ pressed, hovered }: any) => [
          tabStyles,
          pressed && styles.tabPressed,
          Platform.OS === 'web' && hovered && !isActive && styles.tabHovered,
        ]}
      >
        {tab.icon &&
          (typeof tab.icon === 'string' &&
          tab.icon.length > 2 &&
          !tab.icon.includes(' ') ? (
            <AppIcon
              name={tab.icon as any}
              size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16}
              color={iconColor}
            />
          ) : (
            <Typography
              variant={size === 'sm' ? 'caption' : 'bodySm'}
              style={{ opacity: isActive ? 1 : 0.6 }}
            >
              {tab.icon}
            </Typography>
          ))}
        <Typography
          variant={
            size === 'sm' ? 'caption' : size === 'lg' ? 'body' : 'bodySm'
          }
          weight={isActive ? 'bold' : 'medium'}
          style={[
            styles.tabText,
            size === 'sm' && styles.tabTextSm,
            size === 'lg' && styles.tabTextLg,
            {
              color: isActive
                ? theme.colors.textPrimary
                : theme.colors.textSecondary,
            },
          ]}
        >
          {tab.label}
        </Typography>
        {tab.badge !== undefined && tab.badge !== null && (
          <Badge
            label={String(tab.badge)}
            variant={tab.badgeVariant || (isActive ? 'accent' : 'neutral')}
          />
        )}
      </Pressable>
    );
  };

  const renderIndicator = () => {
    if (variant !== 'underline') return null;
    return <Animated.View style={[styles.indicator, indicatorAnimatedStyle]} />;
  };

  const content = (
    <View style={styles.tabsWrapper}>
      {tabs.map(renderTab)}
      {renderIndicator()}
    </View>
  );

  if (scrollable) {
    return (
      <ContainerComponent {...containerProps} style={containerStyles}>
        <ScrollView
          horizontal={orientation === 'horizontal'}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {content}
        </ScrollView>
      </ContainerComponent>
    );
  }

  return (
    <ContainerComponent {...containerProps} style={containerStyles}>
      {content}
    </ContainerComponent>
  );
}

function getStyles(
  theme: Theme,
  variant: TabVariant,
  size: 'sm' | 'md' | 'lg',
  orientation: 'horizontal' | 'vertical',
) {
  const sizeConfig = {
    sm: { paddingY: 6, paddingX: 12, gap: 6, fontSize: 12 },
    md: { paddingY: 8, paddingX: 16, gap: 8, fontSize: 13.5 },
    lg: { paddingY: 12, paddingX: 20, gap: 10, fontSize: 15 },
  };
  const s = sizeConfig[size];
  const isVertical = orientation === 'vertical';

  return StyleSheet.create({
    container: { width: '100%' },
    containerPills: { paddingVertical: 4 },
    containerSegmented: {
      borderRadius: isVertical
        ? theme.borderRadius.xl
        : theme.borderRadius.full,
      padding: isVertical ? 6 : 4,
      overflow: 'hidden',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
    },
    containerUnderline: {
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    scrollContent: isVertical
      ? { paddingBottom: 16, gap: 4 }
      : { paddingRight: 16, gap: 6 },
    tabsWrapper: {
      flexDirection: isVertical ? 'column' : 'row',
      alignItems: isVertical ? 'stretch' : 'center',
      position: 'relative',
      gap: isVertical ? 6 : 4,
    },
    tab: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: isVertical ? 'flex-start' : 'center',
      paddingVertical: isVertical ? 10 : s.paddingY,
      paddingHorizontal: isVertical ? 14 : s.paddingX,
      gap: s.gap,
      borderRadius: isVertical
        ? theme.borderRadius.lg
        : theme.borderRadius.full,
      position: 'relative',
      width: isVertical ? '100%' : 'auto',
    },
    tabPressed: { transform: [{ scale: 0.98 }] },
    tabHovered: { backgroundColor: theme.colors.overlayLight },
    tabSegmented: isVertical
      ? { width: '100%', borderRadius: theme.borderRadius.lg }
      : { flex: 1, borderRadius: theme.borderRadius.full },
    tabSegmentedActive: {
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: theme.isDark ? 0.2 : 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    tabPill: {
      borderRadius: isVertical
        ? theme.borderRadius.lg
        : theme.borderRadius.full,
      marginHorizontal: isVertical ? 0 : 2,
      marginVertical: isVertical ? 2 : 0,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    tabPillActive: {
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: theme.isDark ? 0.2 : 0.08,
      shadowRadius: 6,
      elevation: 2,
    },
    tabUnderline: { borderRadius: 0, paddingBottom: s.paddingY + 6 },
    tabText: { letterSpacing: -0.2 },
    tabTextSm: { fontSize: 12 },
    tabTextLg: { fontSize: 15 },
    indicator: {
      position: 'absolute',
      ...(isVertical
        ? {
            left: 0,
            width: 3,
            borderRadius: 2,
            backgroundColor: theme.colors.primary,
          }
        : {
            bottom: 0,
            height: 3,
            backgroundColor: theme.colors.primary,
            borderRadius: 2,
          }),
    },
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
