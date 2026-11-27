import React, { useContext, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  Pressable,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BusinessThemeScope, typeScale } from '@tripsplit/design-system';
import { useTheme } from '../../../providers/ThemeProvider';
import {
  useAllVendorBookingRequests,
  useVendorInboxConversations,
} from '../../../hooks/useLocal';
import { classifyVendorInboxBookings } from '../../../utils/bookingHelpers';
import { SidebarMenuContext } from '../(tabs)/_layout';
import AppIcon from '../../../components/common/AppIcon';
import { haptics } from '../../../utils/haptics';
import type {
  BookingRequest,
  BusinessConversation,
} from '../../../types/local.types';
import type { Theme } from '../../../theme';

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
  const insets = useSafeAreaInsets();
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
  if (isWebDesktop) return null;

  const bottomInset = Math.max(insets.bottom, 8);
  const styles = tabStyles(theme, bottomInset);

  return (
    <View style={styles.barWrapper}>
      <View style={styles.barContainer}>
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

        <View style={styles.tabsRow}>
          {BUSINESS_TAB_ITEMS.map(item => {
            const activeName = state.routes[state.index]?.name;
            const isFocused =
              activeName === item.routeName || activeName === item.altRouteName;
            const badge =
              item.key === 'bookings' && pendingCount > 0
                ? pendingCount
                : item.key === 'inbox' && unreadInboxCount > 0
                  ? unreadInboxCount
                  : undefined;

            const onPress = () => {
              haptics.light();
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
                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(tabRoute.name);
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
                    name={item.icon as any}
                    size={21}
                    color={
                      isFocused
                        ? theme.colors.businessAccent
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
                    {
                      color: isFocused
                        ? theme.colors.businessAccent
                        : theme.colors.textTertiary,
                      fontWeight: isFocused ? '700' : '500',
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
    badge: {
      position: 'absolute',
      top: -4,
      right: -9,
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
      color: theme.colors.white,
      fontSize: 9,
      fontWeight: '700',
    },
  });
}
