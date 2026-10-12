// src/components/ui/InteractiveWrapper.tsx
import React, { useState } from 'react';
import { View, Pressable, ViewStyle, StyleProp, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

interface InteractiveWrapperProps {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  hoverElevation?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function InteractiveWrapper({
  children,
  onPress,
  disabled = false,
  style,
  hoverElevation = true,
}: InteractiveWrapperProps) {
  const scale = useSharedValue(1);
  const [isHovered, setIsHovered] = useState(false);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (!onPress) {
    return <View style={style}>{children}</View>;
  }

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const webHoverStyle: ViewStyle =
    Platform.OS === 'web' && hoverElevation && isHovered
      ? {
          transform: [{ translateY: -2 }],
        }
      : {};

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onHoverIn={Platform.OS === 'web' ? () => setIsHovered(true) : undefined}
      onHoverOut={Platform.OS === 'web' ? () => setIsHovered(false) : undefined}
      disabled={disabled}
      style={[animatedStyle, webHoverStyle, style]}
    >
      {children}
    </AnimatedPressable>
  );
}
