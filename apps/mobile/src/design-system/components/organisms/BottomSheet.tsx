/**
 * BottomSheet Component
 * Slide-up panel from bottom of screen
 */

import React, { ReactNode, useEffect, useCallback } from 'react';
import {
  Modal,
  View,
  Pressable,
  ViewStyle,
  StyleProp,
  Dimensions,
  StyleSheet,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useTheme } from '../../hooks/useTheme';
import { RADIUS, SPACING } from '../../tokens/tokens';
import Box from '../primitives/Box';
import Text from '../primitives/Text';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  height?: number | string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const SCREEN_HEIGHT = Dimensions.get('window').height;

export const BottomSheet: React.FC<BottomSheetProps> = ({
  visible,
  onClose,
  children,
  title,
  height = '60%',
  style,
  testID,
}) => {
  const { colors } = useTheme();

  const bottomSheetHeight =
    typeof height === 'number'
      ? height
      : (parseFloat(height as string) / 100) * SCREEN_HEIGHT;

  const translateY = useSharedValue(SCREEN_HEIGHT);
  const backdropOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, { stiffness: 300, damping: 28 });
      backdropOpacity.value = withTiming(1, { duration: 200 });
    } else {
      translateY.value = SCREEN_HEIGHT;
      backdropOpacity.value = 0;
    }
  }, [visible]);

  const handleClose = useCallback(() => {
    backdropOpacity.value = withTiming(0, { duration: 180 });
    translateY.value = withSpring(
      SCREEN_HEIGHT,
      { stiffness: 300, damping: 28 },
      () => {
        runOnJS(onClose)();
      },
    );
  }, [onClose]);

  const panGesture = Gesture.Pan()
    .activeOffsetY([-6, 6])
    .failOffsetX([-25, 25])
    .onUpdate(e => {
      if (e.translationY > 0) {
        translateY.value = e.translationY;
      } else {
        translateY.value = e.translationY * 0.15;
      }
    })
    .onEnd(e => {
      if (e.translationY > 90 || e.velocityY > 400) {
        runOnJS(handleClose)();
      } else {
        translateY.value = withSpring(0, { stiffness: 320, damping: 28 });
      }
    });

  const animatedSheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const animatedBackdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const containerStyle: ViewStyle = {
    flex: 1,
    justifyContent: 'flex-end',
  };

  const sheetStyle: ViewStyle = {
    backgroundColor: colors.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    height: bottomSheetHeight,
    paddingTop: SPACING.xs,
    paddingHorizontal: SPACING.lg,
  };

  const handleStyle: ViewStyle = {
    width: 48,
    height: 5,
    backgroundColor: colors.border,
    borderRadius: RADIUS.full,
    alignSelf: 'center',
    marginBottom: SPACING.sm,
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={containerStyle} testID={testID}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
            animatedBackdropStyle,
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
        </Animated.View>

        <Animated.View style={[sheetStyle, style, animatedSheetStyle]}>
          <GestureDetector gesture={panGesture}>
            <View
              collapsable={false}
              style={{
                width: '100%',
                alignItems: 'center',
                paddingTop: 8,
                paddingBottom: 6,
              }}
            >
              <View style={handleStyle} />
              {title && (
                <Box marginBottom="sm" width="100%">
                  <Text variant="headingSmall">{title}</Text>
                </Box>
              )}
            </View>
          </GestureDetector>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
};

export default BottomSheet;
