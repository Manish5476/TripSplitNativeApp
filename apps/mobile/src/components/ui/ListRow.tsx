import React from 'react';
import { View, Text, Pressable, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { typeScale } from '@tripsplit/design-system';
import AppIcon from '../common/AppIcon';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  leftIcon?: string;
  leftIconColor?: string;
  leftElement?: React.ReactNode;
  rightText?: string;
  rightElement?: React.ReactNode;
  showChevron?: boolean;
  showDivider?: boolean;
  destructive?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ListRow({
  title,
  subtitle,
  leftIcon,
  leftIconColor,
  leftElement,
  rightText,
  rightElement,
  showChevron = false,
  showDivider = false,
  destructive = false,
  onPress,
  style,
}: ListRowProps) {
  const theme = useTheme();
  const titleColor = destructive
    ? theme.colors.negative
    : theme.colors.textPrimary;
  const iconColor =
    leftIconColor ||
    (destructive ? theme.colors.negative : theme.colors.accent);

  const row = (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 56,
          paddingVertical: 12,
          gap: 12,
          borderBottomWidth: showDivider ? 1 : 0,
          borderBottomColor: theme.colors.border,
        },
        style,
      ]}
    >
      {leftElement
        ? leftElement
        : leftIcon && (
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: theme.isDark
                  ? theme.colors.surfaceElevated
                  : theme.colors.surfaceMuted,
                borderWidth: 1,
                borderColor: theme.colors.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppIcon name={leftIcon} size={20} color={iconColor} />
            </View>
          )}

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          numberOfLines={1}
          style={[typeScale.body, { fontWeight: '500', color: titleColor }]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            numberOfLines={1}
            style={[
              typeScale.caption,
              { color: theme.colors.textSecondary, marginTop: 2 },
            ]}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      {rightElement}
      {rightText ? (
        <Text
          numberOfLines={1}
          style={[typeScale.caption, { color: theme.colors.textSecondary }]}
        >
          {rightText}
        </Text>
      ) : null}
      {showChevron && (
        <AppIcon
          name="chevron-right"
          size={18}
          color={theme.colors.textTertiary}
        />
      )}
    </View>
  );

  if (!onPress) return row;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
    >
      {row}
    </Pressable>
  );
}
