import React from 'react';
import { Pressable, Text, View, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { radius, typeScale, resolveFontStyle } from '@tripsplit/design-system';
import { haptics } from '../../utils/haptics';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  leftIcon?: React.ReactNode;
  tone?: 'neutral' | 'positive' | 'negative' | 'warning' | 'accent';
  style?: StyleProp<ViewStyle>;
}

export function Chip({
  label,
  selected = false,
  onPress,
  leftIcon,
  tone = 'neutral',
  style,
}: ChipProps) {
  const theme = useTheme();

  const backgroundColor = selected
    ? theme.colors.accent
    : theme.isDark
      ? theme.colors.surfaceElevated
      : theme.colors.surfaceMuted;

  const borderColor = selected ? theme.colors.accent : theme.colors.border;

  const textColor = selected
    ? theme.colors.accentOn
    : tone === 'positive'
      ? theme.colors.positive
      : tone === 'negative'
        ? theme.colors.negative
        : tone === 'warning'
          ? theme.colors.warning
          : tone === 'accent'
            ? theme.colors.accent
            : theme.colors.textSecondary;

  const content = (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          paddingHorizontal: 12,
          paddingVertical: 8,
          minHeight: 36,
          borderRadius: radius.chip,
          backgroundColor,
          borderWidth: 1,
          borderColor,
        },
        style,
      ]}
    >
      {leftIcon}
      <Text
        numberOfLines={1}
        style={[
          typeScale.caption,
          resolveFontStyle(
            theme.typography.fontFamily.preset ?? 'system',
            'sans',
            '600',
          ),
          { color: textColor },
        ]}
      >
        {label}
      </Text>
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={() => {
        haptics.light();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      {content}
    </Pressable>
  );
}
