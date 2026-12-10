import React, {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BackHandler,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetModalProps,
} from '@gorhom/bottom-sheet';

import { useTheme } from '../../providers/ThemeProvider';
import AppIcon from '../common/AppIcon';
import { Typography } from './Typography';

export interface AppBottomSheetProps extends Partial<
  Omit<BottomSheetModalProps, 'children' | 'snapPoints'>
> {
  children: React.ReactNode;
  /** Declarative visibility toggle. Omit when driving imperatively via ref. */
  visible?: boolean;
  onClose?: () => void;
  title?: string;
  subtitle?: string;
  snapPoints?: Array<string | number>;
  enableDynamicSizing?: boolean;
  showBackdrop?: boolean;
  enablePanDownToClose?: boolean;
  scrollable?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  footer?: React.ReactNode;
  testID?: string;
}

export type BottomSheetProps = AppBottomSheetProps;
export type BottomSheetHandle = BottomSheetModal;

const SHEET_ANIM_MS = 240;

function resolveSnapHeight(
  snapPoint: string | number | undefined,
  windowHeight: number,
): number {
  if (typeof snapPoint === 'number') {
    return Math.min(windowHeight * 0.94, Math.max(220, snapPoint));
  }
  if (typeof snapPoint === 'string' && snapPoint.endsWith('%')) {
    const pct = parseFloat(snapPoint) / 100;
    if (Number.isFinite(pct) && pct > 0) {
      return Math.min(windowHeight * 0.94, Math.max(220, windowHeight * pct));
    }
  }
  return Math.round(windowHeight * 0.65);
}

/**
 * Shared solid BottomSheet supporting both declarative (`visible` / `onClose`)
 * and imperative (`ref`) BottomSheetModal usage.
 * Solid theme surface, 22px top radius, 1px hairline border, overlay scrim,
 * drag handle, swipe down to dismiss, 240ms animation, keyboard avoiding,
 * safe-area bottom inset, and Android hardware back trap.
 */
export const BottomSheet = forwardRef<BottomSheetModal, AppBottomSheetProps>(
  (
    {
      children,
      visible,
      onClose,
      title,
      subtitle,
      snapPoints: userSnapPoints = ['62%', '90%'],
      enableDynamicSizing = false,
      showBackdrop = true,
      enablePanDownToClose = true,
      scrollable = false,
      contentStyle,
      footer,
      testID = 'bottom-sheet',
      ...gorhomProps
    },
    ref,
  ) => {
    const theme = useTheme();
    const insets = useSafeAreaInsets();
    const reducedMotion = useReducedMotion();

    // ─── Declarative Modal Sheet Mode (visible !== undefined) ─────────
    const isDeclarative = typeof visible === 'boolean';
    const [rendered, setRendered] = useState(Boolean(visible));
    const renderedRef = useRef(Boolean(visible));
    const animSeqRef = useRef(0);
    const animatedOpenSeqRef = useRef(0);
    const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [snapIndex, setSnapIndex] = useState(0);
    const windowHeight = Dimensions.get('window').height;

    const currentMaxHeight = useMemo(
      () =>
        resolveSnapHeight(
          userSnapPoints[snapIndex] ?? userSnapPoints[0],
          windowHeight,
        ),
      [snapIndex, userSnapPoints, windowHeight],
    );

    const translateY = useSharedValue(
      Boolean(visible)
        ? reducedMotion
          ? 0
          : Math.min(360, windowHeight)
        : windowHeight,
    );
    const backdropOpacity = useSharedValue(
      Boolean(visible) && reducedMotion ? 1 : 0,
    );

    const requestClose = useCallback(() => {
      onClose?.();
    }, [onClose]);

    const runOpenAnimation = useCallback(
      (seq: number) => {
        if (animSeqRef.current !== seq || animatedOpenSeqRef.current === seq) {
          return;
        }
        animatedOpenSeqRef.current = seq;
        const dur = reducedMotion ? 0 : SHEET_ANIM_MS;
        if (dur === 0) {
          translateY.value = 0;
          backdropOpacity.value = 1;
          return;
        }
        translateY.value = withTiming(0, {
          duration: dur,
          easing: Easing.out(Easing.cubic),
        });
        backdropOpacity.value = withTiming(1, {
          duration: dur,
          easing: Easing.out(Easing.cubic),
        });
      },
      [reducedMotion, translateY, backdropOpacity],
    );

    const finalizeClose = useCallback((seq: number) => {
      if (animSeqRef.current !== seq) return;
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      renderedRef.current = false;
      setRendered(false);
    }, []);

    useEffect(() => {
      return () => {
        if (closeTimerRef.current) {
          clearTimeout(closeTimerRef.current);
          closeTimerRef.current = null;
        }
      };
    }, []);

    useEffect(() => {
      if (!isDeclarative) return;
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      if (visible) {
        const seq = ++animSeqRef.current;
        setSnapIndex(0);
        if (!renderedRef.current) {
          translateY.value = reducedMotion ? 0 : Math.min(360, windowHeight);
          backdropOpacity.value = reducedMotion ? 1 : 0;
          renderedRef.current = true;
          setRendered(true);
        }
        const rafId = requestAnimationFrame(() => {
          runOpenAnimation(seq);
        });
        return () => cancelAnimationFrame(rafId);
      } else if (renderedRef.current) {
        const seq = ++animSeqRef.current;
        const closeDur = reducedMotion ? 0 : 180;
        if (closeDur === 0) {
          translateY.value = windowHeight;
          backdropOpacity.value = 0;
          finalizeClose(seq);
          return;
        }
        backdropOpacity.value = withTiming(0, { duration: closeDur });
        translateY.value = withTiming(
          windowHeight,
          { duration: closeDur, easing: Easing.in(Easing.cubic) },
          finished => {
            if (finished) {
              runOnJS(finalizeClose)(seq);
            }
          },
        );
        closeTimerRef.current = setTimeout(() => {
          finalizeClose(seq);
        }, closeDur + 80);
      }
    }, [
      isDeclarative,
      visible,
      reducedMotion,
      windowHeight,
      translateY,
      backdropOpacity,
      runOpenAnimation,
      finalizeClose,
    ]);

    useEffect(() => {
      if (!isDeclarative || !visible) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        requestClose();
        return true;
      });
      return () => sub.remove();
    }, [isDeclarative, visible, requestClose]);

    const panResponder = useRef(
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          enablePanDownToClose &&
          Math.abs(gesture.dy) > 6 &&
          Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderMove: (_, gesture) => {
          if (gesture.dy > 0) {
            translateY.value = gesture.dy;
          }
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy > 90 || gesture.vy > 0.85) {
            requestClose();
          } else if (gesture.dy < -45 && userSnapPoints.length > 1) {
            setSnapIndex(prev => Math.min(prev + 1, userSnapPoints.length - 1));
            translateY.value = withTiming(0, { duration: 200 });
          } else {
            translateY.value = withTiming(0, { duration: 200 });
          }
        },
      }),
    ).current;

    const sheetAnimatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: Math.max(0, translateY.value) }],
    }));

    const backdropAnimatedStyle = useAnimatedStyle(() => ({
      opacity: backdropOpacity.value,
    }));

    // ─── Imperative @gorhom/bottom-sheet Mode (ref) ───────────────────
    const [gorhomOpen, setGorhomOpen] = useState(false);

    useEffect(() => {
      if (isDeclarative || !gorhomOpen) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        const currentRef = (ref as any)?.current;
        if (currentRef?.dismiss) {
          currentRef.dismiss();
          return true;
        }
        return false;
      });
      return () => sub.remove();
    }, [isDeclarative, gorhomOpen, ref]);

    const renderGorhomBackdrop = useCallback(
      (backdropProps: any) =>
        showBackdrop ? (
          <BottomSheetBackdrop
            {...backdropProps}
            disappearsOnIndex={-1}
            appearsOnIndex={0}
            opacity={theme.isDark ? 0.72 : 0.42}
          />
        ) : null,
      [showBackdrop, theme.isDark],
    );

    if (isDeclarative) {
      if (!rendered) return null;

      return (
        <Modal
          visible={rendered}
          transparent
          animationType="none"
          statusBarTranslucent
          onRequestClose={requestClose}
        >
          <KeyboardAvoidingView
            style={styles.modalRoot}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            {showBackdrop ? (
              <Animated.View
                style={[
                  styles.backdrop,
                  { backgroundColor: theme.colors.overlay },
                  backdropAnimatedStyle,
                ]}
              >
                <Pressable
                  style={StyleSheet.absoluteFill}
                  onPress={requestClose}
                  accessibilityRole="button"
                  accessibilityLabel="Dismiss bottom sheet"
                />
              </Animated.View>
            ) : null}

            <Animated.View
              onLayout={() => {
                if (visible) {
                  runOpenAnimation(animSeqRef.current);
                }
              }}
              style={[
                styles.sheetPanel,
                {
                  maxHeight: currentMaxHeight,
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  paddingBottom: Math.max(insets.bottom, 16),
                },
                sheetAnimatedStyle,
                contentStyle,
              ]}
              accessibilityViewIsModal
              testID={testID}
            >
              {/* Drag handle + optional header */}
              <View {...panResponder.panHandlers}>
                <Pressable
                  onPress={() => {
                    if (userSnapPoints.length > 1) {
                      setSnapIndex(prev => (prev + 1) % userSnapPoints.length);
                    }
                  }}
                  style={styles.handleZone}
                  accessibilityLabel="Sheet drag handle"
                >
                  <View
                    style={[
                      styles.handleBar,
                      { backgroundColor: theme.colors.borderStrong },
                    ]}
                  />
                </Pressable>

                {title || onClose ? (
                  <View
                    style={[
                      styles.header,
                      { borderBottomColor: theme.colors.border },
                    ]}
                  >
                    <View style={styles.headerTextWrap}>
                      {title ? (
                        <Typography
                          variant="subtitle"
                          weight="bold"
                          color="textPrimary"
                          numberOfLines={1}
                        >
                          {title}
                        </Typography>
                      ) : null}
                      {subtitle ? (
                        <Typography
                          variant="caption"
                          color="textSecondary"
                          numberOfLines={2}
                          style={styles.subtitle}
                        >
                          {subtitle}
                        </Typography>
                      ) : null}
                    </View>
                    {onClose ? (
                      <Pressable
                        onPress={requestClose}
                        style={({ pressed }) => [
                          styles.closeBtn,
                          {
                            backgroundColor: theme.colors.surfaceElevated,
                            borderColor: theme.colors.border,
                          },
                          pressed && { opacity: 0.7 },
                        ]}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel="Close"
                        testID={`${testID}-close-btn`}
                      >
                        <AppIcon
                          name="x"
                          size={18}
                          color={theme.colors.textSecondary}
                        />
                      </Pressable>
                    ) : null}
                  </View>
                ) : null}
              </View>

              {scrollable ? (
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.scrollBody}
                >
                  {children}
                </ScrollView>
              ) : (
                <View style={styles.body}>{children}</View>
              )}

              {footer ? (
                <View
                  style={[
                    styles.footer,
                    { borderTopColor: theme.colors.border },
                  ]}
                >
                  {footer}
                </View>
              ) : null}
            </Animated.View>
          </KeyboardAvoidingView>
        </Modal>
      );
    }

    return (
      <BottomSheetModal
        ref={ref}
        enablePanDownToClose={enablePanDownToClose}
        backdropComponent={renderGorhomBackdrop}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        onChange={(index, position, type) => {
          setGorhomOpen(index >= 0);
          gorhomProps.onChange?.(index, position, type);
        }}
        backgroundStyle={{
          backgroundColor: theme.colors.surface,
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          borderWidth: 1,
          borderColor: theme.colors.border,
        }}
        handleIndicatorStyle={{
          backgroundColor: theme.colors.borderStrong,
          width: 44,
          height: 4,
          borderRadius: 2,
        }}
        enableDynamicSizing={enableDynamicSizing}
        snapPoints={
          enableDynamicSizing
            ? undefined
            : (userSnapPoints as Array<string | number>)
        }
        {...gorhomProps}
      >
        <View
          style={[
            styles.contentContainer,
            { paddingBottom: Math.max(insets.bottom, 12) },
          ]}
        >
          {children}
        </View>
      </BottomSheetModal>
    );
  },
);

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  sheetPanel: {
    width: '100%',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: 'hidden',
  },
  handleZone: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
    paddingBottom: 6,
  },
  handleBar: {
    width: 42,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  headerTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  subtitle: {
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flexShrink: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
  },
});

export default BottomSheet;
