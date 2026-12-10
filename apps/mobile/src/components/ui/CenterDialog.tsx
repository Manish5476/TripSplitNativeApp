import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '../../providers/ThemeProvider';
import AppIcon from '../common/AppIcon';
import { Button } from './Button';
import { Typography } from './Typography';
import type { Theme } from '../../theme';

export interface CenterDialogAction {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'destructive' | 'secondary' | 'danger';
  loading?: boolean;
  disabled?: boolean;
}

export interface CenterDialogProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  tone?: 'default' | 'warning' | 'destructive' | 'success';
  cancelable?: boolean;
  children?: React.ReactNode;
  primaryAction?: CenterDialogAction;
  secondaryAction?: {
    label: string;
    onPress: () => void;
    disabled?: boolean;
  };
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const ANIM_DURATION_MS = 220;

/**
 * Canonical confirmation and alert modal dialog.
 * Solid theme surface, 1px border, overlay token scrim, 220ms timing animation,
 * Android back button trap, primary action anchored at the bottom, and clear Cancel.
 */
export function CenterDialog({
  visible,
  onClose,
  title,
  description,
  tone = 'default',
  cancelable = true,
  children,
  primaryAction,
  secondaryAction,
  style,
  testID = 'center-dialog',
}: CenterDialogProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [rendered, setRendered] = useState(visible);
  const renderedRef = useRef(visible);
  const seqRef = useRef(0);
  const openSeqRef = useRef(0);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const backdropOpacity = useSharedValue(visible && reducedMotion ? 1 : 0);
  const cardOpacity = useSharedValue(visible && reducedMotion ? 1 : 0);
  const cardScale = useSharedValue(visible && reducedMotion ? 1 : 0.95);

  const runOpenAnimation = React.useCallback(
    (seq: number) => {
      if (seqRef.current !== seq || openSeqRef.current === seq) return;
      openSeqRef.current = seq;
      const duration = reducedMotion ? 0 : ANIM_DURATION_MS;
      if (duration === 0) {
        backdropOpacity.value = 1;
        cardOpacity.value = 1;
        cardScale.value = 1;
        return;
      }
      backdropOpacity.value = withTiming(1, {
        duration,
        easing: Easing.out(Easing.cubic),
      });
      cardOpacity.value = withTiming(1, {
        duration,
        easing: Easing.out(Easing.cubic),
      });
      cardScale.value = withTiming(1, {
        duration,
        easing: Easing.out(Easing.cubic),
      });
    },
    [reducedMotion, backdropOpacity, cardOpacity, cardScale],
  );

  const finalizeClose = React.useCallback((seq: number) => {
    if (seqRef.current !== seq) return;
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
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (visible) {
      const seq = ++seqRef.current;
      if (!renderedRef.current) {
        backdropOpacity.value = reducedMotion ? 1 : 0;
        cardOpacity.value = reducedMotion ? 1 : 0;
        cardScale.value = reducedMotion ? 1 : 0.95;
        renderedRef.current = true;
        setRendered(true);
      }
      const rafId = requestAnimationFrame(() => {
        runOpenAnimation(seq);
      });
      return () => cancelAnimationFrame(rafId);
    } else if (renderedRef.current) {
      const seq = ++seqRef.current;
      const closeDuration = reducedMotion ? 0 : Math.min(180, ANIM_DURATION_MS);
      if (closeDuration === 0) {
        backdropOpacity.value = 0;
        cardOpacity.value = 0;
        finalizeClose(seq);
        return;
      }
      backdropOpacity.value = withTiming(0, { duration: closeDuration });
      cardOpacity.value = withTiming(0, { duration: closeDuration });
      cardScale.value = withTiming(
        0.96,
        { duration: closeDuration },
        finished => {
          if (finished) {
            runOnJS(finalizeClose)(seq);
          }
        },
      );
      closeTimerRef.current = setTimeout(() => {
        finalizeClose(seq);
      }, closeDuration + 80);
    }
  }, [
    visible,
    reducedMotion,
    backdropOpacity,
    cardOpacity,
    cardScale,
    runOpenAnimation,
    finalizeClose,
  ]);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (cancelable) {
        onClose();
      }
      return true;
    });
    return () => sub.remove();
  }, [visible, cancelable, onClose]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const cardAnimStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ scale: cardScale.value }],
  }));

  if (!rendered) return null;

  const toneIcon =
    tone === 'destructive'
      ? { name: 'alert-triangle', color: theme.colors.negative }
      : tone === 'warning'
        ? { name: 'alert-circle', color: theme.colors.warning }
        : tone === 'success'
          ? { name: 'check-circle', color: theme.colors.positive }
          : null;

  const resolvedPrimaryVariant =
    primaryAction?.variant === 'destructive' ||
    primaryAction?.variant === 'danger' ||
    tone === 'destructive'
      ? 'destructive'
      : primaryAction?.variant === 'secondary'
        ? 'secondary'
        : 'primary';

  return (
    <Modal
      visible={rendered}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => {
        if (cancelable) onClose();
      }}
    >
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Animated.View
          style={[
            styles.backdrop,
            { backgroundColor: theme.colors.overlay },
            backdropStyle,
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              if (cancelable) onClose();
            }}
            accessibilityRole="button"
            accessibilityLabel="Close dialog"
          />
        </Animated.View>

        <Animated.View
          onLayout={() => {
            if (visible) {
              runOpenAnimation(seqRef.current);
            }
          }}
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.borderStrong,
            },
            cardAnimStyle,
            style,
          ]}
          accessibilityViewIsModal
          testID={testID}
        >
          {toneIcon ? (
            <View
              style={[
                styles.iconBadge,
                {
                  backgroundColor: `${toneIcon.color}18`,
                  borderColor: `${toneIcon.color}40`,
                },
              ]}
            >
              <AppIcon
                name={toneIcon.name as any}
                size={22}
                color={toneIcon.color}
              />
            </View>
          ) : null}

          {title ? (
            <Typography
              variant="title"
              weight="bold"
              color="textPrimary"
              align="center"
              style={styles.title}
            >
              {title}
            </Typography>
          ) : null}

          {description ? (
            <Typography
              variant="bodySm"
              color="textSecondary"
              align="center"
              style={styles.description}
            >
              {description}
            </Typography>
          ) : null}

          {children ? <View style={styles.body}>{children}</View> : null}

          {primaryAction || secondaryAction ? (
            <View style={styles.actions}>
              {secondaryAction ? (
                <Button
                  title={secondaryAction.label}
                  variant="ghost"
                  onPress={secondaryAction.onPress}
                  disabled={secondaryAction.disabled}
                  fullWidth
                  testID={`${testID}-cancel-btn`}
                />
              ) : null}
              {primaryAction ? (
                <Button
                  title={primaryAction.label}
                  variant={resolvedPrimaryVariant}
                  onPress={primaryAction.onPress}
                  loading={primaryAction.loading}
                  disabled={primaryAction.disabled}
                  fullWidth
                  testID={`${testID}-primary-btn`}
                />
              ) : null}
            </View>
          ) : null}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const createStyles = (_theme: Theme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
    },
    card: {
      width: '100%',
      maxWidth: 400,
      borderRadius: 20,
      borderWidth: 1,
      padding: 22,
    },
    iconBadge: {
      width: 48,
      height: 48,
      borderRadius: 14,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      marginBottom: 14,
    },
    title: {
      marginBottom: 6,
    },
    description: {
      lineHeight: 20,
      marginBottom: 8,
    },
    body: {
      marginTop: 10,
      marginBottom: 8,
    },
    actions: {
      marginTop: 18,
      gap: 10,
      flexDirection: 'column',
    },
  });

export default CenterDialog;
