import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { router } from 'expo-router';
import { pureDarkColors, pureLightColors } from '@tripsplit/design-system';
import { useTheme } from '../../providers/ThemeProvider';
import { useModeFlip } from './ModeSwitchContext';
import AppIcon from '../common/AppIcon';
import { haptics } from '../../utils/haptics';
import { usePlatformFlags } from '../../hooks/usePlatformFlags';

export interface ModeSwitchProps {
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Prominent top-bar [ Traveler | Business ] toggle with 3D flip transition,
 * or "Become a Host / Partner" pill when the account does not hold a vendor role yet.
 */
export function ModeSwitch({ compact = false, style }: ModeSwitchProps) {
  const theme = useTheme();
  const { marketplaceEnabled } = usePlatformFlags();
  const { activeMode, hasVendorRole, isFlipping, switchModeWithFlip } =
    useModeFlip();

  if (!marketplaceEnabled) {
    return null;
  }

  if (!hasVendorRole) {
    return (
      <Pressable
        onPress={() => {
          haptics.light();
          router.push('/(app)/vendor' as any);
        }}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel="Become a host or partner"
        style={({ pressed }) => [
          styles.partnerCta,
          compact && styles.partnerCtaCompact,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.borderStrong,
          },
          pressed && { opacity: 0.78 },
          style,
        ]}
      >
        <View
          style={[
            styles.partnerDot,
            { backgroundColor: theme.colors.businessAccent },
          ]}
        />
        <Text
          style={[styles.partnerCtaText, { color: theme.colors.textPrimary }]}
          numberOfLines={1}
        >
          {compact ? 'Become Partner' : 'Become a Host / Partner'}
        </Text>
        <AppIcon
          name="chevron-right"
          size={13}
          color={theme.colors.textSecondary}
        />
      </Pressable>
    );
  }

  const travelerColors = theme.isDark ? pureDarkColors : pureLightColors;
  const travelerActiveBg = travelerColors.accent;
  const travelerActiveFg = travelerColors.accentOn;
  const businessActiveBg = theme.colors.businessAccent;
  const businessActiveFg = theme.colors.businessAccentOn;

  const isTraveler = activeMode === 'customer';
  const isBusiness = activeMode === 'vendor';

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.track,
        compact && styles.trackCompact,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
        style,
      ]}
    >
      <Pressable
        disabled={isFlipping}
        onPress={() => switchModeWithFlip('customer')}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 2 }}
        accessibilityRole="tab"
        accessibilityState={{ selected: isTraveler }}
        accessibilityLabel="Traveler Mode"
        style={({ pressed }) => [
          styles.segment,
          compact && styles.segmentCompact,
          isTraveler && { backgroundColor: travelerActiveBg },
          pressed && !isTraveler && { opacity: 0.72 },
        ]}
      >
        <AppIcon
          name="compass"
          size={compact ? 12 : 13}
          color={isTraveler ? travelerActiveFg : theme.colors.textSecondary}
        />
        <Text
          style={[
            styles.segmentText,
            compact && styles.segmentTextCompact,
            {
              color: isTraveler ? travelerActiveFg : theme.colors.textSecondary,
            },
          ]}
          numberOfLines={1}
        >
          Traveler
        </Text>
      </Pressable>

      <Pressable
        disabled={isFlipping}
        onPress={() => switchModeWithFlip('vendor')}
        hitSlop={{ top: 6, bottom: 6, left: 2, right: 6 }}
        accessibilityRole="tab"
        accessibilityState={{ selected: isBusiness }}
        accessibilityLabel="Business Mode"
        style={({ pressed }) => [
          styles.segment,
          compact && styles.segmentCompact,
          isBusiness && { backgroundColor: businessActiveBg },
          pressed && !isBusiness && { opacity: 0.72 },
        ]}
      >
        <AppIcon
          name="business"
          size={compact ? 12 : 13}
          color={isBusiness ? businessActiveFg : theme.colors.textSecondary}
        />
        <Text
          style={[
            styles.segmentText,
            compact && styles.segmentTextCompact,
            {
              color: isBusiness ? businessActiveFg : theme.colors.textSecondary,
            },
          ]}
          numberOfLines={1}
        >
          Business
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    padding: 3,
    gap: 3,
    minHeight: 40,
  },
  trackCompact: {
    minHeight: 36,
    padding: 2,
  },
  segment: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    minHeight: 32,
  },
  segmentCompact: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    minHeight: 30,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '700',
  },
  segmentTextCompact: {
    fontSize: 11,
  },
  partnerCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 38,
  },
  partnerCtaCompact: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    minHeight: 34,
  },
  partnerDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  partnerCtaText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
