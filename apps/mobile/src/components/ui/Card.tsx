import React from 'react';
import { View, Pressable, ViewStyle, StyleProp } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  useReducedMotion,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../providers/ThemeProvider';
import { motion, radius, layout, useShellMode } from '@tripsplit/design-system';
import { CardSheenOverlay, resolveCardSurfaceStyle } from './cardSurface';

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
  const shellMode = useShellMode();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isElevatedSurface = variant === 'elevated';
  const { surfaceStyle, sheenColors } = resolveCardSurfaceStyle({
    theme,
    shellMode,
    isElevated: isElevatedSurface,
    forceGlass: variant === 'glass',
  });

  const baseStyle: ViewStyle = {
    ...surfaceStyle,
    borderRadius: radius.card,
    padding,
    overflow: 'hidden',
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
        <CardSheenOverlay colors={sheenColors} />
        {children}
      </AnimatedPressable>
    );
  }

  return (
    <View style={[baseStyle, style]}>
      <CardSheenOverlay colors={sheenColors} />
      {children}
    </View>
  );
}
