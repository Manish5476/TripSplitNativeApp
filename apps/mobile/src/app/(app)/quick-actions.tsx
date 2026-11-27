// app/(app)/quick-actions.tsx
import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Linking,
  Share,
  Platform,
  useWindowDimensions,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { typeScale, radius } from '@tripsplit/design-system';

import { useAuthStore } from '../../stores/auth.store';
import { appAlert, showConfirmDialog } from '../../utils/dialog';
import { haptics } from '../../utils/haptics';
import { useTheme } from '../../providers/ThemeProvider';
import { GlobalBackground } from '../../components/ui/GlobalBackground';
import { Card } from '../../components/ui/Card';
import AppIcon from '../../components/common/AppIcon';
import { QuickAddBottomSheet } from '../../components/expenses/QuickAddBottomSheet';
import type { Theme } from '../../theme';

// ─── Hero Card Component ─────────────────────────────────────
function HeroActionCard({
  icon,
  title,
  subtitle,
  primary,
  onPress,
  delay,
}: {
  icon: string;
  title: string;
  subtitle: string;
  primary?: boolean;
  onPress: () => void;
  delay: number;
}) {
  const theme = useTheme();

  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(280)}>
      <Card
        variant="outlined"
        padding={16}
        onPress={() => {
          haptics.light();
          onPress();
        }}
        style={[
          heroStyles.card,
          primary && {
            backgroundColor: theme.colors.accent,
            borderColor: theme.colors.accent,
          },
        ]}
      >
        <View style={heroStyles.topRow}>
          <View
            style={[
              heroStyles.iconWrap,
              primary
                ? {
                    backgroundColor: 'rgba(0,0,0,0.14)',
                    borderColor: 'transparent',
                  }
                : {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderColor: theme.colors.border,
                  },
            ]}
          >
            <AppIcon
              name={icon as any}
              size={20}
              color={primary ? theme.colors.accentOn : theme.colors.accent}
            />
          </View>
          <View
            style={[
              heroStyles.arrowPill,
              primary
                ? { backgroundColor: 'rgba(0,0,0,0.14)' }
                : {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                  },
            ]}
          >
            <AppIcon
              name="arrow-right"
              size={13}
              color={
                primary ? theme.colors.accentOn : theme.colors.textSecondary
              }
            />
          </View>
        </View>

        <View style={heroStyles.textBlock}>
          <Text
            style={[
              typeScale.body,
              {
                color: primary
                  ? theme.colors.accentOn
                  : theme.colors.textPrimary,
                fontWeight: '700',
              },
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
          <Text
            style={[
              typeScale.caption,
              {
                color: primary
                  ? theme.colors.accentOn
                  : theme.colors.textSecondary,
                opacity: primary ? 0.85 : 1,
              },
            ]}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        </View>
      </Card>
    </Animated.View>
  );
}

// ─── Quick Shortcut Tool Card ────────────────────────────────
function QuickToolCard({
  icon,
  label,
  onPress,
  delay,
  theme,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  delay: number;
  theme: Theme;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(280)}>
      <Card
        variant="outlined"
        padding={12}
        onPress={() => {
          haptics.light();
          onPress();
        }}
        style={toolStyles.card}
      >
        <View
          style={[
            toolStyles.iconAura,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <AppIcon name={icon as any} size={18} color={theme.colors.accent} />
        </View>
        <Text
          style={[
            typeScale.micro,
            {
              color: theme.colors.textPrimary,
              fontWeight: '600',
              textAlign: 'center',
            },
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
      </Card>
    </Animated.View>
  );
}

// ─── Main Screen Component ───────────────────────────────────
export default function QuickActionsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 860;
  const isTablet = width >= 640 && width < 860;

  const { user } = useAuthStore();
  const userName = user?.displayName?.split(' ')[0] || 'Traveler';
  const quickAddRef = useRef<BottomSheetModal>(null);

  const contentWidth = isDesktop ? Math.min(width - 48, 1050) : width - 32;
  const heroColWidth = isDesktop
    ? Math.floor((contentWidth - 36) / 4)
    : Math.floor((contentWidth - 12) / 2);
  const toolColWidth = isDesktop
    ? Math.floor((contentWidth - 60) / 6)
    : isTablet
      ? Math.floor((contentWidth - 36) / 4)
      : Math.floor((contentWidth - 20) / 3);

  const closeMenu = () => {
    haptics.light();
    router.back();
  };

  const handleAction = (route: string) => {
    haptics.medium();
    router.push(route as any);
  };

  const handleScanReceipt = async () => {
    haptics.medium();
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      showConfirmDialog({
        title: 'Permission Required',
        message: 'Camera access is required to scan receipts.',
        confirmLabel: 'Settings',
        onConfirm: () => Linking.openSettings(),
      });
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets?.[0]) {
      router.push({
        pathname: '/(app)/receipts/confirm',
        params: { imageUri: result.assets[0].uri },
      } as any);
    }
  };

  const handleShare = async () => {
    haptics.medium();
    try {
      await Share.share({
        message:
          'Join me on Wakeru — the ultimate tool for splitting expenses & traveling together! ✈️',
      });
    } catch (error: any) {
      appAlert('Notice', error.message);
    }
  };

  const heroActions = [
    {
      icon: 'credit-card',
      title: 'Add Expense',
      subtitle: 'Log direct cost',
      primary: true,
      onPress: () => {
        haptics.medium();
        quickAddRef.current?.present();
      },
    },
    {
      icon: 'map',
      title: 'New Trip',
      subtitle: 'Plan expedition',
      onPress: () => handleAction('/create-trip'),
    },
    {
      icon: 'camera',
      title: 'Scan Receipt',
      subtitle: 'Auto-extract items',
      onPress: handleScanReceipt,
    },
    {
      icon: 'check-circle',
      title: 'Settle Balances',
      subtitle: 'Clear IOUs',
      onPress: () => handleAction('/(app)/settlements'),
    },
  ];

  const tools = [
    {
      icon: 'user-plus',
      label: 'Join Trip',
      onPress: () => handleAction('/(app)/trips/join'),
    },
    {
      icon: 'zap',
      label: 'UPI Settle',
      onPress: () => handleAction('/(app)/settlements'),
    },
    {
      icon: 'share-2',
      label: 'Share App',
      onPress: handleShare,
    },
    {
      icon: 'bar-chart-2',
      label: 'Analytics',
      onPress: () => handleAction('/(app)/analytics'),
    },
    {
      icon: 'users',
      label: 'Companions',
      onPress: () => handleAction('/(app)/friends'),
    },
    {
      icon: 'settings',
      label: 'Preferences',
      onPress: () => handleAction('/(app)/privacy'),
    },
  ];

  return (
    <View style={styles.root}>
      <GlobalBackground>
        <View style={styles.container}>
          {/* Backdrop Dismiss Trigger */}
          <Pressable style={StyleSheet.absoluteFill} onPress={closeMenu} />

          {/* Modal Centered Wrapper */}
          <View
            style={[
              styles.contentWrapper,
              isDesktop && styles.desktopContentWrapper,
              {
                paddingTop: insets.top + 20,
                paddingBottom: insets.bottom + 40,
              },
            ]}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[
                styles.scrollBody,
                { paddingBottom: insets.bottom + 60 },
              ]}
            >
              {/* Header Greeting & Close Pill */}
              <View style={styles.headerRow}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      typeScale.title,
                      { color: theme.colors.textPrimary, fontWeight: '700' },
                    ]}
                  >
                    Hey {userName}
                  </Text>
                  <Text
                    style={[
                      typeScale.caption,
                      { color: theme.colors.textSecondary, marginTop: 2 },
                    ]}
                  >
                    What would you like to do?
                  </Text>
                </View>

                <Pressable
                  onPress={closeMenu}
                  style={[
                    styles.closeBtn,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                    },
                  ]}
                  hitSlop={8}
                >
                  <AppIcon
                    name="x"
                    size={18}
                    color={theme.colors.textPrimary}
                  />
                </Pressable>
              </View>

              {/* ── BENTO HERO QUICK ACTIONS ── */}
              <Text
                style={[
                  styles.sectionLabel,
                  { color: theme.colors.textTertiary },
                ]}
              >
                PRIMARY ACTIONS
              </Text>

              <View style={styles.heroGrid}>
                {heroActions.map((action, idx) => (
                  <View key={action.title} style={{ width: heroColWidth }}>
                    <HeroActionCard {...action} delay={40 + idx * 30} />
                  </View>
                ))}
              </View>

              {/* ── BENTO UTILITY SHORTCUTS ── */}
              <Text
                style={[
                  styles.sectionLabel,
                  {
                    color: theme.colors.textTertiary,
                    marginTop: 24,
                  },
                ]}
              >
                TOOLS & EXPLORATION
              </Text>

              <View style={styles.toolsGrid}>
                {tools.map((tool, idx) => (
                  <View key={tool.label} style={{ width: toolColWidth }}>
                    <QuickToolCard
                      {...tool}
                      delay={120 + idx * 25}
                      theme={theme}
                    />
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>

          <QuickAddBottomSheet ref={quickAddRef} />
        </View>
      </GlobalBackground>
    </View>
  );
}

// ─── STYLES ──────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1 },
  contentWrapper: {
    flex: 1,
    paddingHorizontal: 16,
  },
  desktopContentWrapper: {
    maxWidth: 1100,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: 24,
  },
  scrollBody: {
    paddingBottom: 40,
  },

  // Header
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },

  sectionLabel: {
    ...typeScale.micro,
    fontWeight: '700',
    letterSpacing: 1.0,
    marginBottom: 12,
    paddingLeft: 2,
  },

  // Hero Grid (2 columns on mobile, 4 on desktop)
  heroGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },

  // Tools Grid (3 columns on mobile, 6 on desktop)
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 2,
  },
});

const heroStyles = StyleSheet.create({
  card: {
    height: 124,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowPill: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    gap: 2,
  },
});

const toolStyles = StyleSheet.create({
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 92,
  },
  iconAura: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
