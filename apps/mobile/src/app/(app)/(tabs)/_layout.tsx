// app/(app)/(tabs)/_layout.tsx
import React, { useRef, createContext, useContext, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Tabs, useRouter, usePathname } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  useWindowDimensions,
  Pressable,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { typeScale } from '@tripsplit/design-system';

import { useUnreadCount } from '../../../hooks';
import { useTheme } from '../../../providers/ThemeProvider';
import AppIcon from '../../../components/common/AppIcon';
import { haptics } from '../../../utils/haptics';
import type { Theme } from '../../../theme';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

// ============================================================
// SIDEBAR MENU CONTEXT — exposes openSidebar to the bottom bar
// ============================================================
export const SidebarMenuContext = createContext<{ onMenuPress?: () => void }>(
  {},
);

// ============================================================
// TAB NAV ITEMS CONFIGURATION
// ============================================================

interface TabNavItem {
  key: string;
  label: string;
  icon: string;
  routeName?: string;
  isExternalRoute?: boolean;
  targetPath?: string;
}

const BOTTOM_NAV_ITEMS: TabNavItem[] = [
  { key: 'dashboard', label: 'Home', icon: 'home', routeName: 'dashboard' },
  { key: 'home', label: 'Trips', icon: 'plane', routeName: 'home' },
  {
    key: 'expenses',
    label: 'Splits',
    icon: 'arrow-left-right',
    routeName: 'expenses',
  },
  {
    key: 'notifications',
    label: 'Alerts',
    icon: 'bell',
    routeName: 'notifications',
  },
  { key: 'profile', label: 'Profile', icon: 'user', routeName: 'profile' },
];

// ============================================================
// CUSTOM LUXURY BOTTOM TAB BAR
// ============================================================

function CustomBottomTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { data: unreadCount = 0 } = useUnreadCount();
  const scrollViewRef = useRef<ScrollView>(null);
  const { onMenuPress } = useContext(SidebarMenuContext);

  const isWebDesktop = Platform.OS === 'web' && width > 768;

  // Hide on desktop — sidebar handles navigation there
  if (isWebDesktop) return null;

  const bottomInset = Math.max(insets.bottom, 8);
  const styles = tabStyles(theme, bottomInset);

  return (
    <View style={styles.barWrapper}>
      <View style={styles.barContainer}>
        {/* ── Hamburger / Menu button ── */}
        {onMenuPress && (
          <TouchableOpacity
            onPress={() => {
              haptics.light();
              onMenuPress();
            }}
            style={styles.menuBtn}
            accessibilityLabel="Open navigation menu"
            accessibilityRole="button"
          >
            <View style={styles.menuBtnInner}>
              <AppIcon
                name="menu"
                size={20}
                color={theme.colors.textSecondary}
              />
            </View>
          </TouchableOpacity>
        )}

        {/* ── Tab items ── */}
        <View style={styles.tabsRow}>
          {BOTTOM_NAV_ITEMS.map(item => {
            const isExternal = item.isExternalRoute;
            const isFocused = isExternal
              ? pathname.includes('/profile/dashboard')
              : state.routes[state.index]?.name === item.routeName &&
                !pathname.includes('/profile/dashboard');

            const badge =
              item.key === 'notifications' && unreadCount > 0
                ? unreadCount
                : undefined;

            const onPress = () => {
              haptics.light();
              if (isExternal && item.targetPath) {
                router.push(item.targetPath as any);
              } else if (item.routeName) {
                const tabRoute = state.routes.find(
                  (r: { name: string | undefined }) =>
                    r.name === item.routeName,
                );
                if (tabRoute) {
                  const event = navigation.emit({
                    type: 'tabPress',
                    target: tabRoute.key,
                    canPreventDefault: true,
                  });
                  if (!isFocused && !event.defaultPrevented) {
                    navigation.navigate(tabRoute.name);
                  }
                }
              }
            };

            return (
              <Pressable
                key={item.key}
                onPress={onPress}
                style={({ pressed }) => [
                  styles.tabItem,
                  pressed && styles.tabItemPressed,
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: isFocused }}
                accessibilityLabel={`${item.label} tab`}
              >
                <View style={styles.iconWrap}>
                  <AppIcon
                    name={item.icon}
                    size={22}
                    color={
                      isFocused
                        ? theme.colors.accent
                        : theme.colors.textTertiary
                    }
                  />
                  {badge !== undefined && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>
                        {badge > 99 ? '99+' : badge}
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  style={[
                    styles.tabText,
                    isFocused ? styles.tabTextActive : styles.tabTextInactive,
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

// ============================================================
// MAIN TAB LAYOUT
// ============================================================

export default function TabLayout() {
  const queryClient = useQueryClient();

  // onMenuPress is injected from (app)/_layout.tsx via context
  const { onMenuPress } = useContext(SidebarMenuContext);

  return (
    <Tabs
      initialRouteName="dashboard"
      tabBar={(props: BottomTabBarProps) => <CustomBottomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{ title: 'Home' }}
        listeners={{
          focus: () =>
            queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
        }}
      />
      <Tabs.Screen
        name="home"
        options={{ title: 'Trips' }}
        listeners={{
          focus: () => queryClient.invalidateQueries({ queryKey: ['trips'] }),
        }}
      />
      <Tabs.Screen
        name="expenses"
        options={{ title: 'Trip Splits' }}
        listeners={{
          focus: () =>
            queryClient.invalidateQueries({ queryKey: ['expenses'] }),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: '',
          tabBarButton: () => null,
          tabBarItemStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{ title: 'Alerts' }}
        listeners={{
          focus: () =>
            queryClient.invalidateQueries({ queryKey: ['notifications'] }),
        }}
      />
      <Tabs.Screen
        name="finance"
        options={{ title: 'Daily Budget' }}
        listeners={{
          focus: () => queryClient.invalidateQueries({ queryKey: ['finance'] }),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile' }}
        listeners={{
          focus: () =>
            queryClient.invalidateQueries({ queryKey: ['auth', 'profile'] }),
        }}
      />
    </Tabs>
  );
}

// ============================================================
// STYLES
// ============================================================

function tabStyles(theme: Theme, bottomInset: number) {
  return StyleSheet.create({
    barWrapper: {
      backgroundColor: theme.colors.background,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      paddingBottom: bottomInset,
    },
    barContainer: {
      width: '100%',
      height: 58,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
    },
    menuBtn: {
      paddingHorizontal: 6,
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
    tabText: {
      ...typeScale.micro,
    },
    tabTextActive: {
      color: theme.colors.accent,
      fontWeight: '600',
    },
    tabTextInactive: {
      color: theme.colors.textTertiary,
      fontWeight: '500',
    },
    badge: {
      position: 'absolute',
      top: -4,
      right: -8,
      minWidth: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: theme.colors.negative,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 3,
      borderWidth: 1.5,
      borderColor: theme.colors.background,
    },
    badgeText: {
      color: '#FFFFFF',
      fontSize: 9,
      fontWeight: '700',
    },
  });
}
