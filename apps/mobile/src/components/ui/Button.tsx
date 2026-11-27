import React from 'react';
import {
  Pressable,
  PressableProps,
  ActivityIndicator,
  View,
  Text,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../providers/ThemeProvider';
import {
  radius,
  layout,
  motion,
  typeScale,
  resolveFontStyle,
} from '@tripsplit/design-system';
import { haptics } from '../../utils/haptics';

export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  title: string;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  color?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  variant = 'primary',
  size = 'lg',
  title,
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  style,
  onPress,
  onPressIn,
  onPressOut,
  ...props
}: ButtonProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const isDisabled = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const height =
    size === 'sm' ? 44 : size === 'md' ? 48 : layout.primaryButtonHeight;

  const isDestructive = variant === 'destructive' || variant === 'danger';

  const backgroundColor = isDisabled
    ? theme.isDark
      ? theme.colors.surfaceElevated
      : theme.colors.surfaceMuted
    : variant === 'primary'
      ? theme.colors.accent
      : variant === 'secondary' || variant === 'outline'
        ? theme.colors.surfaceElevated
        : isDestructive
          ? theme.colors.negative
          : 'transparent';

  const borderWidth =
    variant === 'secondary' || variant === 'outline' || isDisabled ? 1 : 0;

  const borderColor = isDisabled
    ? theme.colors.border
    : variant === 'secondary' || variant === 'outline'
      ? theme.colors.borderStrong
      : 'transparent';

  const textColor = isDisabled
    ? theme.colors.textTertiary
    : variant === 'primary'
      ? theme.colors.accentOn
      : isDestructive
        ? '#FFFFFF'
        : variant === 'ghost'
          ? theme.colors.accent
          : theme.colors.textPrimary;

  return (
    <AnimatedPressable
      onPress={e => {
        if (isDisabled) return;
        haptics.light();
        onPress?.(e);
      }}
      onPressIn={e => {
        if (!isDisabled && !reducedMotion) {
          scale.value = withTiming(motion.pressScale, {
            duration: motion.durationFast,
          });
        }
        onPressIn?.(e);
      }}
      onPressOut={e => {
        if (!reducedMotion) {
          scale.value = withTiming(1, { duration: motion.durationFast });
        }
        onPressOut?.(e);
      }}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        {
          height,
          minWidth: layout.minTouchTarget,
          paddingHorizontal: size === 'sm' ? 16 : 20,
          borderRadius: radius.button,
          backgroundColor,
          borderWidth,
          borderColor,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          width: fullWidth ? '100%' : undefined,
        },
        animatedStyle,
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <>
          {leftIcon ? <View>{leftIcon}</View> : null}
          <Text
            numberOfLines={1}
            style={[
              size === 'sm' ? typeScale.caption : typeScale.body,
              {
                ...resolveFontStyle(
                  theme.typography.fontFamily.preset ?? 'system',
                  'sans',
                  '600',
                ),
                color: textColor,
              },
            ]}
          >
            {title}
          </Text>
          {rightIcon ? <View>{rightIcon}</View> : null}
        </>
      )}
    </AnimatedPressable>
  );
}
