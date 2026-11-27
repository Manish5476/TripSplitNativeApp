import React from 'react';
import {
  Pressable,
  PressableProps,
  ActivityIndicator,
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
import { elevation, motion, typeScale } from '@tripsplit/design-system';
import { haptics } from '../../utils/haptics';

export interface FABProps extends Omit<PressableProps, 'style'> {
  icon: React.ReactNode;
  label?: string;
  loading?: boolean;
  disabled?: boolean;
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
  style?: StyleProp<ViewStyle>;
  color?: string;
  elevation?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function FAB({
  icon,
  label,
  loading = false,
  disabled = false,
  position = 'bottom-right',
  style,
  onPress,
  onPressIn,
  onPressOut,
  ...props
}: FABProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const isDisabled = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const positionStyle: ViewStyle =
    position === 'bottom-left'
      ? { position: 'absolute', bottom: 24, left: 20 }
      : position === 'bottom-center'
        ? { position: 'absolute', bottom: 24, alignSelf: 'center' }
        : { position: 'absolute', bottom: 24, right: 20 };

  return (
    <AnimatedPressable
      onPress={e => {
        if (isDisabled) return;
        haptics.medium();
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
      style={[
        positionStyle,
        {
          height: 56,
          minWidth: 56,
          paddingHorizontal: label ? 20 : 0,
          borderRadius: 28,
          backgroundColor: isDisabled
            ? theme.colors.surfaceElevated
            : theme.colors.accent,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 8,
          ...(theme.isDark ? elevation.dark.fab : elevation.light.fab),
        },
        animatedStyle,
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={theme.colors.accentOn} />
      ) : (
        <>
          {icon}
          {label ? (
            <Text
              style={[
                typeScale.body,
                { fontWeight: '600', color: theme.colors.accentOn },
              ]}
            >
              {label}
            </Text>
          ) : null}
        </>
      )}
    </AnimatedPressable>
  );
}
