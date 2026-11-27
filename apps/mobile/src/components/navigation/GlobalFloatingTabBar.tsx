// src/components/navigation/GlobalFloatingTabBar.tsx
import React, { useContext, useMemo } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { useRouter, usePathname } from 'expo-router';

import { useUnreadCount } from '../../hooks/useNotifications';
import { SidebarMenuContext } from '../../app/(app)/(tabs)/_layout';
import { BottomTabBar, type BottomTabItem } from '../ui/BottomTabBar';

export type GlobalNavKey =
  'dashboard' | 'home' | 'expenses' | 'notifications' | 'profile';

export const GLOBAL_NAV_ITEMS: Array<{
  key: GlobalNavKey;
  label: string;
  icon: string;
  route: string;
}> = [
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
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const { data: unreadCount = 0 } = useUnreadCount();
  const { onMenuPress } = useContext(SidebarMenuContext);

  const isWebDesktop = Platform.OS === 'web' && width > 768;

  const activeKey: GlobalNavKey = useMemo(() => {
    if (
      pathname === '/home' ||
      pathname.startsWith('/trips') ||
      pathname.startsWith('/(app)/trips') ||
      pathname === '/(app)/home'
    ) {
      return 'home';
    }
    if (
      pathname === '/expenses' ||
      pathname.startsWith('/expenses') ||
      pathname.startsWith('/(app)/expenses')
    ) {
      return 'expenses';
    }
    if (pathname === '/notifications' || pathname === '/(app)/notifications') {
      return 'notifications';
    }
    if (
      pathname === '/profile' ||
      pathname.startsWith('/profile') ||
      pathname.startsWith('/(app)/profile')
    ) {
      return 'profile';
    }
    return 'dashboard';
  }, [pathname]);

  const items: BottomTabItem<GlobalNavKey>[] = useMemo(
    () =>
      GLOBAL_NAV_ITEMS.map(item => ({
        key: item.key,
        label: item.label,
        icon: item.icon,
        badge:
          item.key === 'notifications' && unreadCount > 0
            ? unreadCount
            : undefined,
      })),
    [unreadCount],
  );

  if (isWebDesktop) return null;

  return (
    <BottomTabBar<GlobalNavKey>
      items={items}
      activeKey={activeKey}
      onSelect={key => {
        if (key === activeKey) return;
        const target = GLOBAL_NAV_ITEMS.find(item => item.key === key);
        if (target) {
          router.push(target.route as any);
        }
      }}
      onMenuPress={onMenuPress}
      floating
      testID="global-bottom-tab-bar"
    />
  );
}
