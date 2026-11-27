import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { router } from 'expo-router';
import {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  useAuthStore,
  getUserRoles,
  getUserActiveMode,
} from '../../stores/auth.store';
import { UserActiveMode } from '../../types/user.types';
import {
  MODE_FLIP_HALF_MS,
  resolveModeHomeRoute,
} from '../../utils/roleHelpers';
import { appAlert } from '../../utils/dialog';
import { haptics } from '../../utils/haptics';
import { normalizeApiError } from '../../utils/error';

interface ModeFlipContextValue {
  activeMode: UserActiveMode;
  hasVendorRole: boolean;
  isFlipping: boolean;
  flipAnimatedStyle?: ReturnType<typeof useAnimatedStyle>;
  switchModeWithFlip: (targetMode: UserActiveMode) => void;
}

const ModeFlipContext = createContext<ModeFlipContextValue | null>(null);

export function ModeFlipProvider({ children }: { children: React.ReactNode }) {
  const user = useAuthStore(s => s.user);
  const switchActiveMode = useAuthStore(s => s.switchActiveMode);
  const reducedMotion = useReducedMotion();

  const hasVendorRole = getUserRoles(user).includes('vendor');
  const activeMode = getUserActiveMode(user);

  const [isFlipping, setIsFlipping] = useState(false);
  const isFlippingRef = useRef(false);

  const opacity = useSharedValue(1);

  // Use opacity fade rather than 3D rotateY/perspective over native ScreenStack,
  // which can trigger Android RenderNode/Surface crashes during tab navigator swaps.
  const flipAnimatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const finishFlip = useCallback(() => {
    isFlippingRef.current = false;
    setIsFlipping(false);
  }, []);

  const performMidpointSwap = useCallback(
    (targetMode: UserActiveMode, previousMode: UserActiveMode) => {
      const targetRoute = resolveModeHomeRoute(targetMode);
      router.replace(targetRoute as any);

      switchActiveMode(targetMode).catch(err => {
        const normalized = normalizeApiError(err);
        if (normalized.code === 'VENDOR_ROLE_REQUIRED') {
          router.replace('/(app)/vendor' as any);
        } else {
          // Roll back route so screen and toggle pill stay in sync
          router.replace(resolveModeHomeRoute(previousMode) as any);
          appAlert(
            'Could not sync mode',
            normalized.message || 'Please check your connection.',
          );
        }
      });
    },
    [switchActiveMode],
  );

  const switchModeWithFlip = useCallback(
    (targetMode: UserActiveMode) => {
      if (isFlippingRef.current) return;

      haptics.selection();

      if (targetMode === 'vendor' && !hasVendorRole) {
        router.push('/(app)/vendor' as any);
        return;
      }

      if (targetMode === activeMode) {
        const homeRoute = resolveModeHomeRoute(targetMode);
        router.replace(homeRoute as any);
        return;
      }

      const previousMode = activeMode;
      isFlippingRef.current = true;
      setIsFlipping(true);

      const fadeOutMs = reducedMotion ? 110 : MODE_FLIP_HALF_MS;
      const fadeInMs = reducedMotion ? 130 : MODE_FLIP_HALF_MS;

      opacity.value = withTiming(
        0.15,
        { duration: fadeOutMs, easing: Easing.in(Easing.cubic) },
        finished => {
          if (!finished) {
            opacity.value = 1;
            runOnJS(finishFlip)();
            return;
          }
          runOnJS(performMidpointSwap)(targetMode, previousMode);
          opacity.value = withTiming(
            1,
            { duration: fadeInMs, easing: Easing.out(Easing.cubic) },
            () => {
              runOnJS(finishFlip)();
            },
          );
        },
      );
    },
    [
      activeMode,
      finishFlip,
      hasVendorRole,
      opacity,
      performMidpointSwap,
      reducedMotion,
    ],
  );

  const value = useMemo<ModeFlipContextValue>(
    () => ({
      activeMode,
      hasVendorRole,
      isFlipping,
      flipAnimatedStyle,
      switchModeWithFlip,
    }),
    [
      activeMode,
      hasVendorRole,
      isFlipping,
      flipAnimatedStyle,
      switchModeWithFlip,
    ],
  );

  return (
    <ModeFlipContext.Provider value={value}>
      {children}
    </ModeFlipContext.Provider>
  );
}

export function useModeFlip(): ModeFlipContextValue {
  const ctx = useContext(ModeFlipContext);
  const user = useAuthStore(s => s.user);
  const switchActiveMode = useAuthStore(s => s.switchActiveMode);

  if (ctx) return ctx;

  const hasVendorRole = getUserRoles(user).includes('vendor');
  const activeMode = getUserActiveMode(user);
  return {
    activeMode,
    hasVendorRole,
    isFlipping: false,
    flipAnimatedStyle: undefined,
    switchModeWithFlip: targetMode => {
      haptics.selection();
      if (targetMode === 'vendor' && !hasVendorRole) {
        router.push('/(app)/vendor' as any);
        return;
      }
      router.replace(resolveModeHomeRoute(targetMode) as any);
      switchActiveMode(targetMode).catch(() => {});
    },
  };
}
