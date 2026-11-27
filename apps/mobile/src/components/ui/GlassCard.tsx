import React from 'react';
import { View, Pressable, ViewStyle, StyleProp } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../providers/ThemeProvider';
import { elevation, motion, radius, layout } from '@tripsplit/design-system';

export type GlassCardVariant = 'subtle' | 'medium' | 'prominent' | 'soft';
export type GlassCardPadding = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: GlassCardVariant;
  padding?: GlassCardPadding;
  intensity?: number;
  warm?: boolean;
  pressable?: boolean;
  softMode?: boolean;
  solid?: boolean;
  onPress?: () => void;
  [key: string]: any;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const PADDING_MAP: Record<GlassCardPadding, number> = {
  none: 0,
  xs: 8,
  sm: 12,
  md: layout.cardPadding,
  lg: layout.cardPaddingLg,
  xl: 24,
};

/**
 * Refactored to solid surface + 1px hairline border (no blur haze or dusty translucent fills).
 * Preserves GlassCard API so existing screens migrate cleanly.
 */
export function GlassCard({
  children,
  style,
  variant = 'medium',
  padding = 'md',
  pressable = false,
  onPress,
  ...restProps
}: GlassCardProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isElevated = variant === 'prominent';
  const cardStyle: ViewStyle = {
    backgroundColor: isElevated
      ? theme.colors.surfaceElevated
      : theme.colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: PADDING_MAP[padding],
    overflow: 'hidden',
    ...(theme.isDark ? elevation.dark.none : elevation.light.card),
  };

  if (onPress || pressable) {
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
        style={[cardStyle, style, animatedStyle]}
        {...restProps}
      >
        {children}
      </AnimatedPressable>
    );
  }

  return (
    <View style={[cardStyle, style]} {...restProps}>
      {children}
    </View>
  );
}
