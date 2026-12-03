import React, { useContext, useMemo } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BusinessThemeScope } from '@tripsplit/design-system';
import { useTheme } from '../../../providers/ThemeProvider';
import {
  useAllVendorBookingRequests,
  useVendorInboxConversations,
} from '../../../hooks/useLocal';
import { classifyVendorInboxBookings } from '../../../utils/bookingHelpers';
import { SidebarMenuContext } from '../(tabs)/_layout';
import {
  BottomTabBar,
  type BottomTabItem,
} from '../../../components/ui/BottomTabBar';
import type {
  BookingRequest,
  BusinessConversation,
} from '../../../types/local.types';

interface BusinessTabNavItem {
  key: string;
  label: string;
  icon: string;
  routeName: string;
  altRouteName: string;
}

const BUSINESS_TAB_ITEMS: BusinessTabNavItem[] = [
  {
    key: 'home',
    label: 'Home',
    icon: 'home',
    routeName: 'home',
    altRouteName: 'BusinessHome',
  },
  {
    key: 'bookings',
    label: 'Bookings',
    icon: 'calendar',
    routeName: 'bookings',
    altRouteName: 'BusinessBookings',
  },
  {
    key: 'businesses',
    label: 'Businesses',
    icon: 'business',
    routeName: 'businesses',
    altRouteName: 'BusinessBusinesses',
  },
  {
    key: 'inbox',
    label: 'Inbox',
    icon: 'mail',
    routeName: 'inbox',
    altRouteName: 'BusinessInbox',
  },
  {
    key: 'account',
    label: 'Account',
    icon: 'user',
    routeName: 'account',
    altRouteName: 'BusinessAccount',
  },
];

export function BusinessBottomTabBar({ state, navigation }: BottomTabBarProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { onMenuPress } = useContext(SidebarMenuContext);

  const { data: rawBookings = [] } = useAllVendorBookingRequests({
    statusGroup: 'all',
    limit: 50,
  });
  const { data: rawConversations = [] } = useVendorInboxConversations();

  const pendingCount = useMemo(() => {
    const bookings = Array.isArray(rawBookings)
      ? (rawBookings as BookingRequest[])
      : [];
    return classifyVendorInboxBookings(bookings, 'new').length;
  }, [rawBookings]);

  const unreadInboxCount = useMemo(() => {
    const convs = Array.isArray(rawConversations)
      ? (rawConversations as BusinessConversation[])
      : [];
    return convs.reduce((sum, c) => sum + (c?.unreadByVendor ?? 0), 0);
  }, [rawConversations]);

  const isWebDesktop = Platform.OS === 'web' && width > 768;

  const activeKey = useMemo(() => {
    const activeName = state.routes[state.index]?.name;
    const match = BUSINESS_TAB_ITEMS.find(
      item => activeName === item.routeName || activeName === item.altRouteName,
    );
    return match?.key ?? 'home';
  }, [state.index, state.routes]);

  const items: BottomTabItem<string>[] = useMemo(
    () =>
      BUSINESS_TAB_ITEMS.map(item => ({
        key: item.key,
        label: item.label,
        icon: item.icon,
        badge:
          item.key === 'bookings' && pendingCount > 0
            ? pendingCount
            : item.key === 'inbox' && unreadInboxCount > 0
              ? unreadInboxCount
              : undefined,
      })),
    [pendingCount, unreadInboxCount],
  );

  if (isWebDesktop) return null;

  return (
    <BottomTabBar
      items={items}
      activeKey={activeKey}
      onSelect={key => {
        const item = BUSINESS_TAB_ITEMS.find(entry => entry.key === key);
        if (!item) return;
        const tabRoute = state.routes.find(
          (r: { name: string | undefined }) =>
            r.name === item.routeName || r.name === item.altRouteName,
        );
        if (tabRoute) {
          const event = navigation.emit({
            type: 'tabPress',
            target: tabRoute.key,
            canPreventDefault: true,
          });
          if (key !== activeKey && !event.defaultPrevented) {
            navigation.navigate(tabRoute.name);
          }
        }
      }}
      onMenuPress={onMenuPress}
      accentColor={theme.colors.businessAccent}
      activePillBg={theme.colors.primaryBg}
      hairlineBorder
      testID="business-bottom-tab-bar"
    />
  );
}

export default function BusinessTabLayout() {
  const router = useRouter();
  void router;

  return (
    <BusinessThemeScope>
      <Tabs
        initialRouteName="home"
        tabBar={(props: BottomTabBarProps) => (
          <BusinessBottomTabBar {...props} />
        )}
        screenOptions={{ headerShown: false }}
      >
        <Tabs.Screen name="home" options={{ title: 'Home' }} />
        <Tabs.Screen name="bookings" options={{ title: 'Bookings' }} />
        <Tabs.Screen name="businesses" options={{ title: 'Businesses' }} />
        <Tabs.Screen name="inbox" options={{ title: 'Inbox' }} />
        <Tabs.Screen name="account" options={{ title: 'Account' }} />
      </Tabs>
    </BusinessThemeScope>
  );
}
