import React from 'react';
import { View, Text, StyleSheet, Platform, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers/ThemeProvider';
import { ModeSwitch } from './ModeSwitch';

export interface BusinessShellHeaderProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}

/**
 * Pure AMOLED Dark / Pure Light top bar for Business Mode tab roots,
 * anchoring the [ Traveler | Business ] ModeSwitch consistently at the top.
 */
export function BusinessShellHeader({
  title,
  subtitle = 'Business Mode',
  rightSlot,
}: BusinessShellHeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const topPad =
    Platform.OS === 'web'
      ? 16
      : Math.max(
          insets.top,
          Platform.OS === 'android' ? (StatusBar.currentHeight ?? 32) : 20,
        ) + 8;

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingTop: topPad,
          backgroundColor: theme.colors.background,
          borderBottomColor: theme.colors.border,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text
            style={[styles.overline, { color: theme.colors.businessAccent }]}
            numberOfLines={1}
          >
            {subtitle.toUpperCase()}
          </Text>
          <Text
            style={[styles.title, { color: theme.colors.textPrimary }]}
            numberOfLines={1}
          >
            {title}
          </Text>
        </View>

        <View style={styles.actionsRow}>
          {rightSlot}
          <ModeSwitch compact />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  overline: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginTop: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
