import React, { useState } from 'react';
import {
  TextInput,
  TextInputProps,
  View,
  Text,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { radius, typeScale, resolveFontStyle } from '@tripsplit/design-system';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
  success?: boolean;
}

export function Input({
  label,
  error,
  leftIcon,
  rightIcon,
  containerStyle,
  disabled = false,
  success = false,
  onFocus,
  onBlur,
  style,
  ...props
}: InputProps) {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const backgroundColor = theme.isDark
    ? theme.colors.surfaceElevated
    : theme.colors.surfaceMuted;

  const borderColor = error
    ? theme.colors.negative
    : isFocused
      ? theme.colors.accent
      : success
        ? theme.colors.positive
        : theme.colors.border;

  return (
    <View style={[{ width: '100%' }, containerStyle]}>
      {label ? (
        <Text
          style={[
            typeScale.caption,
            resolveFontStyle(
              theme.typography.fontFamily.preset ?? 'system',
              'sans',
              '600',
            ),
            {
              color: error ? theme.colors.negative : theme.colors.textSecondary,
              marginBottom: 8,
            },
          ]}
        >
          {label}
        </Text>
      ) : null}

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 50,
          paddingHorizontal: 14,
          borderRadius: radius.input,
          backgroundColor,
          borderWidth: isFocused || error ? 1.5 : 1,
          borderColor,
          opacity: disabled ? 0.55 : 1,
          gap: 10,
        }}
      >
        {leftIcon}
        <TextInput
          editable={!disabled}
          onFocus={e => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          placeholderTextColor={theme.colors.textTertiary}
          selectionColor={theme.colors.accent}
          keyboardAppearance={theme.isDark ? 'dark' : 'light'}
          style={[
            typeScale.body,
            resolveFontStyle(
              theme.typography.fontFamily.preset ?? 'system',
              'sans',
              '400',
            ),
            {
              flex: 1,
              color: theme.colors.textPrimary,
              paddingVertical: 12,
            },
            style,
          ]}
          {...props}
        />
        {rightIcon}
      </View>

      {error ? (
        <Text
          style={[
            typeScale.caption,
            { color: theme.colors.negative, marginTop: 6 },
          ]}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}
