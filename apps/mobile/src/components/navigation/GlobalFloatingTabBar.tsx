// src/components/navigation/GlobalFloatingTabBar.tsx
import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  useWindowDimensions,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, usePathname } from 'expo-router';

import { useUnreadCount } from '../../hooks';
import { useTheme } from '../../providers/ThemeProvider';
import AppIcon from '../common/AppIcon';
import { haptics } from '../../utils/haptics';
import { typeScale, type Theme } from '@tripsplit/design-system';
import { SidebarMenuContext } from '../../app/(app)/(tabs)/_layout';

export interface TabNavItem {
  key: string;
  label: string;
  icon: string;
  route: string;
}

export const GLOBAL_NAV_ITEMS: TabNavItem[] = [
  { key: 'dashboard', label: 'Home', icon: 'home', route: '/(app)/dashboard' },
  { key: 'home', label: 'Trips', icon: 'plane', route: '/(app)/home' },
  {
    key: 'expenses',
    label: 'Splits',
    icon: 'arrow-left-right',
    route: '/(app)/expenses',
  },
  {
    key: 'notifications',
    label: 'Alerts',
    icon: 'bell',
    route: '/(app)/notifications',
  },
  { key: 'profile', label: 'Profile', icon: 'user', route: '/(app)/profile' },
];

export function GlobalFloatingTabBar() {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { data: unreadCount = 0 } = useUnreadCount();
  const { onMenuPress } = useContext(SidebarMenuContext);

  const isWebDesktop = Platform.OS === 'web' && width > 768;
  if (isWebDesktop) return null;

  const bottomInset = Math.max(insets.bottom, 8);
  const styles = tabStyles(theme, bottomInset);

  return (
    <View style={styles.barWrapper}>
      <View style={styles.barContainer}>
        {/* ── Hamburger Menu Button ── */}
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

        {/* ── Tab Items ── */}
        <View style={styles.tabsRow}>
          {GLOBAL_NAV_ITEMS.map(item => {
            const isFocused =
              (item.key === 'dashboard' &&
                (pathname === '/dashboard' ||
                  pathname === '/(app)/dashboard' ||
                  pathname === '/(app)' ||
                  pathname === '/')) ||
              (item.key === 'home' &&
                (pathname === '/home' ||
                  pathname.startsWith('/trips') ||
                  pathname.startsWith('/(app)/trips') ||
                  pathname === '/(app)/home')) ||
              (item.key === 'expenses' &&
                (pathname === '/expenses' ||
                  pathname.startsWith('/expenses') ||
                  pathname.startsWith('/(app)/expenses'))) ||
              (item.key === 'notifications' &&
                (pathname === '/notifications' ||
                  pathname === '/(app)/notifications')) ||
              (item.key === 'profile' &&
                (pathname === '/profile' ||
                  pathname.startsWith('/profile') ||
                  pathname.startsWith('/(app)/profile')));

            const badge =
              item.key === 'notifications' && unreadCount > 0
                ? unreadCount
                : undefined;

            return (
              <Pressable
                key={item.key}
                onPress={() => {
                  haptics.light();
                  if (!isFocused) {
                    router.push(item.route as any);
                  }
                }}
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

function tabStyles(theme: Theme, bottomInset: number) {
  return StyleSheet.create({
    barWrapper: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 1000,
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
