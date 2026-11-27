import React from 'react';
import { View, Pressable, ViewStyle, StyleProp } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  useReducedMotion,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../providers/ThemeProvider';
import { elevation, motion, radius, layout } from '@tripsplit/design-system';

export type CardVariant = 'elevated' | 'outlined' | 'filled' | 'glass';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: CardVariant;
  padding?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Card({
  children,
  onPress,
  variant = 'outlined',
  padding = layout.cardPadding,
  style,
  accessibilityLabel,
}: CardProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isElevatedSurface = variant === 'elevated';
  const baseStyle: ViewStyle = {
    backgroundColor: isElevatedSurface
      ? theme.colors.surfaceElevated
      : theme.colors.surface,
    borderRadius: radius.card,
    padding,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...(theme.isDark
      ? elevation.dark.none
      : variant === 'elevated'
        ? elevation.light.card
        : elevation.light.none),
  };

  if (onPress) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => {
          if (!reducedMotion) {
            scale.value = withTiming(motion.pressScale, {
              duration: motion.durationFast,
            });
          }
        }}
        onPressOut={() => {
          if (!reducedMotion) {
            scale.value = withTiming(1, { duration: motion.durationFast });
          }
        }}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={[baseStyle, style, animatedStyle]}
      >
        {children}
      </AnimatedPressable>
    );
  }

  return <View style={[baseStyle, style]}>{children}</View>;
}
